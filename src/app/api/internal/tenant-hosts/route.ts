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
    select: { subdomain: true },
  })
  const hosts = sites.map(site => site.subdomain).filter(availableTenantName).sort()
  return Response.json({ hosts }, { headers: { "Cache-Control": "no-store" } })
}
