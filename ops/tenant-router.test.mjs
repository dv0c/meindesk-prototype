import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const code = readFileSync(new URL("./tenant-router.mjs", import.meta.url), "utf8")
const config = runInNewContext(code.slice(code.indexOf("const fixed"), code.indexOf("let healthy")) + "\nconfig", { origin: "http://meindesk-origin:3000" })

test("only explicit tenant names receive HTTPS and redirects", () => {
  const { http } = JSON.parse(config(["new-shop", "www", "admin", "test-site"]))
  assert.equal(Object.keys(http.routers).length, 2)
  const tls = http.routers["meindesk-tls-new-shop"]
  assert.equal(tls.rule, "Host(`new-shop.meindesk.gr`)")
  assert.equal(tls.tls.certResolver, "letsencrypt")
  assert.equal(http.services[tls.service].loadBalancer.passHostHeader, true)
  assert.equal(http.middlewares["meindesk-https"].redirectScheme.scheme, "https")
  assert.equal(Object.keys(JSON.parse(config([])).http.routers).length, 0)
})

test("invalid host input cannot generate proxy rules", () => {
  for (const host of ["*.example", "other.domain", "bad`name", "-invalid", "abc-", 123]) {
    assert.throws(() => config([host]), /Invalid tenant/)
  }
})

test("custom hosts use exact TLS rules alongside platform tenants", () => {
  const {http} = JSON.parse(config(["new-shop"], ["www.example.org","example.org"]))
  assert.equal(Object.keys(http.routers).length, 6)
  assert.equal(http.routers["meindesk-tls-www.example.org"].rule, "Host(`www.example.org`)")
  for (const host of ["www.meindesk.gr","meindesk.gr","*.example.org","a.org`) || Host(`b.org"]) {
    assert.throws(() => config([], [host]))
  }
})
