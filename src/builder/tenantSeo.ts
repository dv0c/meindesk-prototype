import { db } from "@/lib/db"
import { primary } from "@/lib/site-domains"
import { published } from "./repository"
import { appearance, robotsText, sitemapXml } from "./siteSeo"

export async function siteOrigin(site: { id: string; userId: string | null; subdomain: string }) {
  const siteId = site.id,
    ownerId = site.userId
  if (!ownerId) return "https://" + site.subdomain + ".meindesk.gr"
  const [rows, pref] = await Promise.all([
    db.domainBinding.findMany({
      where: { siteId, ownerId, ssl: true },
      orderBy: [{ createdAt: "asc" }, { host: "asc" }],
    }),
    db.domainPreference.findUnique({ where: { siteId } }),
  ])
  const domain = primary(rows, pref?.ownerId === ownerId ? pref.host : undefined)
  return "https://" + (domain || site.subdomain + ".meindesk.gr")
}

export async function tenantFile(id: string, file: "robots" | "sitemap" | "favicon") {
  if (!/^[a-f0-9]{24}$/i.test(id)) return new Response(null, { status: 404 })
  const site = await db.site.findUnique({
    where: { id },
    select: { id: true, userId: true, subdomain: true, settings: true, status: true, title: true },
  })
  if (!site || site.status !== "active") return new Response(null, { status: 404 })
  const a = appearance(site.settings)
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
  if (file === "favicon") {
    if (a.favicon && a.favicon !== "/favicon.ico")
      return new Response(null, { status: 307, headers: { ...headers, Location: a.favicon } })
    const letter = site.title.match(/[\p{L}\d]/u)?.[0]?.toUpperCase() || "•"
    return new Response(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#22222a"/><text x="32" y="46" text-anchor="middle" fill="white" font-family="sans-serif" font-size="40">${letter}</text></svg>`,
      { headers: { ...headers, "Content-Type": "image/svg+xml" } },
    )
  }
  const origin = await siteOrigin(site)
  if (file === "robots")
    return new Response(robotsText(origin, a.indexable), {
      headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
    })
  return new Response(sitemapXml(origin, a.indexable ? await published(id) : null, a.indexable), {
    headers: { ...headers, "Content-Type": "application/xml; charset=utf-8" },
  })
}
