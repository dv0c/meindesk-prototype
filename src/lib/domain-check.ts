import { Resolver } from "node:dns/promises"
import { request } from "node:https"
import { BlockList, isIPv4 } from "node:net"
import { createHmac, randomBytes } from "node:crypto"
import type { TLSSocket } from "node:tls"

export function originIP() {
  const ip = process.env.TENANT_ORIGIN_IPV4
  if (!ip || !isIPv4(ip)) throw Error("Missing TENANT_ORIGIN_IPV4")
  return ip
}
export function validHost(host: string) {
  return (
    host.length <= 242 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) &&
    !/(^|\.)(meindesk\.gr|localhost|internal|local|invalid|test|example|onion)$/.test(host)
  )
}

let networks: { until: number; list: BlockList } | undefined
async function cloudflareNetworks() {
  if (networks && networks.until > Date.now()) return networks.list
  const response = await fetch("https://api.cloudflare.com/client/v4/ips", {
    signal: AbortSignal.timeout(1800),
    redirect: "error",
    cache: "no-store",
  })
  if (!response.ok) throw Error("Cloudflare IP lookup unavailable")
  const { result } = await response.json()
  const list = new BlockList()
  for (const cidr of [...result.ipv4_cidrs, ...result.ipv6_cidrs]) {
    const [ip, prefix] = cidr.split("/")
    list.addSubnet(ip, Number(prefix), isIPv4(ip) ? "ipv4" : "ipv6")
  }
  networks = { list, until: Date.now() + 3600000 }
  return list
}

export async function inspectDNS(
  host: string,
  token: string,
  resolver = new Resolver({ timeout: 1200, tries: 2 }),
  ranges = cloudflareNetworks,
) {
  function absent(e: NodeJS.ErrnoException): never[] {
    if (e.code === "ENODATA" || e.code === "ENOTFOUND") return []
    throw e
  }
  const [records, v4, v6] = await Promise.all([
    resolver.resolveTxt("_meindesk." + host).catch(absent),
    resolver.resolve4(host).catch(absent),
    resolver.resolve6(host).catch(absent),
  ])
  const txt = records.some((parts) => parts.join("") === token)
  const direct = v4.length > 0 && v4.every((ip) => ip === originIP()) && !v6.length
  let edge = ""
  if (txt && !direct && v4.length) {
    const list = await ranges()
    if (v4.every((ip) => list.check(ip, "ipv4")) && v6.every((ip) => list.check(ip, "ipv6")))
      edge = v4[0]
  }
  const detail = !txt
    ? records.length
      ? "TXT value differs from your verification code"
      : "Missing TXT record at _meindesk." + host
    : direct || edge
      ? ""
      : !v4.length
        ? "Missing IPv4 A record"
        : v6.length
          ? "Remove conflicting AAAA records or check Cloudflare proxy settings"
          : "Expected " + originIP() + ", found " + v4.slice(0, 3).join(", ")
  return { txt, address: direct || !!edge, edge, detail }
}

export const probePath = "/.well-known/meindesk-route/"
export function proof(host: string, siteId: string, nonce: string) {
  const key = process.env.TENANT_ROUTING_SECRET
  if (!key) throw Error("Router not configured")
  return createHmac("sha256", key)
    .update(JSON.stringify([host, siteId, nonce]))
    .digest("hex")
}

// Only call with the configured origin or a validated Cloudflare edge. Never follow redirects.
export function probe(host: string, siteId: string, ip: string, port = 443) {
  const nonce = randomBytes(16).toString("hex")
  const expected = proof(host, siteId, nonce)
  return new Promise<Date>((resolve, reject) => {
    const req = request(
      {
        hostname: ip,
        port,
        servername: host,
        headers: { Host: host },
        path: probePath + nonce,
        agent: false,
        rejectUnauthorized: true,
      },
      (res) => {
        const end = new Date((res.socket as TLSSocket).getPeerCertificate().valid_to)
        if (
          res.statusCode !== 200 ||
          res.headers["x-meindesk-route"] !== expected ||
          !(end.getTime() > Date.now())
        )
          reject(
            Error("Route check failed (HTTP " + res.statusCode + "). Check the origin and proxy rules."),
          )
        else resolve(end)
        res.destroy()
      },
    )
    const timer = setTimeout(() => req.destroy(Error("HTTPS check timed out")), 2400)
    req.once("close", () => clearTimeout(timer))
    req.once("error", (e: NodeJS.ErrnoException) =>
      reject(
        Error(
          e.code
            ? "TLS check failed (" + e.code + "). Check certificate issuance, CAA and port 443."
            : e.message,
        ),
      ),
    )
    req.end()
  })
}
