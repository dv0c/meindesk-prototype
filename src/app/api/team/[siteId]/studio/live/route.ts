import { createHash } from "node:crypto"
import { z } from "zod"
import { requireAuth, requireSiteAccess, createErrorResponse } from "@/lib/security/route-auth"
import { db } from "@/lib/db"
import { broadcast, peers } from "@/builder/canvasRoom"
import { rateLimit } from "@/lib/security/rate-limit"
type Args = { params: Promise<{ siteId: string }> }
const point = z.number().finite().min(-1000000).max(1000000)
const context = z.object({
  page: z.string().min(1).max(160),
  device: z.enum(["desktop", "tablet", "phone"]),
})
const cursor = context.extend({
  key: z.string().uuid(),
  sequence: z.number().int(),
  view: z
    .object({
      zoom: z.number().positive().max(4),
      width: z.number().int().min(280).max(3840),
      x: point,
      y: point,
      solo: z.boolean(),
      following: z.boolean(),
      followingId: z.string().max(64).optional(),
      pointer: z.boolean(),
      selection: z.array(z.string().min(1).max(160)).max(100).optional(),
    })
    .optional(),
  x: point,
  y: point,
  drag: z
    .object({ id: z.string().max(160), left: point, top: point, width: point, height: point })
    .nullable(),
})
const message = context.extend({
  body: z.string().trim().min(1).max(2000),
  thread: z
    .string()
    .regex(/^[a-f0-9]{24}$/)
    .optional(),
  pin: z.object({ x: point, y: point }).optional(),
})
const fields = {
  id: true,
  name: true,
  body: true,
  page: true,
  device: true,
  x: true,
  y: true,
  thread: true,
  createdAt: true,
} as const
export async function GET(req: Request, { params }: Args) {
  try {
    const { siteId } = await params,
      { user } = await requireAuth()
    await requireSiteAccess(siteId, user.id)
    const key = crypto.randomUUID()
    const tab = new URL(req.url).searchParams.get("tab")
    const id =
      tab && /^[a-zA-Z0-9_-]{12,64}$/.test(tab)
        ? createHash("sha256")
            .update(siteId + ":" + user.id + ":" + tab)
            .digest("hex")
            .slice(0, 32)
        : crypto.randomUUID()
    const image = user.image || null
    const name = user.name || "Editor"
    let end = () => {}
    const stream = new ReadableStream({
      start(controller) {
        let closed = false
        const encoder = new TextEncoder()
        const send = (packet: unknown) => {
          if (!closed)
            try {
              controller.enqueue(encoder.encode("data: " + JSON.stringify(packet) + "\n\n"))
            } catch {
              end()
            }
        }
        const interval = setInterval(async () => {
          try {
            await requireSiteAccess(siteId, user.id)
            const data = await db.studioWorkspace.findUnique({
              where: { siteId },
              select: { generation: true },
            })
            send({ type: "sync", generation: data?.generation })
          } catch {
            end()
          }
        }, 12000)
        end = () => {
          if (closed) return
          closed = true
          clearInterval(interval)
          peers.delete(key)
          req.signal.removeEventListener("abort", end)
          broadcast(siteId, { type: "leave", peer: id })
          try {
            controller.close()
          } catch {}
        }
        req.signal.addEventListener("abort", end, { once: true })
        if (req.signal.aborted) return end()
        peers.set(key, {
          id,
          user: user.id,
          site: siteId,
          name,
          image,
          send,
          sequence: -1,
        })
        broadcast(siteId, { type: "join" }, key)
        Promise.all([
          db.studioCanvasNote.findMany({
            where: { siteId },
            select: fields,
            orderBy: { createdAt: "desc" },
            take: 300,
          }),
          db.studioWorkspace.findUnique({ where: { siteId }, select: { generation: true } }),
        ])
          .then(([notes, state]) =>
            send({
              type: "ready",
              peer: id,
              key,
              name,
              image,
              notes: notes.reverse(),
              generation: state?.generation,
            }),
          )
          .catch(end)
      },
      cancel() {
        end()
      },
    })
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "private, no-store, no-transform",
        "X-Accel-Buffering": "no",
      },
    })
  } catch (e) {
    return createErrorResponse(e)
  }
}
export async function POST(req: Request, { params }: Args) {
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 403 })
  const { siteId } = await params
  const data = await req.json().catch(() => null)
  if (data?.key) {
    const parsed = cursor.safeParse(data)
    if (!parsed.success) return new Response(null, { status: 400 })
    const { key, sequence, ...coords } = parsed.data
    const client = peers.get(key)
    if (!client || client.site !== siteId) return new Response(null, { status: 403 })
    if (sequence > client.sequence) {
      client.sequence = sequence
      broadcast(
        siteId,
        { type: "cursor", peer: client.id, name: client.name, image: client.image, ...coords },
        key,
      )
    }
    return new Response(null, { status: 204 })
  }
  try {
    const { user } = await requireAuth()
    await requireSiteAccess(siteId, user.id, true)
    if (!rateLimit("canvas-note:" + user.id, 40, 60000)) return new Response(null, { status: 429 })
    const parsed = message.safeParse(data)
    if (!parsed.success) return new Response(null, { status: 400 })
    const { pin, thread, ...note } = parsed.data
    if (
      thread &&
      !(await db.studioCanvasNote.findFirst({
        where: { siteId, id: thread, page: note.page, device: note.device, x: { not: null } },
        select: { id: true },
      }))
    )
      return new Response(null, { status: 400 })
    const saved = await db.studioCanvasNote.create({
      data: {
        ...note,
        siteId,
        authorId: user.id,
        name: user.name || "Editor",
        thread: thread ?? null,
        x: pin?.x ?? null,
        y: pin?.y ?? null,
      },
      select: fields,
    })
    broadcast(siteId, { type: "note", note: saved })
    return Response.json(saved)
  } catch (e) {
    return createErrorResponse(e)
  }
}
