const test = require("node:test")
const assert = require("node:assert/strict")
const { NextRequest } = require("next/server")
test("crawler files and public metadata stay scoped to the resolved tenant", async () => {
  const alpha = "a".repeat(24),
    beta = "b".repeat(24),
    asset = "c".repeat(24)
  const icon = "/api/studio/" + alpha + "/images/" + asset
  const sites = {
    [alpha]: {
      id: alpha,
      userId: "alice",
      subdomain: "alpha",
      title: "Alpha",
      status: "active",
      settings: { appearance: { favicon: icon } },
    },
    [beta]: {
      id: beta,
      userId: "bob",
      subdomain: "beta",
      title: "Beta",
      status: "active",
      settings: { appearance: { indexable: false } },
    },
  }
  const binding = {
    claim: "alpha.example.org",
    host: "alpha.example.org",
    siteId: alpha,
    ownerId: "alice",
    ssl: true,
    expiresAt: new Date(Date.now() + 60000),
    certificateEnd: new Date(Date.now() + 60000),
  }
  const db = {
    site: { findUnique: async ({ where }) => sites[where.id], findFirst: async () => sites[alpha] },
    domainBinding: {
      findUnique: async ({ where }) => (where.claim === binding.host ? binding : null),
      findMany: async ({ where }) => (where.siteId === alpha ? [binding] : []),
    },
    domainPreference: { findUnique: async () => null },
    studioAsset: {
      findFirst: async ({ where }) =>
        where.id === asset && where.siteId === alpha && !where.private
          ? { mime: "image/png", data: Buffer.from([137, 80, 78, 71]) }
          : null,
    },
  }
  const result = await require("esbuild").build({
    stdin: {
      contents: `
 export {proxy} from "./src/proxy"
 export {GET as icon} from "./src/app/(tenant)/[tenantId]/favicon.ico/route"
 export {GET as robots} from "./src/app/(tenant)/[tenantId]/robots.txt/route"
 export {GET as sitemap} from "./src/app/(tenant)/[tenantId]/sitemap.xml/route"
 export {GET as image} from "./src/app/api/studio/[siteId]/images/[id]/route"
 export {generateMetadata} from "./src/builder/public"
 `,
      resolveDir: process.cwd(),
    },
    platform: "node",
    format: "cjs",
    packages: "external",
    bundle: true,
    write: false,
    plugins: [
      {
        name: "fixtures",
        setup(b) {
          b.onResolve({ filter: /^(?:@\/lib\/db|\.\/db)$/ }, () => ({ path: "db", external: true }))
          b.onResolve(
            {
              filter:
                /cached-tenant$|docs\/Reader$|^\.\/(repository|view)$|AnalyticsTracker$|analytics-ingest-token$|analytics\/experiments$/,
            },
            () => ({ path: "fixtures", external: true }),
          )
        },
      },
    ],
  })
  const mod = { exports: {} }
  const fixtures = {
    getCachedSiteIdBySubdomain: async (name) => ({ alpha, beta })[name],
    published: async (id) => ({
      home: { id: "home", kind: "page", title: sites[id].title, slug: "", nodes: [], data: {} },
      hidden: { id: "hidden", kind: "page", slug: "hidden", data: { noindex: "yes" } },
    }),
  }
  new Function("module", "require", result.outputFiles[0].text)(mod, (key) =>
    key === "db" ? { db } : key === "fixtures" ? fixtures : require(key),
  )
  const app = mod.exports
  async function request(host, path, handler, tenantId) {
    const req = new NextRequest("https://" + host + path, { headers: { host } })
    const response = await app.proxy(req)
    assert.equal(new URL(response.headers.get("x-middleware-rewrite")).pathname, "/" + tenantId + path)
    return app[handler](req, { params: Promise.resolve({ tenantId }) })
  }
  for (const host of ["alpha.meindesk.gr", binding.host]) {
    const res = await request(host, "/favicon.ico", "icon", alpha)
    assert.equal(res.headers.get("location"), icon)
    const image = await app.image(new Request("https://" + host + icon), {
      params: Promise.resolve({ id: asset, siteId: alpha }),
    })
    assert.equal(image.headers.get("content-type"), "image/png")
    assert.equal((await image.arrayBuffer()).byteLength, 4)
    assert.match(
      await (await request(host, "/robots.txt", "robots", alpha)).text(),
      /Sitemap: https:\/\/alpha.example.org\/sitemap.xml/,
    )
    const xml = await (await request(host, "/sitemap.xml", "sitemap", alpha)).text()
    assert.match(xml, /<loc>https:\/\/alpha.example.org\/<\/loc>/)
    assert.doesNotMatch(xml, /hidden|beta/)
  }
  const meta = await app.generateMetadata({ params: Promise.resolve({ tenantId: alpha }) })
  assert.equal(meta.icons.icon, icon)
  assert.equal(meta.alternates.canonical, "https://alpha.example.org/")
  assert.doesNotMatch(
    await (await request("beta.meindesk.gr", "/sitemap.xml", "sitemap", beta)).text(),
    /<loc>/,
  )
  assert.match(
    await (await request("beta.meindesk.gr", "/favicon.ico", "icon", beta)).text(),
    />B<\/text>/,
  )
  assert.equal(
    (await app.generateMetadata({ params: Promise.resolve({ tenantId: beta }) })).robots.index,
    false,
  )
  binding.ssl = false
  assert.match(
    await (await request("alpha.meindesk.gr", "/robots.txt", "robots", alpha)).text(),
    /https:\/\/alpha.meindesk.gr\/sitemap.xml/,
  )
})
