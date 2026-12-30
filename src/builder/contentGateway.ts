import { createHash, randomUUID } from "node:crypto"
import { prismaClient as db } from "@/lib/prisma-client"
import { materialize } from "./repository"
import { quota } from "./contentV2"
import { ApiError, readContent } from "./contentRead"
import type { Dict, Library } from "./model"

const cache = new Map<string, { docs: Library; bytes: number; until: number }>()
const loading = new Map<string, Promise<Library>>()
const blocked = new Map<string, number>()
const inflight = new Map<string, number>()
let active = 0,
  bytes = 0
const capacity = 32 * 1024 * 1024
async function snapshot(id: string, version: string, map: Dict, h: Headers) {
  const key = id + ":" + version
  const hit = cache.get(key)
  if (hit && hit.until > Date.now()) {
    h.set("X-Cache", "HIT")
    return hit.docs
  }
  const pending = loading.get(key)
  if (pending) {
    h.set("X-Cache", "COALESCED")
    return pending
  }
  h.set("X-Cache", "MISS")
  const promise = materialize(id, map)
  loading.set(key, promise)
  try {
    const docs = await promise
    const size = Buffer.byteLength(JSON.stringify(docs))
    if (hit && cache.delete(key)) bytes -= hit.bytes
    if (size <= capacity) {
      for (const [k, item] of cache) {
        if (bytes + size <= capacity && cache.size < 64) break
        cache.delete(k)
        bytes -= item.bytes
      }
      cache.set(key, { docs, bytes: size, until: Date.now() + 60000 })
      bytes += size
    }
    return docs
  } finally {
    loading.delete(key)
  }
}
// One atomic counter per active website, shared by every replica. Reset in place each UTC minute.
export async function charge(siteId: string, now: number) {
  const window = Math.floor(now / 60000)
  const response = await db.$runCommandRaw({
    findAndModify: "SiteApiWindow",
    query: { _id: siteId },
    update: [
      { $set: { window, count: { $cond: [{ $eq: ["$window", window] }, { $add: ["$count", 1] }, 1] } } },
    ],
    upsert: true,
    new: true,
  })
  const count = (response.value as { count: number } | null)?.count
  if (!Number.isInteger(count)) throw Error("Quota store unavailable")
  return { count: count!, reset: (window + 1) * 60 }
}
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "If-None-Match, Accept",
  "Access-Control-Expose-Headers":
    "ETag, Retry-After, X-Request-Id, X-Cache, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset",
}
export function preflight() {
  return new Response(null, { status: 204, headers: cors })
}
export async function serve(req: Request, id: string, segments: string[]) {
  const requestId = randomUUID()
  const h = new Headers({
    ...cors,
    "Cache-Control": "no-store",
    "X-Request-Id": requestId,
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  })
  const fail = (status: number, code: string, message: string) =>
    Response.json({ error: { code, message, requestId } }, { status, headers: h })
  const missing = () => fail(404, "not_found", "Published website not found")
  if (!/^[a-f0-9]{24}$/.test(id)) return missing()
  if (req.url.length > 2048) return fail(414, "uri_too_long", "Shorten the URL")
  if (req.headers.has("authorization"))
    return fail(400, "public_only", "Remove Authorization for public reads")
  const limited = (reset: number) => {
    h.set("X-RateLimit-Limit", String(quota))
    h.set("X-RateLimit-Remaining", "0")
    h.set("X-RateLimit-Reset", String(reset))
    h.set("Retry-After", String(Math.max(1, reset - Math.floor(Date.now() / 1000))))
    return fail(429, "rate_limited", "Website quota exceeded")
  }
  const until = blocked.get(id)
  if (until && until * 1000 > Date.now()) return limited(until)
  blocked.delete(id)
  if (active >= 48 || (inflight.get(id) || 0) >= 12) {
    h.set("Retry-After", "2")
    return fail(503, "busy", "Retry shortly")
  }
  active++
  inflight.set(id, (inflight.get(id) || 0) + 1)
  try {
    const site = await db.site.findFirst({ where: { id, status: "active" }, select: { id: true } })
    if (!site) return missing()
    const { count, reset } = await charge(id, Date.now())
    h.set("X-RateLimit-Limit", String(quota))
    h.set("X-RateLimit-Remaining", String(Math.max(0, quota - count)))
    h.set("X-RateLimit-Reset", String(reset))
    if (count > quota) {
      if (blocked.size < 1024) blocked.set(id, reset)
      return limited(reset)
    }
    const w = await db.studioWorkspace.findUnique({
      where: { siteId: id },
      select: { live: true, release: true },
    })
    if (!w?.release) return missing()
    const docs = await snapshot(id, w.release, w.live as Dict, h)
    const body = JSON.stringify(readContent(docs, id, w.release, segments, new URL(req.url).searchParams))
    const tag = '"' + createHash("sha256").update(body).digest("base64url") + '"'
    h.set("ETag", tag)
    h.set("Cache-Control", "public, no-cache, must-revalidate")
    if (
      req.headers
        .get("if-none-match")
        ?.split(",")
        .some((t) => t.trim().replace(/^W\//, "") === tag || t.trim() === "*")
    )
      return new Response(null, { status: 304, headers: h })
    return new Response(body, { headers: h })
  } catch (e) {
    if (e instanceof ApiError) return fail(e.status, e.code, e.message)
    console.error("Site API unavailable", requestId, e instanceof Error ? e.name : "unknown")
    h.set("Retry-After", "5")
    return fail(503, "unavailable", "Retry shortly")
  } finally {
    active--
    const n = inflight.get(id)! - 1
    if (n) inflight.set(id, n)
    else inflight.delete(id)
  }
}
