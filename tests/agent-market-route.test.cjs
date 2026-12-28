const test = require("node:test")
const assert = require("node:assert/strict")
const esbuild = require("esbuild")
const template = require("./market-fixture.json")
const output = esbuild.buildSync({
  entryPoints: ["src/app/api/studio/market-templates/route.ts"],
  platform: "node",
  bundle: true,
  format: "cjs",
  write: false,
  external: ["@/lib/auth", "@/lib/prisma-client", "@/lib/security/route-auth"],
}).outputFiles[0].text
test("Marketplace requires approval and ownership, retries do not duplicate or expose owner", async () => {
  const rows = new Map()
  let owner = false
  const db = {
    studioMarketTemplate: {
      upsert: async ({ create }) => {
        if (!rows.has(create.id)) rows.set(create.id, create)
        return rows.get(create.id)
      },
      findMany: async () => [...rows.values()],
    },
  }
  const mod = {}
  new Function("module", "require", output)(mod, (key) => {
    if (key === "@/lib/auth") return { getAuthSession: async () => ({ user: { id: "owner" } }) }
    if (key === "@/lib/security/route-auth")
      return {
        requireSiteOwnership: async () => {
          if (!owner) throw Error()
        },
      }
    if (key === "@/lib/prisma-client") return { prismaClient: db }
    return require(key)
  })
  const endpoint = "https://example.test/api/studio/market-templates"
  const submit = (approved) =>
    mod.exports.POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: "0123456789abcdef01234567",
          key: "12345678-1234-4222-8444-123456789012",
          template,
          approved,
        }),
      }),
    )
  assert.equal((await submit(true)).status, 403)
  owner = true
  assert.equal((await submit(false)).status, 400)
  assert.equal((await submit()).status, 400)
  assert.equal(rows.size, 0)
  assert.equal((await submit(true)).status, 200)
  assert.equal((await submit(true)).status, 200)
  assert.equal(rows.size, 1)
  const items = await (await mod.exports.GET(new Request(endpoint))).json()
  assert.equal(items[0].template.name, template.name)
  assert.equal(items[0].owner, undefined)
})

test("owner stats, preview counting, stale edits and private drafts", async () => {
  const id = "community:12345678-1234-4222-8444-123456789012"
  let account = "visitor"
  const row = {
    id,
    owner: "author",
    blueprint: JSON.stringify(template),
    unpublished: false,
    views: 0,
    revision: 0,
  }
  const matches = (w) =>
    !w ||
    Object.entries(w).every(([k, v]) =>
      k === "OR"
        ? v.some(matches)
        : typeof v !== "object"
          ? row[k] === v
          : "not" in v
            ? row[k] !== v.not
            : "isSet" in v
              ? k in row === v.isSet
              : false,
    )
  const db = {
    studioMarketTemplate: {
      findFirst: async ({ where }) => (matches(where) ? row : null),
      findMany: async ({ where }) => (matches(where) ? [row] : []),
      updateMany: async ({ where, data }) => {
        if (!matches(where)) return { count: 0 }
        if (data.views) row.views += data.views.increment
        else Object.assign(row, data)
        return { count: 1 }
      },
    },
    studioInstallation: {
      groupBy: async () => [{ asset: id, _count: { _all: 2 } }],
      findMany: async () => [],
    },
  }
  const mod = {}
  new Function("module", "require", output)(mod, (key) => {
    if (key === "@/lib/auth") return { getAuthSession: async () => ({ user: { id: account } }) }
    if (key === "@/lib/security/route-auth") return {}
    if (key === "@/lib/prisma-client") return { prismaClient: db }
    return require(key)
  })
  const endpoint = "https://example.test/api/studio/market-templates"
  const read = async (suffix = "") => (await mod.exports.GET(new Request(endpoint + suffix))).json()
  const patch = async (action, values = {}) =>
    (
      await mod.exports.PATCH(
        new Request(endpoint, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, action, ...values }),
        }),
      )
    ).status
  assert.deepEqual(await read("?mine=1"), [])
  assert.equal(await patch("unpublish", { revision: 0 }), 404)
  await patch("view")
  account = "author"
  await patch("view")
  const [stats] = await read("?mine=1")
  assert.equal(stats.views, 1)
  assert.equal(stats.installs, 2)
  assert.equal(await patch("unpublish", { revision: 0 }), 204)
  assert.equal(await patch("republish", { revision: 0 }), 409)
  assert.equal(
    await patch("update", { revision: 1, template: { ...template, name: "Private version" } }),
    204,
  )
  assert.equal(JSON.parse(row.blueprint).name, template.name)
  assert.equal((await read("?mine=1"))[0].template.name, "Private version")
  account = "visitor"
  assert.deepEqual(await read(), [])
  await patch("view")
  assert.equal(row.views, 1)
  account = "author"
  assert.equal(await patch("republish", { revision: 2 }), 204)
  const [live] = await read()
  assert.equal(live.template.name, "Private version")
  assert.equal(live.views, undefined)
})

