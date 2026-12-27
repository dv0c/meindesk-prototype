import { getAuthSession } from "@/lib/auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { librarySchema } from "@/builder/motionLibrary"
import { z } from "zod"

export async function GET() {
  const session = await getAuthSession()
  if (!session?.user.id) return new Response(null, { status: 401 })
  const row = await db.studioMotionLibrary.findUnique({ where: { id: session.user.id } })
  return Response.json(
    { revision: row?.revision ?? 0, items: row?.items ?? "[]", migrated: row?.migrated ?? [] },
    { headers: { "Cache-Control": "private, no-store" } },
  )
}
const body = z.object({
  revision: z.number().int().nonnegative(),
  items: librarySchema,
  migrate: z.string().max(150).optional(),
})
export async function POST(request: Request) {
  if (
    request.headers.get("content-type") !== "application/json" ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const session = await getAuthSession()
  if (!session?.user.id) return new Response(null, { status: 401 })
  const raw = await request.text()
  if (new TextEncoder().encode(raw).length > 4200000) return new Response(null, { status: 413 })
  const parsed = body.safeParse(
    await Promise.resolve()
      .then(() => JSON.parse(raw))
      .catch(() => null),
  )
  if (!parsed.success) return new Response(null, { status: 400 })
  const { revision, migrate } = parsed.data,
    id = session.user.id,
    items = JSON.stringify(parsed.data.items)
  if (!revision) {
    try {
      await db.studioMotionLibrary.create({
        data: { id, items, revision: 1, migrated: migrate ? [migrate] : [] },
      })
    } catch (e) {
      if ((e as { code?: string }).code !== "P2002") throw e
      return new Response(null, { status: 409 })
    }
  } else {
    const result = await db.studioMotionLibrary.updateMany({
      where: { id, revision },
      data: {
        items,
        revision: { increment: 1 },
        ...(migrate ? { migrated: { push: migrate } } : {}),
      },
    })
    if (!result.count) return new Response(null, { status: 409 })
  }
  return new Response(null, { status: 204 })
}
