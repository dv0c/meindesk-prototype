import { randomBytes } from "node:crypto"
import { domainToASCII } from "node:url"
import { parse } from "tldts"
import { db } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"
import { validHost, originIP } from "@/lib/domain-check"
import { cleanup, event, primary, ready } from "@/lib/site-domains"

type Context = { params: Promise<{ siteId: string }> }
const fail = (message: string, status = 400) => new Response(message, { status })
async function handle(req: Request, { params }: Context) {
  const { siteId } = await params
  const ownerId = (await getAuthSession())?.user?.id
  if (!ownerId || !/^[a-f0-9]{24}$/.test(siteId)) return fail("Unauthorized", 401)
  const site = await db.site.findFirst({
    where: { id: siteId, userId: ownerId },
    select: { status: true },
  })
  if (!site) return fail("Site not found", 404)
  const active = ["trial", "active"].includes(site.status)
  const scope = { siteId, ownerId }
  if (req.method !== "GET") {
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return fail("JSON required", 415)
    const body = await req.json().catch(() => null)
    if (!active && req.method !== "DELETE") return fail("Activate this site first.", 409)
    if (req.method === "POST") {
      const raw = typeof body?.domain === "string" ? body.domain.trim().replace(/\.$/, "") : ""
      const host = /^[\p{L}\p{M}0-9.-]+$/u.test(raw) ? domainToASCII(raw) : ""
      const parsed = parse(host, { allowPrivateDomains: true })
      if (!validHost(host) || !parsed.domain || (!parsed.isIcann && !parsed.isPrivate))
        return fail("Enter a public hostname such as example.com, without a path.")
      const root = parsed.domain
      const pair = body.pair !== false && (host === root || host === "www." + root)
      const hosts = pair ? [host, host === root ? "www." + root : root] : [host]
      if (!hosts.every(validHost)) return fail("Invalid hostname")
      await cleanup(siteId, ownerId)
      const existing = await db.domainBinding.findMany({ where: scope, select: { host: true } })
      const additions = hosts.filter((name) => !existing.some((row) => row.host === name))
      if (!additions.length) return fail("Already connected to this site.", 409)
      try {
        await db.$transaction(async (tx) => {
          for (const name of additions) {
            const token = "meindesk=" + randomBytes(24).toString("hex")
            await tx.domainBinding.create({
              data: { ...scope, id: siteId + ":" + name, host: name, token, claim: token },
            })
            await tx.domainEvent.create({
              data: { ...scope, host: name, message: "Added for verification" },
            })
          }
          if (!existing.length)
            await tx.domainPreference.upsert({
              where: { siteId },
              create: { ...scope, host },
              update: { ownerId, host },
            })
        })
      } catch (e) {
        if ((e as { code?: string }).code === "P2002") return fail("Already connected.", 409)
        throw e
      }
    } else {
      if (typeof body?.token !== "string") return fail("Missing domain")
      const where = { ...scope, token: body.token }
      const row = await db.domainBinding.findFirst({ where })
      if (!row) return fail("Domain no longer connected.", 404)
      if (req.method === "DELETE") {
        await db.domainBinding.deleteMany({ where })
        await db.domainPreference.deleteMany({ where: { ...scope, host: row.host } })
        await event(row, "Disconnected")
      } else if (body.action === "primary") {
        if (!ready(row)) return fail("Verify HTTPS first.", 409)
        await db.domainPreference.upsert({
          where: { siteId },
          create: { ...scope, host: row.host },
          update: { ownerId, host: row.host },
        })
        await event(row, "Selected as primary")
      } else if (body.action === "retry") {
        const queued = await db.domainBinding.updateMany({
          where: {
            ...where,
            nextAt: { gt: new Date() },
            OR: [{ checkedAt: { lt: new Date(Date.now() - 10000) } }, { checkedAt: null }],
          },
          data: { nextAt: new Date() },
        })
        if (queued.count) await event(row, "Verification queued")
      } else return fail("Unknown action")
    }
  }
  const [rows, pref, events] = await Promise.all([
    db.domainBinding.findMany({ where: scope, orderBy: [{ createdAt: "asc" }, { host: "asc" }] }),
    db.domainPreference.findFirst({ where: scope }),
    db.domainEvent.findMany({
      where: scope,
      orderBy: { at: "desc" },
      take: 30,
      select: { id: true, host: true, message: true, at: true },
    }),
  ])
  return Response.json(
    {
      active,
      target: originIP(),
      primary: active ? primary(rows, pref?.host) : null,
      events,
      domains: rows.map((row) => ({
        host: row.host,
        token: row.token,
        ssl: active && ready(row),
        txt: row.txt,
        address: row.address,
        cloudflare: row.cloudflare,
        detail: row.ssl && !ready(row) ? "Verification expired. Retry checks." : row.detail,
        checked: row.checkedAt,
        lastSuccess: row.lastSuccess,
        certificateEnd: row.certificateEnd,
        queued: row.nextAt <= new Date(),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}
export { handle as GET, handle as POST, handle as DELETE, handle as PATCH }
