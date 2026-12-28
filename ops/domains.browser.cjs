const assert = require("node:assert/strict")
const { test } = require("node:test")
const crypto = require("node:crypto")
const { PrismaClient } = require("../src/generated/client")
const bcrypt = require("bcrypt")
const puppeteer = require("puppeteer")
const base = new URL(process.env.NEXTAUTH_URL)
assert.equal(base.hostname, "localhost")
assert.match(process.env.DATABASE_URL, /^mongodb:\/\/127\.0\.0\.1:\d+\/meincheck\?/)
test("owner dashboard connects a pair, displays DNS and removes an alias", async (t) => {
  const db = new PrismaClient()
  const subdomain = "qa" + crypto.randomBytes(6).toString("hex")
  const email = subdomain + "@example.invalid"
  const password = crypto.randomUUID()
  const browser = await puppeteer.launch()
  const user = await db.user.create({
    data: { email, name: "Local QA", hashedPassword: await bcrypt.hash(password, 10) },
  })
  const site = await db.site.create({
    data: { title: "Local QA", subdomain, userId: user.id, url: subdomain + ".localhost" },
  })
  const where = { siteId: site.id }
  t.after(async () => {
    await browser.close()
    await db.domainBinding.deleteMany({ where })
    await db.domainPreference.deleteMany({ where })
    await db.domainEvent.deleteMany({ where })
    await db.site.delete({ where: { id: site.id } })
    await db.user.delete({ where: { id: user.id } })
    await db.$disconnect()
  })
  const p = await browser.newPage()
  p.setDefaultTimeout(12000)
  await p.goto(base.origin + "/api/auth/csrf")
  await p.evaluate(
    async (email, password) => {
      const { csrfToken } = await (await fetch("/api/auth/csrf")).json()
      await fetch("/api/auth/callback/credentials", {
        method: "POST",
        body: new URLSearchParams({ email, password, csrfToken, json: "true" }),
      })
    },
    email,
    password,
  )
  await p.goto(base.origin + "/dashboard/" + site.id + "/projects/settings/domains")
  await p.waitForSelector('[aria-label="Domain name"]')
  await p.type('[aria-label="Domain name"]', "example.org")
  await p.keyboard.press("Enter")
  await p.waitForFunction(() => document.body.innerText.includes("_meindesk.www.example.org"))
  await p.click("::-p-text(Disconnect)")
  await p.click("::-p-text(Confirm disconnect)")
  await p.waitForFunction(
    () => document.querySelectorAll("section button[title='Copy value']").length === 4,
  )
  assert.equal(await db.domainBinding.count({ where }), 1)
})
