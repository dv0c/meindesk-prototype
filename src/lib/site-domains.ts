import { db } from "./db"
import { certificateReady, inspectDNS, validHost } from "./domain-check"
import type { SiteDomain } from "@/generated/client"

async function refresh(row: SiteDomain) {
  const { host, token, siteId } = row
  const where = { siteId, token, checkedAt: row.checkedAt }
  const checkedAt = new Date()
  try {
    const { txt, address } = await inspectDNS(host, token)
    const valid = txt && address
    const ssl = valid && row.claim === host && (await certificateReady(host))
    await db.siteDomain.updateMany({
      where,
      data: {
        checkedAt,
        txt,
        address,
        ssl,
        claim: valid ? host : token,
        expiresAt: new Date(checkedAt.getTime() + (valid ? 86400000 : 0)),
      },
    })
  } catch (error) {
    // A competing verified site owns the unique claim, or DNS is temporarily unavailable.
    const conflict = (error as { code?: string }).code === "P2002"
    await db.siteDomain.updateMany({
      where,
      data: {
        checkedAt,
        ...(conflict ? { txt: true, address: true, ssl: false } : {}),
      },
    })
  }
}

// Driven by the authenticated Coolify poll even when the dashboard is closed.
export async function syncDomains(active: Map<string, string | null>) {
  const rows = await db.siteDomain.findMany({ orderBy: { checkedAt: "asc" } })
  // Release expired claims when a site is deleted, transferred or suspended.
  for (const row of rows) {
    if (
      active.get(row.siteId) !== row.ownerId &&
      row.claim === row.host &&
      row.expiresAt <= new Date()
    ) {
      await db.siteDomain.updateMany({
        where: { siteId: row.siteId, token: row.token, checkedAt: row.checkedAt },
        data: { claim: row.token, txt: false, address: false, ssl: false },
      })
    }
  }
  const due = rows.filter(
    (row) =>
      active.get(row.siteId) === row.ownerId &&
      validHost(row.host) &&
      Date.now() - row.checkedAt.getTime() > (row.ssl ? 900000 : 10000),
  )
  await Promise.all(due.slice(0, 12).map(refresh))
  const list = await db.siteDomain.findMany({ where: { expiresAt: { gt: new Date() } } })
  return list
    .filter(
      (row) => active.get(row.siteId) === row.ownerId && row.claim === row.host && validHost(row.host),
    )
    .map((row) => row.host)
    .sort()
}

export async function customSite(host: string) {
  if (!validHost(host)) return null
  const row = await db.siteDomain.findUnique({ where: { claim: host } })
  if (!row || row.host !== host || row.expiresAt <= new Date()) return null
  return (
    (
      await db.site.findFirst({
        where: { id: row.siteId, userId: row.ownerId, status: { in: ["active", "trial"] } },
        select: { id: true },
      })
    )?.id ?? null
  )
}
