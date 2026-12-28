import { readFileSync, writeFileSync } from "node:fs"
import { setTimeout as sleep } from "node:timers/promises"

const origin = "http://meindesk-origin:3000"
const file = "/routes/meindesk.yaml"
const token = process.env.TENANT_ROUTING_SECRET
if (!token) throw new Error("Missing routing secret")

// Explicit records are managed by Coolify or belong to separate applications.
const fixed = new Set([
  "admin", "www", "mail", "games", "demo", "studio-pda", "management-pda",
  "tas", "sldvsl", "test-site", "demo-5f72ecd6acb2",
])
function config(names, domains = []) {
  const routers = {}
  if (!Array.isArray(domains)) throw new Error("Invalid domains")
  for (const name of names) {
    if (typeof name !== "string" || !/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(name)) {
      throw new Error("Invalid tenant name")
    }
  }
  for (const host of domains) {
    if (typeof host !== "string" || host.length > 253 ||
        !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)
        || /(^|\.)meindesk\.gr$/.test(host)) throw new Error("Invalid domain")
  }
  for (const name of [...names, ...domains]) {
    if (fixed.has(name)) continue
    const host = name.includes(".") ? name : name + ".meindesk.gr"
    const base = {
      rule: "Host(`" + host + "`)",
      service: "meindesk-tenants",
      priority: 10,
    }
    routers["meindesk-http-" + name] = {
      ...base, entryPoints: ["http"], middlewares: ["meindesk-https"],
    }
    routers["meindesk-tls-" + name] = {
      ...base, entryPoints: ["https"], tls: { certResolver: "letsencrypt" },
    }
  }
  return JSON.stringify({ http: {
    routers,
    services: { "meindesk-tenants": { loadBalancer: {
      passHostHeader: true, servers: [{ url: origin }],
    } } },
    middlewares: { "meindesk-https": { redirectScheme: { scheme: "https", permanent: true } } },
  } }) + "\n"
}

let healthy = false
for (;;) {
  try {
    const response = await fetch(origin + "/api/internal/tenant-hosts", {
      headers: { authorization: "Bearer " + token },
      redirect: "error", signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error("Tenant lookup returned " + response.status)
    const { hosts, domains } = await response.json()
    if (!Array.isArray(hosts)) throw new Error("Invalid host list")
    const next = config(hosts, domains)
    const changed = readFileSync(file, "utf8") !== next
    if (changed) writeFileSync(file, next)
    if (!healthy || changed) console.log("Tenant routes synchronized", hosts.length)
    healthy = true
  } catch (error) {
    console.error("Keeping last routes", error.cause?.code || error.message)
    healthy = false
  }
  await sleep(20000)
}
