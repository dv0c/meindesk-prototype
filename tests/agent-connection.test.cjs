const test = require("node:test")
const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { transformSync } = require("esbuild")
function load(file, dependencies) {
  const code = transformSync(readFileSync(file, "utf8"), { format: "cjs", loader: "ts" }).code
  const mod = {}
  new Function("module", "require", "process", code)(mod, (id) => dependencies[id] || require(id), {
    env: { NODE_ENV: "production", NEXTAUTH_SECRET: "test-only-session-password" },
  })
  return mod.exports
}
test("connection cookie is encrypted and scoped, supports updating model and disconnect", async () => {
  let jar,
    user = "alice"
  const store = load("src/lib/agent-connection.ts", {
    "next/headers": {
      cookies: async () => ({
        get: () => jar,
        set: (name, value, options) => {
          jar = { name, value, options }
        },
      }),
    },
  })
  const api = load("src/app/api/agent/connection/route.ts", {
    "@/lib/agent-connection": store,
    "@/lib/security/route-auth": { requireAuth: async () => ({ user: { id: user } }) },
  })
  const post = (body) =>
    api.POST(
      new Request("https://localhost/api/agent/connection", {
        method: "POST",
        headers: { "x-agent-connection": "1" },
        body: JSON.stringify(body),
      }),
    )
  const metadata = { provider: "gemini", model: "gemini-3.5-flash-lite" }
  const key = "fake-local-credential"
  assert.deepEqual(await (await post({ ...metadata, key })).json(), metadata)
  assert.equal(jar.options.httpOnly, true)
  assert.equal(jar.options.secure, true)
  assert.equal(jar.options.sameSite, "strict")
  assert.equal(jar.options.maxAge, 90 * 86400)
  assert.ok(!jar.value.includes(key))
  assert.deepEqual(await (await api.GET()).json(), metadata)
  assert.equal((await store.savedConnection(user)).key, key)
  user = "bob"
  assert.deepEqual(await (await api.GET()).json(), {})
  assert.equal((await post(metadata)).status, 400)
  user = "alice"
  assert.equal((await post({ ...metadata, provider: "openai" })).status, 400)
  assert.equal((await post({ ...metadata, model: "gemini-3.6-flash" })).status, 200)
  assert.equal((await store.savedConnection(user)).key, key)
  await post({ clear: true })
  assert.equal(jar.options.maxAge, 0)
  assert.equal(await store.savedConnection(user), undefined)
})