test("owner saves privately, confirms in-place update and cannot overwrite stale or unpublished versions", async () => {
  const js = esbuild.buildSync({
    stdin: {
      contents:
        'export {POST} from "./src/app/api/studio/market-templates/[key]/route";export {marketSite,marketSchema} from "./src/builder/marketTemplate"',
      resolveDir: process.cwd(),
    },
    platform: "node",
    bundle: true,
    format: "cjs",
    write: false,
    external: ["@/lib/auth", "@/lib/prisma-client"],
  }).outputFiles[0].text
  const key = "market-12345678-1234-4222-8444-123456789012"
  const row = {
    id: key.replace("market-", "community:"),
    owner: "author",
    blueprint: JSON.stringify(template),
    views: 34,
  }
  let account = "other"
  const db = {
    studioMarketTemplate: {
      findFirst: async ({ where }) =>
        where.owner === row.owner && where.id === row.id ? row : null,
      updateMany: async ({ where, data }) => {
        assert.equal(where.id, row.id)
        assert.equal(where.owner, row.owner)
        Object.assign(row, data)
        return { count: 1 }
      },
    },
  }
  const mod = {}
  new Function("module", "require", js)(mod, (k) =>
    k === "@/lib/auth"
      ? { getAuthSession: async () => ({ user: { id: account } }) }
      : k === "@/lib/prisma-client"
        ? { prismaClient: db }
        : require(k),
  )
  const { POST, marketSite, marketSchema } = mod.exports
  const docs = marketSite(marketSchema.parse(template))
  docs.home.title = "Edited"
  const send = async (op, generation, revision = 0, approved = true) =>
    (
      await POST(
        new Request("https://example.test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ op, generation, revision, approved, docs }),
        }),
        { params: Promise.resolve({ key }) },
      )
    ).status
  assert.equal(await send("save", 0), 404)
  account = "author"
  assert.equal(await send("save", 0), 200)
  assert.equal(row.blueprint, JSON.stringify(template))
  assert.equal(JSON.parse(row.visualDraft).home.title, "Edited")
  assert.equal(await send("update", 0), 409)
  assert.equal(await send("update", 1, 0, false), 400)
  assert.equal(await send("update", 1), 200)
  assert.equal(JSON.parse(row.blueprint).canvas.home.title, "Edited")
  assert.equal(row.visualDraft, null)
  assert.equal(row.views, 34)
  row.unpublished = true
  docs.home.title = "Private"
  assert.equal(await send("save", 2, 0), 409)
  assert.equal(await send("update", 2, 1), 200)
  assert.equal(JSON.parse(row.draftBlueprint).canvas.home.title, "Private")
  assert.equal(JSON.parse(row.blueprint).canvas.home.title, "Edited")
  assert.equal(row.unpublished, true)
})
