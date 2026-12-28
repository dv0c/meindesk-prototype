import test from "node:test"
import assert from "node:assert/strict"
import { inspectDNS, validHost } from "../src/lib/domain-check.ts"

const target = (process.env.TENANT_ORIGIN_IPV4 = "192.0.2.45")

test("external names only", () => {
  for (const host of [
    "meindesk.gr",
    "a.meindesk.gr",
    "*.example.org",
    "127.0.0.1",
    "example.org/path",
    "localhost",
    "a.local",
  ])
    assert.equal(validHost(host), false)
  for (const host of ["example.com", "www.example.org", "shop.example.co.uk"])
    assert.equal(validHost(host), true)
})

test("ownership and routing are independent and require all addresses to match", async () => {
  const check = (v4, v6 = [], token = "proof") =>
    inspectDNS(
      "shop.example.org",
      token,
      {
        resolveTxt: async (name) => {
          assert.equal(name, "_meindesk.shop.example.org")
          return [["pr", "oof"]]
        },
        resolve4: async () => v4,
        resolve6: async () => v6,
      },
      async () => ({ check: () => false }),
    )
  assert.deepEqual(await check([target]), { txt: true, address: true, edge: "", detail: "" })
  assert.deepEqual(await check([target], [], "different"), {
    txt: false,
    address: true,
    edge: "",
    detail: "TXT value differs from your verification code",
  })
  for (const ips of [[], ["192.0.2.1"], [target, "192.0.2.1"]])
    assert.equal((await check(ips)).address, false)
  assert.equal((await check([target], ["::1"])).address, false)
})

test("Cloudflare requires matching ownership and only approved edge addresses", async () => {
  const resolve = async (v6) =>
    inspectDNS(
      "example.org",
      "code",
      {
        resolveTxt: async () => [["code"]],
        resolve4: async () => ["192.0.2.5"],
        resolve6: async () => v6,
      },
      async () => ({ check: (ip) => ip === "192.0.2.5" || ip === "2001:db8::1" }),
    )
  assert.equal((await resolve(["2001:db8::1"])).edge, "192.0.2.5")
  assert.equal((await resolve(["::1"])).address, false)
})
