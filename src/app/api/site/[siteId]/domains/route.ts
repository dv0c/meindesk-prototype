import { randomBytes } from "node:crypto"
import { domainToASCII } from "node:url"
import { db } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"
import { target, validHost } from "@/lib/domain-check"

type Context = { params: Promise<{ siteId: string }> }

async function handle(req: Request, { params }: Context) {
  const { siteId } = await params
  const ownerId = (await getAuthSession())?.user?.id
  if (!ownerId || !/^[a-f0-9]{24}$/i.test(siteId)) return new Response("Unauthorized", { status: 401 })
  const site = await db.site.findFirst({
    where: { id: siteId, userId: ownerId },
    select: { status: true },
  })
  if (!site) return new Response("Site not found", { status: 404 })
  const active = ["trial", "active"].includes(site.status)
  if (req.method !== "GET") {
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return new Response(null, { status: 415 })
    const body = await req.json().catch(() => null)
    if (req.method === "DELETE") {
      if (typeof body?.token !== "string") return new Response(null, { status: 400 })
      await db.siteDomain.deleteMany({ where: { siteId, ownerId, token: body.token } })
    } else {
      const raw = typeof body?.domain === "string" ? body.domain.trim().replace(/\.$/, "") : ""
      const host = /^[\p{L}\p{M}0-9.-]+$/u.test(raw) ? domainToASCII(raw) : ""
      if (!validHost(host))
        return new Response("Enter a domain such as example.com, without https:// or a path.", {
          status: 400,
        })
      if (!active) return new Response("Activate your site first.", { status: 409 })
      const token = "meindesk=" + randomBytes(24).toString("hex")
      try {
        await db.siteDomain.create({
          data: { siteId, ownerId, host, token, claim: token, checkedAt: new Date(0) },
        })
      } catch (error) {
        if ((error as { code?: string }).code !== "P2002") throw error
        return new Response("A domain is already attached. Refresh the page.", { status: 409 })
      }
    }
  }
  const row = await db.siteDomain.findFirst({ where: { siteId, ownerId } })
  return Response.json(
    {
      active,
      target,
      domain: row && {
        host: row.host,
        token: row.token,
        txt: row.txt,
        address: row.address,
        conflict: row.txt && row.address && row.claim !== row.host,
        ssl: active && row.ssl && row.expiresAt > new Date(),
        checked: row.checkedAt.getTime(),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}

export { handle as GET, handle as POST, handle as DELETE }
