import { randomUUID } from "node:crypto"
import { z } from "zod"
import { prismaClient as db } from "@/lib/prisma-client"
import { ApiError } from "./contentRead"
import { charge } from "./contentGateway"
import { resources } from "./contentV2"
import { digest } from "./siteKeys"
import { broadcast } from "./canvasRoom"
import { materialize, versions } from "./repository"
import { documentSchema, id } from "./documentSchema"
import { deletionBlocker } from "./documentActions"
import { newDoc } from "./starters"
import { node, uid, validateRelease, type Dict, type Library, type Kind } from "./model"

const reject = (message: string) => new ApiError(422, "invalid_content", message)
const stale = () => new ApiError(409, "conflict", "Draft changed. Review before retrying.")
const unauthorized = () => new ApiError(401, "unauthorized", "A valid site write key is required")
const common = {
  title: z.string().trim().min(1).max(200).optional(),
  slug: z.string().trim().min(1).max(200).optional(),
}
const prose = { text: z.string().max(60000).optional(), excerpt: z.string().max(3000).optional() }
const inputs = {
  page: z.object({ ...common, ...prose }).strict(),
  article: z
    .object({
      ...common,
      ...prose,
      author: z.string().max(160).optional(),
      category: z.string().max(240).optional(),
      tags: z.string().max(600).optional(),
    })
    .strict(),
  product: z
    .object({ ...common, ...prose, price: z.number().int().positive().max(999999999).optional() })
    .strict(),
  collection: z
    .object({
      ...common,
      fields: z
        .array(
          z.object({ name: z.string().trim().min(1).max(80), type: z.enum(["text", "number"]) }).strict(),
        )
        .min(1)
        .max(50)
        .optional(),
    })
    .strict(),
  item: z
    .object({
      ...common,
      collection: id.optional(),
      values: z.record(id, z.string().max(10000)).optional(),
    })
    .strict(),
}
type Resource = keyof typeof inputs
function mutation(docs: Library, kind: Resource, key: string | undefined, body: unknown, remove: boolean) {
  const old = key ? docs[key] : undefined
  if (key && old?.kind !== kind) throw new ApiError(404, "not_found", "Draft not found")
  if (remove && old) {
    delete docs[old.id]
    if (deletionBlocker(old, docs)) throw new ApiError(409, "in_use", "Required or referenced document")
    return old
  }
  const result = inputs[kind].safeParse(body)
  if (!result.success || !Object.keys(result.data).length)
    throw reject("Check the fields for this resource")
  const input = result.data
  if (!old && !input.title) throw reject("A title is required")
  const d = old || newDoc(kind as Kind, input.title!, "collection" in input ? input.collection : "")
  if (input.title) d.title = input.title
  if (input.slug) d.slug = input.slug
  if ("text" in input && input.text !== undefined) {
    if (!old || !d.nodes.length) d.nodes = [node("Text", { text: input.text })]
    else if (d.nodes.length === 1 && d.nodes[0].type === "Text" && !d.nodes[0].bind.text)
      d.nodes[0].p.text = input.text
    else throw new ApiError(409, "structured_content", "Use Canvas to edit structured content")
  }
  for (const field of ["excerpt", "author", "category", "tags", "price"] as const) {
    const value = (input as Record<string, unknown>)[field]
    if (value !== undefined) d.data[field] = String(value)
  }
  if (kind === "product" && !old && !("price" in input))
    throw reject("Provide price in minor currency units")
  if (kind === "collection") {
    if (!old) d.fields = []
    if ("fields" in input && input.fields) {
      const names = new Set(d.fields.map((f) => f.name.toLowerCase()))
      for (const field of input.fields) {
        if (names.has(field.name.toLowerCase())) throw reject("Field already exists")
        names.add(field.name.toLowerCase())
        d.fields.push({ ...field, id: uid() })
      }
    }
  }
  if (kind === "item") {
    if (old && "collection" in input) throw reject("Collection cannot be changed")
    const parent = docs[d.data.collection]
    if (parent?.kind !== "collection") throw reject("A valid collection ID is required")
    if ("values" in input)
      for (const [field, value] of Object.entries(input.values || {})) {
        const def = parent.fields.find((f) => f.id === field)
        if (
          !def ||
          !["text", "number"].includes(def.type) ||
          field in Object.prototype ||
          ["file", "collection", "parent", "template", "detail", "originalStatus"].includes(field)
        )
          throw reject("Use text or number field IDs from this collection")
        if (def.type === "number" && (!value.trim() || !Number.isFinite(Number(value))))
          throw reject("Expected a numeric string")
        d.data[field] = value
      }
  }
  docs[d.id] = documentSchema.parse(d)
  return d
}
async function payload(req: Request) {
  if (req.method === "DELETE") return null
  if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    throw new ApiError(415, "content_type", "Send application/json")
  const reader = req.body?.getReader()
  if (!reader) throw reject("Provide a request body")
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > 65536) {
      await reader.cancel()
      throw new ApiError(413, "too_large", "Maximum 64 KiB")
    }
    chunks.push(value)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString())
  } catch {
    throw new ApiError(400, "invalid_json", "Invalid JSON")
  }
}
export async function writeContent(req: Request, siteId: string, segments: string[]) {
  const requestId = randomUUID()
  const headers = new Headers({ "Cache-Control": "private, no-store", "X-Request-Id": requestId })
  const fail = (status: number, code: string, message: string) =>
    Response.json({ error: { code, message, requestId } }, { status, headers })
  try {
    const [resource, key] = segments
    const create = req.method === "POST",
      remove = req.method === "DELETE"
    if (
      !/^[a-f0-9]{24}$/.test(siteId) ||
      !resources.some((r) => r === resource) ||
      segments.length !== (create ? 1 : 2) ||
      (!create && !id.safeParse(key).success)
    )
      return fail(404, "not_found", "Unknown write route")
    if (new URL(req.url).search)
      return fail(400, "invalid_query", "Write requests do not accept query parameters")
    const auth = req.headers.get("authorization")?.match(/^Bearer (mdw_[\w-]{43})$/i)
    if (!auth) throw unauthorized()
    const hash = digest(auth[1])
    const credential = await db.siteWriteKey.findUnique({ where: { id: hash } })
    if (
      !credential ||
      credential.siteId !== siteId ||
      credential.revoked ||
      credential.expiresAt <= new Date()
    )
      throw unauthorized()
    const scope = resource + ":" + (create ? "create" : remove ? "delete" : "update")
    if (!credential.scopes.includes(scope)) return fail(403, "forbidden", "Missing scope " + scope)
    const { count, reset } = await charge("write:" + credential.handle, Date.now())
    headers.set("X-RateLimit-Limit", "60")
    headers.set("X-RateLimit-Remaining", String(Math.max(0, 60 - count)))
    headers.set("X-RateLimit-Reset", String(reset))
    if (count > 60) {
      headers.set("Retry-After", String(Math.max(1, reset - Math.floor(Date.now() / 1000))))
      return fail(429, "rate_limited", "Key quota exceeded")
    }
    const body = await payload(req)
    const result = await db.$transaction(
      async (tx) => {
        const site = await tx.site.findFirst({
          where: { id: siteId, status: "active", userId: credential.ownerId },
          select: { id: true },
        })
        if (!site) throw unauthorized()
        const now = new Date()
        const used = await tx.siteWriteKey.updateMany({
          where: { id: hash, revoked: false, expiresAt: { gt: now } },
          data: { lastUsedAt: now },
        })
        if (!used.count) throw unauthorized()
        const state = await tx.studioWorkspace.findUnique({
          where: { siteId },
          select: { generation: true, draft: true },
        })
        if (!state) throw new ApiError(409, "not_initialized", "Initialize the site in Studio")
        const draft = { ...(state.draft as Dict) }
        if (
          req.headers.has("if-match") &&
          (!key || !draft[key] || req.headers.get("if-match") !== '"' + draft[key] + '"')
        )
          throw new ApiError(412, "revision_mismatch", "Draft revision does not match")
        const docs = await materialize(siteId, draft, tx)
        const d = mutation(docs, resource.slice(0, -1) as Resource, key, body, remove)
        try {
          validateRelease(docs)
        } catch {
          throw reject("Check draft paths, dependencies and required fields in Studio")
        }
        const integration = "API · " + credential.name + " · " + credential.handle.slice(-6)
        const { save, write } = versions(tx, siteId, credential.ownerId, integration)
        if (remove) delete draft[d.id]
        else await write(draft, [d])
        await save("checkpoint", (integration + " " + scope + " " + d.id).slice(0, 120), draft)
        const saved = await tx.studioWorkspace.updateMany({
          where: { siteId, generation: state.generation },
          data: { draft, generation: { increment: 1 } },
        })
        if (!saved.count) throw stale()
        return {
          data: {
            id: d.id,
            deleted: remove,
            revision: draft[d.id] || null,
            ...(d.kind === "collection" && !remove
              ? { fields: d.fields.map(({ id, name, type }) => ({ id, name, type })) }
              : {}),
          },
          meta: { draft: true, generation: state.generation + 1 },
        }
      },
      { timeout: 15000 },
    )
    broadcast(siteId, { type: "sync", generation: result.meta.generation })
    return Response.json(result, { status: create ? 201 : 200, headers })
  } catch (e) {
    if (e instanceof ApiError) return fail(e.status, e.code, e.message)
    if ((e as { code?: string })?.code === "P2034")
      return fail(409, "conflict", "Concurrent write. Review before retrying.")
    if (e instanceof z.ZodError) return fail(422, "invalid_content", "Invalid document")
    console.error("Site write failed", requestId, e instanceof Error ? e.name : "unknown")
    return fail(503, "unavailable", "Check the draft before retrying")
  }
}
