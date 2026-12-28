// Explicitly restricted to a disposable local replica set. See ops/README.md.
const assert = require("node:assert/strict")
const { test } = require("node:test")
const crypto = require("node:crypto")
const https = require("node:https")
const fs = require("node:fs")
const { NextRequest } = require("next/server")
const { PrismaClient } = require("../src/generated/client")
const { transformSync } = require("esbuild")
const path = require("node:path")
const env = process.env
assert.match(
  env.DATABASE_URL || "",
  /^mongodb:\/\/127\.0\.0\.1:\d+\/domains\?directConnection=true&replicaSet=rs0$/,
)
env.TENANT_ORIGIN_IPV4 = "127.0.0.1"
env.TENANT_ROUTING_SECRET = "local-" + crypto.randomUUID()
const db = new PrismaClient()
const oid = () => crypto.randomBytes(12).toString("hex")
let owner = oid(),
  port,
  failure = false,
  wrong = false,
  edge = false
const tokens = new Map()
class DNS {
  async resolveTxt(name) {
    if (failure) throw Object.assign(Error(), { code: "ETIMEOUT" })
    return (tokens.get(name.slice(10)) || []).map((t) => [t])
  }
  async resolve4() {
    return [edge ? "192.0.2.9" : "127.0.0.1"]
  }
  async resolve6() {
    return []
  }
}
function compile(file, imports = {}) {
  const code = transformSync(fs.readFileSync(path.join(__dirname, "../src", file), "utf8"), {
    loader: "ts",
    format: "cjs",
  }).code
  const mod = {}
  new Function("module", "require", code)(mod, (k) => imports[k] || require(k))
  return mod.exports
}
const check = compile("lib/domain-check.ts", {
  "node:dns/promises": { Resolver: DNS },
  "node:https": {
    request: (opts, cb) => {
      assert.ok(["192.0.2.9", "127.0.0.1"].includes(opts.hostname))
      return https.request({ ...opts, hostname: "127.0.0.1", port }, cb)
    },
  },
})
const domains = compile("lib/site-domains.ts", {
  "./db": { db },
  "./domain-check": {
    ...check,
    inspectDNS: (name, token) =>
      check.inspectDNS(name, token, new DNS(), async () => ({ check: (ip) => ip === "192.0.2.9" })),
  },
})
const shared = {
  "@/lib/db": { db },
  "@/lib/site-domains": domains,
  "@/lib/domain-check": check,
  "@/lib/auth": { getAuthSession: async () => ({ user: { id: owner } }) },
}
const api = compile("app/api/site/[siteId]/domains/route.ts", shared)
const { proxy } = compile("proxy.ts", {
  "./lib/domain-check": check,
  "./lib/site-domains": domains,
  "./lib/tenant-hosts": compile("lib/tenant-hosts.ts"),
  "./lib/actions/helpers/cached-tenant": {},
})
const route = (host, url) => proxy(new NextRequest("https://" + host + url, { headers: { host } }))
test("local MongoDB + HTTPS custom domain lifecycle", async (t) => {
  const server = https.createServer(
    { key: fs.readFileSync(env.QA_KEY), cert: fs.readFileSync(env.NODE_EXTRA_CA_CERTS) },
    async (req, res) => {
      const result = await route(req.headers.host, req.url)
      res.writeHead(result.status, wrong ? {} : Object.fromEntries(result.headers))
      res.end()
    },
  )
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  port = server.address().port
  const ids = [oid(), oid()]
  const siteId = ids[0]
  const where = { siteId: { in: ids } }
  t.after(async () => {
    server.close()
    await db.domainBinding.deleteMany({ where })
    await db.domainPreference.deleteMany({ where })
    await db.domainEvent.deleteMany({ where })
    await db.site.deleteMany({ where: { id: { in: ids } } })
    await db.$disconnect()
  })
  for (const id of ids)
    await db.site.create({
      data: { id, subdomain: "qa-" + id, url: id + ".example.org", title: "QA", userId: owner },
    })
  const call = async (method, body, id = siteId) =>
    api[method](
      new Request("https://localhost/", {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
      { params: { siteId: id } },
    )
  const status = async () => (await call("GET")).json()
  const sync = async () => {
    await db.domainBinding.updateMany({ where, data: { nextAt: new Date(0) } })
    return domains.syncDomains(new Map(ids.map((id) => [id, owner])))
  }
  assert.equal((await call("POST", { domain: "www.meindesk.gr" })).status, 400)
  assert.equal((await call("POST", { domain: "example.org" })).status, 200)
  const rows = (await status()).domains
  assert.equal(rows.length, 2)
  assert.deepEqual(await sync(), [])
  for (const row of rows) tokens.set(row.host, [row.token])
  assert.equal((await sync()).length, 2)
  wrong = true
  await sync()
  assert.match((await status()).domains[0].detail, /Route check failed/)
  wrong = false
  await sync()
  let state = await status()
  assert.equal(state.primary, "example.org", JSON.stringify(state.domains.map((r) => r.detail)))
  assert.ok(state.domains.every((d) => d.ssl && d.certificateEnd && d.detail.includes("14 days")))
  const www = rows.find((d) => d.host.startsWith("www"))
  const redirect = await route(www.host, "/shop?item=2")
  assert.equal(redirect.status, 301)
  assert.equal(redirect.headers.get("location"), "https://example.org/shop?item=2")
  assert.ok((await route("example.org", "/")).headers.get("x-middleware-rewrite").includes(siteId))
  assert.equal((await call("PATCH", { action: "primary", token: www.token })).status, 200)
  assert.equal((await status()).primary, www.host)
  edge = true
  await sync()
  assert.ok((await status()).domains.every((d) => d.cloudflare && d.ssl))
  edge = false
  failure = true
  await sync()
  state = await status()
  assert.ok(state.domains.every((d) => !d.ssl && d.detail.includes("ETIMEOUT") && d.lastSuccess))
  failure = false
  await sync()
  assert.equal((await call("POST", { domain: "example.org", pair: false }, ids[1])).status, 200)
  const other = (await (await call("GET", undefined, ids[1])).json()).domains[0]
  tokens.get("example.org").push(other.token)
  await sync()
  assert.match(
    (await (await call("GET", undefined, ids[1])).json()).domains[0].detail,
    /another website/,
  )
  await db.domainBinding.updateMany({ where, data: { checkedAt: new Date(0) } })
  assert.equal((await call("PATCH", { action: "retry", token: www.token })).status, 200)
  assert.ok((await status()).events.some((e) => e.message === "Verification queued"))
  assert.equal((await call("DELETE", { token: www.token })).status, 200)
  assert.equal(await domains.customSite(www.host), null)
  const next = oid()
  await db.site.update({ where: { id: siteId }, data: { userId: next } })
  assert.equal((await call("GET")).status, 404)
  assert.equal(await domains.customSite("example.org"), null)
  owner = next
  assert.equal((await call("POST", { domain: "example.org", pair: false })).status, 200)
  assert.equal((await status()).domains.length, 1)
  await db.site.delete({ where: { id: siteId } })
  await sync()
  assert.equal(await db.domainBinding.count({ where: { siteId } }), 0)
})
