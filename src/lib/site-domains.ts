import { db } from "./db"
import { inspectDNS, originIP, probe, validHost } from "./domain-check"
import type { DomainBinding } from "@/generated/client"

type Identity = Pick<DomainBinding, "siteId" | "ownerId" | "host">
export async function event({ siteId, ownerId, host }: Identity, message: string) {
  await db.domainEvent.create({ data: { siteId, ownerId, host, message } })
}
const minute = 60000
export function ready(row: DomainBinding) {
  return (
    row.ssl &&
    row.claim === row.host &&
    row.expiresAt > new Date() &&
    !!row.certificateEnd &&
    row.certificateEnd > new Date()
  )
}
export function primary(rows: DomainBinding[], preferred?: string) {
  const live = rows.filter(ready)
  return preferred ? live.find((row) => row.host === preferred)?.host : live[0]?.host
}
export async function cleanup(siteId: string, ownerId: string | null) {
  const where = ownerId ? { siteId, ownerId: { not: ownerId } } : { siteId }
  await Promise.all([
    db.domainBinding.deleteMany({ where }),
    db.domainPreference.deleteMany({ where }),
    db.domainEvent.deleteMany({ where }),
  ])
}

async function refresh(row: DomainBinding) {
  const { id, token, host, siteId } = row
  const lease = new Date(Date.now() + 30000)
  if (
    !(
      await db.domainBinding.updateMany({
        where: { id, token, nextAt: row.nextAt },
        data: { nextAt: lease },
      })
    ).count
  )
    return
  const where = { id, token, nextAt: lease }
  const checkedAt = new Date()
  let data: Partial<DomainBinding> = { ssl: false, checkedAt, nextAt: new Date(Date.now() + 15000) }
  try {
    const dns = await inspectDNS(host, token)
    const cloudflare = !!dns.edge
    const allowed = dns.txt && dns.address && (!cloudflare || row.claim === host)
    data = {
      ...data,
      txt: dns.txt,
      address: dns.address,
      cloudflare,
      claim: allowed ? host : token,
      expiresAt: new Date(allowed ? Date.now() + 1440 * minute : 0),
      certificateEnd: null,
      detail:
        dns.detail ||
        (!allowed
          ? "Switch Cloudflare to DNS only until the origin certificate is ready"
          : "Waiting for the Coolify HTTPS route"),
    }
    if (allowed && row.claim === host) {
      try {
        const origin = await probe(host, siteId, originIP())
        data.certificateEnd = origin
        if (cloudflare) {
          const edge = await probe(host, siteId, dns.edge)
          if (edge < origin) data.certificateEnd = edge
        }
        data.ssl = true
        data.lastSuccess = checkedAt
        data.detail =
          data.certificateEnd.getTime() - Date.now() < 14 * 1440 * minute
            ? "Certificate expires within 14 days. Check renewal."
            : "HTTPS verified"
        data.nextAt = new Date(Date.now() + 15 * minute)
      } catch (e) {
        data.detail = (e as Error).message
      }
    }
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code
    data = {
      ...data,
      txt: false,
      address: false,
      detail:
        "Verification unavailable (" +
        (code || "DNS or Cloudflare lookup") +
        "). Retrying automatically.",
    }
    if (row.expiresAt <= checkedAt) data.claim = token
  }
  let updated
  try {
    updated = await db.domainBinding.updateMany({ where, data })
  } catch (e) {
    if ((e as { code?: string }).code !== "P2002") throw e
    data.detail = "Already verified by another website"
    updated = await db.domainBinding.updateMany({
      where,
      data: { ...data, claim: token, ssl: false, expiresAt: new Date(0) },
    })
  }
  if (updated.count && data.detail && data.detail !== row.detail) await event(row, data.detail)
}

export async function syncDomains(active: Map<string, string | null>) {
  const now = new Date()
  const due = await db.domainBinding.findMany({
    where: { nextAt: { lte: now } },
    orderBy: { nextAt: "asc" },
    take: 12,
  })
  await Promise.allSettled(
    due.map(async (row) => {
      const site = await db.site.findUnique({ where: { id: row.siteId }, select: { userId: true } })
      if (!site || site.userId !== row.ownerId) return cleanup(row.siteId, site?.userId ?? null)
      if (active.get(row.siteId) !== row.ownerId || !validHost(row.host)) {
        await db.domainBinding.updateMany({
          where: { id: row.id, token: row.token },
          data: {
            claim: row.token,
            ssl: false,
            expiresAt: new Date(0),
            nextAt: new Date(Date.now() + minute),
            detail: "Routing paused",
          },
        })
        return
      }
      await refresh(row)
    }),
  ).then((results) => {
    for (const r of results)
      if (r.status === "rejected") console.error("Domain sync failed", r.reason?.code || "unknown")
  })
  const list = await db.domainBinding.findMany({
    where: { expiresAt: { gt: new Date() } },
    select: { siteId: true, ownerId: true, claim: true, host: true },
  })
  return list
    .filter((r) => active.get(r.siteId) === r.ownerId && r.host === r.claim && validHost(r.host))
    .map((r) => r.host)
    .sort()
}

export async function customSite(host: string) {
  if (!validHost(host)) return null
  const row = await db.domainBinding.findUnique({ where: { claim: host } })
  if (!row || row.host !== host || row.expiresAt <= new Date()) return null
  const { siteId, ownerId } = row
  const site = await db.site.findFirst({
    where: { id: siteId, userId: ownerId, status: { in: ["trial", "active"] } },
    select: { id: true },
  })
  if (!site) return null
  const [rows, pref] = await Promise.all([
    db.domainBinding.findMany({
      where: { siteId, ownerId, ssl: true },
      orderBy: [{ createdAt: "asc" }, { host: "asc" }],
    }),
    db.domainPreference.findUnique({ where: { siteId } }),
  ])
  return { siteId, primary: primary(rows, pref?.ownerId === ownerId ? pref.host : undefined) }
}
