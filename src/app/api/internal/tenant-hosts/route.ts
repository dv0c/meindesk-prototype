import { syncDomains } from "@/lib/site-domains"
import { timingSafeEqual } from "node:crypto"
import { db } from "@/lib/db"
import { availableTenantName } from "@/lib/tenant-hosts"

export async function GET(request: Request) {
  const secret = process.env.TENANT_ROUTING_SECRET
  const actual = Buffer.from(request.headers.get("authorization") ?? "")
  const expected = Buffer.from("Bearer " + secret)
  if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return new Response(null, { status: 404 })
  }

  const sites = await db.site.findMany({
    where: { status: { in: ["active", "trial"] } },
    select: { id: true, userId: true, subdomain: true },
  })
  const hosts = sites
    .map((site) => site.subdomain)
    .filter(availableTenantName)
    .sort()
  const domains = await syncDomains(new Map(sites.map((site) => [site.id, site.userId])))
  return Response.json({ hosts, domains }, { headers: { "Cache-Control": "no-store" } })
}
