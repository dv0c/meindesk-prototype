const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const { transformSync } = require("esbuild")
const source = fs.readFileSync("src/app/api/team/[siteId]/studio/agent/route.ts", "utf8")
const providerModule = transformSync(fs.readFileSync("src/lib/agent-provider.ts", "utf8"), {
  format: "cjs",
  loader: "ts",
}).code
const budget = {}
new Function(
  "module",
  transformSync(fs.readFileSync("src/lib/agent-budget.ts", "utf8"), { format: "cjs", loader: "ts" })
    .code,
)(budget)
const guide = {}
new Function("module", "require", require("esbuild").buildSync({
  entryPoints: ["src/builder/agentGuide.ts"], bundle: true, platform: "node", format: "cjs", write: false,
}).outputFiles[0].text)(guide,require)
const compiled = transformSync(source, { format: "cjs", loader: "ts" }).code

function invoke(provider, owner, fetch, overrides = {}) {
  const auth = {
    requireAuth: async () => ({ user: { id: "owner" } }),
    requireSiteOwnership: async () => {
      if (!owner) throw Error("Forbidden")
    },
  }
  const shared = {}
  new Function("module", "require", "fetch", providerModule)(
    shared,
    (id) => (id === "./agent-budget" ? budget.exports : require(id)),
    fetch,
  )
  const mod = {}
  new Function("module", "require", "fetch", compiled)(
    mod,
    (name) =>
      name === "@/lib/security/route-auth"
        ? auth
        : name === "@/lib/agent-provider"
          ? shared.exports
          : name === "@/builder/agentGuide" ? guide.exports : require(name),
    fetch,
  )
  return mod.exports.POST(
    new Request("https://localhost/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        provider,
        key: "test-only-credential",
        model: "model",
        context: "{}",
        conversation: [{ role: "user", text: "Change title" }],
        ...overrides,
      }),
    }),
    { params: Promise.resolve({ siteId: "0123456789abcdef01234567" }) },
  )
}
test("non-owners cannot call a provider", async () => {
  let called = false
  const res = await invoke("openai", false, () => {
    called = true
  })
  assert.equal(res.status, 403)
  assert.equal(called, false)
})
for (const provider of ["gemini", "openai"])
  test(
    provider + " uses fixed HTTPS endpoint and passes key only in authentication headers",
    async () => {
      let url, options
      const payload = { message: "Edited", actions: [{ op: "edit", title: "New title" }] }
      const text = JSON.stringify(payload)
      const gemini = provider === "gemini"
      const res = await invoke(provider, true, async (u, o) => {
        url = u
        options = o
        return Response.json(
          gemini
            ? { candidates: [{ content: { parts: [{ text }] } }] }
            : { choices: [{ message: { content: text } }] },
        )
      })
      assert.equal(
        url,
        gemini
          ? "https://generativelanguage.googleapis.com/v1beta/models/model:generateContent"
          : "https://api.openai.com/v1/chat/completions",
      )
      assert.equal(options.redirect, "error")
      assert.equal(
        options.headers[gemini ? "x-goog-api-key" : "Authorization"],
        (gemini ? "" : "Bearer ") + "test-only-credential",
      )
      assert.ok(!options.body.includes("test-only-credential"))
      assert.deepEqual(await res.json(), payload)
    },
  )
test("provider errors never echo raw credential messages", async () => {
  const res = await invoke(
    "openai",
    true,
    async () => new Response("test-only-credential", { status: 401 }),
  )
  assert.equal(res.status, 502)
  assert.ok(!(await res.text()).includes("test-only-credential"))
})
test("unavailable Gemini models get an actionable error without provider details", async () => {
  const res = await invoke(
    "gemini",
    true,
    async () => new Response("test-only-credential", { status: 404 }),
  )
  assert.equal(res.status, 502)
  const { error } = await res.json()
  assert.match(error, /Gemini model unavailable/)
  assert.doesNotMatch(error, /test-only-credential/)
})

for (const provider of ["gemini", "openai"])
  test(provider + " usage and cached input counted once", async () => {
    const text = '{"message":"ok","actions":[]}'
    const res = await invoke(provider, true, async (_, options) => {
      const request = JSON.parse(options.body)
      assert.equal(request.generationConfig?.maxOutputTokens ?? request.max_completion_tokens, 6144)
      const input = JSON.parse(request.contents?.[0].parts[0].text ?? request.messages[1].content)
      assert.deepEqual(input.workspace, {})
      return Response.json(
        provider === "gemini"
          ? {
              usageMetadata: {
                promptTokenCount: 123,
                totalTokenCount: 143,
                cachedContentTokenCount: 70,
              },
              candidates: [{ content: { parts: [{ text }] } }],
            }
          : {
              usage: {
                prompt_tokens: 123,
                completion_tokens: 20,
                total_tokens: 143,
                prompt_tokens_details: { cached_tokens: 70 },
              },
              choices: [{ message: { content: text } }],
            },
      )
    })
    assert.equal(res.headers.get("x-agent-input"), "123")
    assert.equal(res.headers.get("x-agent-output"), "20")
    assert.equal(res.headers.get("x-agent-cached"), "70")
  })
test("oversized prompt stops before provider billing", async () => {
  let called = false
  const r = await invoke(
    "openai",
    true,
    async () => {
      called = true
    },
    { window: 4096, context: JSON.stringify({ large: "a".repeat(18000) }) },
  )
  assert.equal(r.status, 413)
  assert.equal(called, false)
})
