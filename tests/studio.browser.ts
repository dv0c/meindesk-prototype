import puppeteer from "puppeteer"
import { prismaClient as db } from "../src/lib/prisma-client"
import { nanoid } from "nanoid"
import bcrypt from "bcrypt"
import { test } from "node:test"
import assert from "node:assert/strict"
import { workspace } from "../src/builder/repository"

// These tests exercise the Studio-specific protected layout and field controls.
async function openLayoutFields(page: import("puppeteer").Page) {
  const editor = await page.waitForFrame((frame) => frame.url() === "about:srcdoc")
  await editor.waitForSelector('.top [aria-label="Options"]')
  await editor.click('.top [aria-label="Options"]')
  const item = await editor.waitForSelector("::-p-text(Layout fields and reusable widgets)")
  await item!.click()
  await page.waitForSelector(".ms-title")
}

test("write, design, publish, public tenant and draft isolation", { timeout: 200000 }, async () => {
  const base = new URL(process.env.NEXTAUTH_URL!)
  if (
    base.hostname !== "localhost" ||
    !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
  )
    throw Error("Use an isolated local application and meincheck replica set")
  const id = "qa" + nanoid(8).toLowerCase().replace(/[_-]/g, "a"),
    email = id + "@example.invalid",
    password = nanoid()
  const user = await db.user.create({
    data: { email, name: "Editor", hashedPassword: await bcrypt.hash(password, 10) },
  })
  const url = base.origin.replace("localhost", id + ".localhost")
  const site = await db.site.create({
    data: { title: "Fieldnotes", url, subdomain: id, userId: user.id },
  })
  const browser = await puppeteer.launch({ headless: true })
  try {
    const p = await browser.newPage()
    const failures: string[] = []
    p.on("pageerror", (err) => failures.push(String(err)))
    p.setDefaultTimeout(45000)
    const click = async (text: string) => {
      await p.waitForFunction(
        (t) =>
          Array.from(document.querySelectorAll("button")).some(
            (b) => b.innerText.trim() === t && !b.disabled,
          ),
        {},
        text,
      )
      await p.evaluate(
        (t) =>
          Array.from(document.querySelectorAll("button"))
            .find((b) => b.innerText.trim() === t)!
            .click(),
        text,
      )
    }
    await p.setViewport({ width: 1320, height: 875 })
    await p.goto(base.origin + "/api/auth/csrf")
    await p.evaluate(
      async (email, password) => {
        const csrfToken = (await (await fetch("/api/auth/csrf")).json()).csrfToken
        await fetch("/api/auth/callback/credentials", {
          method: "POST",
          body: new URLSearchParams({ email, password, csrfToken, json: "true" }),
        })
      },
      email,
      password,
    )
    await p.goto(base.origin + "/dashboard/" + site.id + "/projects/website/builder/milos")
    await p.waitForFunction(() => location.pathname.includes("/prototype/"))
    await p.waitForSelector(".ms-start[data-ready=true]")
    await click("Blog")
    await p.click(".pt-create footer .pt-primary")
    await p.waitForSelector(".pt-mini")
    await p.click(".pt-create footer .pt-primary")
    await p.waitForSelector(".ms[data-ready=true] .ms-sheet .md-Heading")
    await p.click(".fr-menu summary")
    await click("Write")
    await openLayoutFields(p)
    const changeTitle = async (text: string) => {
      const t = await p.waitForSelector(".ms-title")
      await t!.evaluate((el) => (el as HTMLTextAreaElement).select())
      await p.keyboard.sendCharacter(text)
      await p.waitForFunction(
        (v) => (document.querySelector(".ms-title") as HTMLTextAreaElement).value === v,
        {},
        text,
      )
      await p.waitForFunction(() =>
        document.querySelector(".ms-top")?.textContent?.includes("Saved"),
      )
    }
    const headline = "Οι διαδρομές της Μήλου"
    await changeTitle(headline)
    const paragraph = ".ms-written .ms-prose.Text[contenteditable=true]"
    await p.waitForSelector(paragraph)
    await p.focus(paragraph)
    await p.$eval(paragraph, (el) => {
      const first = el.querySelector("p")!.firstChild!.firstChild!
      window.getSelection()!.setBaseAndExtent(first, 0, first, 10)
    })
    await p.click('.ms-written:focus-within .wp-bar button[title="Bold"]')
    await p.waitForSelector(".ms-prose .ms-bold")
    await p.$eval(paragraph, (el) => {
      const range = document.createRange()
      range.selectNodeContents(el.querySelector("p")!)
      range.collapse(false)
      const selection = window.getSelection()!
      selection.removeAllRanges()
      selection.addRange(range)
    })
    await p.keyboard.press("Enter")
    await p.waitForFunction(
      (q) =>
        document.querySelectorAll(q).length === 3 &&
        document.activeElement === document.querySelectorAll(q)[1],
      {},
      paragraph,
    )
    await p.keyboard.press("/")
    await p.waitForSelector(".wp-slash [role=option]")
    assert.equal(await p.$(".ms-dialog"), null)
    assert.equal(await p.$eval(".ms-right .active", (el) => el.textContent), "Άρθρο")
    await p.keyboard.type("head")
    assert.equal(await p.$eval(".wp-slash [aria-selected=true]", (el) => el.textContent), "Heading")
    await p.keyboard.press("Escape")
    await p.waitForSelector(".wp-slash", { hidden: true })
    await p.keyboard.sendCharacter("A new paragraph in Write.")
    await p.hover(".ms-written")
    await p.hover(".ms-written .wp-bar button[aria-label='More options']")
    await p.waitForSelector(".wp-more")
    await click("Copy styles")

    await p.waitForFunction(() => document.querySelector(".ms-top")?.textContent?.includes("Saved"))
    await p.click(".wp-menu summary")
    await click("Design")
    await p.waitForSelector(".ms-sheet .md-Heading")
    await p.click(".ms-sheet .md-Heading")
    await p.waitForSelector(".ms-resize")
    await p.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLButtonElement>(".fr-device"))
        .find((b) => b.textContent?.includes("Phone"))!
        .click(),
    )
    await p.click(".studio-preview")
    await p.waitForSelector(".ms-preview .md-site")
    assert.equal(await p.$eval(".md-site", (el) => el.scrollWidth <= el.clientWidth), true)
    await click("Back to editor")
    await click("Publish")
    await click("Entire site")
    await click("Publish selection")
    await p.waitForFunction(() =>
      document.querySelector(".ms-top")?.textContent?.includes("Published"),
    )
    await p.click(".fr-menu summary")
    await click("Write")
    await openLayoutFields(p)
    await changeTitle("Private draft")
    await p.reload()
    await openLayoutFields(p)
    await p.waitForFunction(() =>
      document.querySelector(".wp-post-name")?.textContent?.includes("Private draft"),
    )
    const publicTab = await browser.newPage()
    await publicTab.setViewport({ width: 390, height: 850 })
    await publicTab.goto(url + "/article/milos")
    assert.equal(await publicTab.$eval("h1", (e) => e.textContent), headline)
    assert.ok((await publicTab.title()).includes(headline))
    assert.equal(await publicTab.$eval(".md-Text strong", (el) => el.textContent), "By October")
    assert.ok((await publicTab.content()).includes("A new paragraph in Write."))
    assert.equal(await publicTab.$eval(".md-site", (el) => el.scrollWidth <= el.clientWidth), true)
    const api = await fetch(base.origin + "/api/v1/" + site.id + "/articles/milos")
    const article = await api.json()
    assert.equal(article.title, headline)
    assert.ok(article.html.includes("<strong>By October</strong>"))
    const endpoint = base.origin + "/api/v1/" + site.id + "/render"
    const publicRelease = await (await fetch(endpoint)).json()
    assert.equal(publicRelease.paths["/article/milos"], "milos")
    assert.equal(publicRelease.docs.milos.title, headline)
    assert.equal(publicRelease.preview, false)
    const preview = await p.evaluate(async (id) => {
      const response = await fetch("/api/team/" + id + "/studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op: "preview" }),
      })
      return (await response.json()).token
    }, site.id)
    assert.equal(
      (await fetch(endpoint, { headers: { Authorization: "Bearer invalid" } })).status,
      401,
    )
    const draftResponse = await fetch(endpoint, { headers: { Authorization: "Bearer " + preview } })
    assert.match(draftResponse.headers.get("cache-control") || "", /no-store/)
    const draft = await draftResponse.json()
    assert.equal(draft.preview, true)
    assert.equal(draft.docs.milos.title, "Private draft")
    assert.equal(
      (
        await fetch(endpoint.replace(site.id, "000000000000000000000001"), {
          headers: { Authorization: "Bearer " + preview },
        })
      ).status,
      401,
    )
    assert.equal((await fetch(base.origin + "/api/prototype/guide")).status, 200)
    assert.equal((await fetch(base.origin + "/api/team/" + site.id + "/studio")).status, 401)
    await publicTab.goto(url + "/journal")
    assert.equal((await publicTab.content()).includes("Private draft"), false)
    assert.ok(await publicTab.$('a[href="/article/milos"]'))
    assert.equal((await workspace(site.id))?.docs.milos.title, "Private draft")
    await publicTab.close()
    await p.bringToFront()
    await p.goto(base.origin + "/prototype/" + site.id + "/articles")
    await p.waitForSelector(".ms[data-ready=true] .ps-toolbar .ms-blue")
    await p.click(".ps-toolbar .ms-blue")
    await p.waitForSelector(".ps .ms-dialog input", { visible: true })
    await p.type(".ps .ms-dialog input", "A fresh post")
    await p.click(".ps .ms-dialog .ms-blue")
    await openLayoutFields(p)
    await p.waitForFunction(
      () => document.querySelector<HTMLTextAreaElement>(".ms-title")?.value === "A fresh post",
    )
    await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Saved")
    assert.equal(
      Object.values((await workspace(site.id))!.docs).filter((d) => d.title === "A fresh post")
        .length,
      1,
    )
    assert.deepEqual(failures, [])
  } finally {
    await browser.close()
    const where = { siteId: site.id }
    await db.studioWorkspace.deleteMany({ where })
    await db.studioVersion.deleteMany({ where })
    await db.site.delete({ where: { id: site.id } })
    await db.user.delete({ where: { id: user.id } })
    await db.$disconnect()
  }
})

import { change } from "../src/builder/repository"
import { pathOf, node, groupWidget } from "../src/builder/model"
import { variants, quote } from "../src/builder/cart"
import { priceKey, reserve, confirmPayment, manage } from "../src/builder/commerce"

test(
  "mobile starters, inquiry, collection routes, cart and protected assets",
  { timeout: 240000 },
  async () => {
    const base = new URL(process.env.NEXTAUTH_URL!)
    if (
      base.hostname !== "localhost" ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
    )
      throw Error("Use an isolated local application and meincheck replica set")
    const browser = await puppeteer.launch({ headless: true })
    const p = await browser.newPage()
    await p.setViewport({ width: 390, height: 850, isMobile: true, hasTouch: true })
    p.setDefaultTimeout(45000)
    const failures: string[] = []
    p.on("pageerror", (err) => failures.push(String(err)))
    try {
      for (const name of ["Business", "Landing", "Portfolio", "Directory", "Store", "Blank"]) {
        const subdomain = "qa" + nanoid(8).toLowerCase().replace(/[_-]/g, "a")
        const url = base.origin.replace("localhost", subdomain + ".localhost")
        const user = await db.user.create({
          data: { email: subdomain + "@example.invalid", name: "Test" },
        })
        const site = await db.site.create({
          data: { title: "Island study", url, subdomain, userId: user.id },
        })
        const siteId = site.id,
          where = { siteId }
        const run = (input: unknown) => change(siteId, user.id, input)
        try {
          await run({ op: "start", starter: name })
          let state = (await workspace(siteId))!
          if (name === "Directory") {
            const home = state.docs.home
            const card = home.nodes.find((n) => n.type === "Collection")!.children[0]
            const popup = node("Popup", { text: "View" }, {}, [
              node("Text", {}, {}, [], "Place", { text: "title" }),
              node("Text", { text: "First edition" }),
            ])
            card.children.push(popup)
            const design = groupWidget(home, [popup.id], "Destination")
            card.children.at(-1)!.p[popup.id] = "Details"
            await run({
              op: "save",
              changes: [home, design],
              generation: state.generation,
              deleted: [],
            })
            state = (await workspace(siteId))!
          }
          if (name === "Store") {
            const [physical, digital] = Object.values(state.docs).filter(
              (d) => d.kind === "product",
            )
            await db.studioStock.create({
              data: { siteId, sku: physical.id + ":" + variants(physical)[0], available: 2 },
            })
            const privateFile = await db.studioAsset.create({
              data: {
                siteId,
                name: "sample.txt",
                mime: "text/plain",
                private: true,
                data: new TextEncoder().encode("private test file"),
              },
            })
            digital.data.digital = "yes"
            digital.data.file = privateFile.id
            await run({ op: "save", changes: [digital], generation: 0, deleted: [] })
            state = (await workspace(siteId))!
            assert.equal(
              (await fetch(base.origin + "/api/studio/" + siteId + "/images/" + privateFile.id))
                .status,
              404,
            )
          }
          await run({ op: "publish", ids: Object.keys(state.docs), generation: state.generation })
          await p.goto(url)
          await p.waitForSelector(".md-site")
          assert.equal(
            await p.$eval(".md-site", (el) => el.scrollWidth <= el.clientWidth),
            true,
            name + " mobile width",
          )
          if (name === "Directory") {
            const live = (await workspace(siteId))!
            const design = Object.values(live.docs).find(
              (d) => d.kind === "widget" && d.title === "Destination",
            )!
            const checkCards = async (edition: string) => {
              await p.waitForSelector(".md-results .md-Popup .md-button")
              for (const i of [1, 2]) {
                const card = ".md-results > div:nth-child(" + i + ")"
                const trigger = card + " .md-Popup .md-button"
                const name = await p.$eval(card + " h3", (el) => el.textContent!)
                assert.equal(await p.$eval(trigger, (el) => el.textContent), "Details")
                await p.tap(trigger)
                await p.waitForSelector(card + " dialog[open]")
                const dialogs = await p.$$eval("dialog[open]", (els) =>
                  els.map((el) => el.textContent!),
                )
                assert.equal(dialogs.length, 1)
                assert.ok(dialogs[0].includes(name))
                assert.ok(dialogs[0].includes(edition))
                await p.keyboard.press("Escape")
                await p.waitForSelector("dialog[open]", { hidden: true })
              }
            }
            await checkCards("First edition")
            design.nodes[0].p.text = "Updated label"
            design.nodes[0].children[1].p.text = "Second edition"
            live.docs.home.title = "Unreleased title"
            await run({
              op: "save",
              generation: live.generation,
              changes: [design, live.docs.home],
              deleted: [],
            })
            await run({ op: "publish", generation: live.generation + 1, ids: [design.id] })
            await p.reload()
            assert.ok(!(await p.title()).includes("Unreleased title"))
            await checkCards("Second edition")
            await run({ op: "rollback", generation: live.generation + 2, version: live.release })
            await p.reload()
            await checkCards("First edition")
          }
          if (name === "Landing") {
            await p.type("input[name=name]", "Test visitor")
            await p.type("input[name=email]", "test@example.invalid")
            await p.type("textarea[name=message]", "Request for information")
            await p.click("form .md-button")
            await p.waitForFunction(() =>
              document.querySelector("output")?.textContent?.includes("received"),
            )
            assert.equal(await db.studioEvent.count({ where: { siteId, kind: "message" } }), 1)
          }
          for (const item of Object.values(state.docs).filter(
            (d) => d.kind === "item" || d.kind === "product",
          )) {
            await p.goto(url + pathOf(item, state.docs))
            assert.equal(await p.$eval("h1", (e) => e.textContent), item.title)
            if (item.kind === "product") {
              await p.waitForSelector(".md-Buy button:not(:disabled)")
              await p.click(".md-Buy button")
              await p.waitForFunction(
                () => document.querySelector(".md-Buy a")?.textContent !== "Cart (0) →",
              )
            }
          }
          if (name === "Store") {
            await p.goto(url + "/cart")
            await p.waitForSelector('input[name="name"]')
            assert.equal((await p.$$('input[aria-label="Quantity"]')).length, 2)
            assert.match(await p.$eval(".md-Cart", (el) => el.textContent || ""), /Shipping €5\.00/)
            assert.match(
              await p.$eval(".md-Cart", (el) => el.textContent || ""),
              /Checkout unavailable/,
            )
            const lines = Object.values(state.docs)
              .filter((d) => d.kind === "product")
              .map((d) => ({ product: d.id, variant: variants(d)[0], qty: 1 }))
            const summary = quote(state.docs, lines, "GR")
            const order = await reserve(siteId, state.docs, {
              cart: lines,
              buyer: {
                name: "QA",
                country: "GR",
                email: "qa@example.invalid",
                address: "Test street",
              },
              price: priceKey(summary),
            })
            const attempt = await db.studioPayment.create({
              data: {
                siteId,
                reference: "test",
                mode: "test",
                provider: "Stripe",
                state: "pending",
                orderId: order.id,
              },
            })
            const file = summary.lines.find((l) => l.file)!.file
            const download = (token: string) =>
              fetch(base.origin + "/api/studio/" + siteId, {
                method: "POST",
                body: JSON.stringify({ op: "download", token, file }),
              })
            assert.equal((await download(order.token)).ok, false)
            await confirmPayment(siteId, attempt.id, "simulated")
            assert.equal((await download(nanoid(42))).ok, false)
            assert.equal(await (await download(order.token)).text(), "private test file")
            assert.equal(await db.studioEvent.count({ where: { siteId, kind: "download" } }), 1)
            const buyers = await manage(siteId, { view: "Customers", query: "QA@" })
            assert.equal(buyers.customers[0].email, "qa@example.invalid")
            assert.equal(buyers.customers[0].count, 1)
            assert.equal(
              (await manage(siteId, { query: "QA@", state: "paid" })).orders[0].id,
              order.id,
            )
            assert.equal((await manage(siteId, { query: "unrelated" })).orders.length, 0)
            await manage(siteId, { action: "refund", id: order.id })
            assert.equal((await download(order.token)).ok, false)
          }
          console.log(name + " mobile passed")
        } finally {
          await db.studioOrder.deleteMany({ where })
          await db.studioPayment.deleteMany({ where })
          await db.studioStock.deleteMany({ where })
          await db.studioEvent.deleteMany({ where })
          await db.studioAsset.deleteMany({ where })
          await db.studioWorkspace.deleteMany({ where })
          await db.studioVersion.deleteMany({ where })
          await db.site.delete({ where: { id: siteId } })
          await db.user.delete({ where: { id: user.id } })
        }
      }
      assert.deepEqual(failures, [])
    } finally {
      await browser.close()
      await db.$disconnect()
    }
  },
)

test(
  "Studio starter, protected editing, floating tools and responsive canvas",
  { timeout: 80000 },
  async () => {
    const base = new URL(process.env.NEXTAUTH_URL!)
    if (base.hostname !== "localhost") throw Error("Use a local application")
    const browser = await puppeteer.launch({ headless: true })
    try {
      const p = await browser.newPage()
      const errors: string[] = []
      p.on("pageerror", (err) => errors.push(String(err)))
      p.setDefaultTimeout(9000)
      await p.setViewport({ width: 1366, height: 820 })
      await p.goto(base.origin + "/prototype/try/articles/milos")
      await openLayoutFields(p)
      await p.waitForSelector(".ms[data-ready=true] .wp-info input")
      const card = ".ms-protected .md-site",
        inline = card + " .md-Heading [contenteditable]"
      const position = await p.$eval(card, (el) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        return { x, y, width, height }
      })
      assert.ok(Math.abs(position.x - 208) < 2 && Math.abs(position.width - 670) < 2)
      assert.ok(Math.abs(position.y - 352) < 6, JSON.stringify(position))
      await p.focus(inline)
      await p.$eval(inline, (el) => window.getSelection()!.selectAllChildren(el))
      await p.keyboard.type("A walk to Klima")
      await p.waitForFunction(
        () =>
          document.querySelector<HTMLInputElement>(".wp-info input")!.value === "A walk to Klima",
      )
      await p.click(".wp-demo button:nth-of-type(2)")
      await p.waitForSelector(".ms-protected .ms-field input")
      assert.equal(
        await p.$eval(".ms-protected .ms-field input", (el) => (el as HTMLInputElement).value),
        "A walk to Klima",
      )
      await p.click(".wp-demo button:nth-of-type(1)")
      await p.focus(".wp-info input")
      await p.keyboard.type(" 2026")
      await p.waitForFunction(
        (sel) => document.querySelector(sel)?.textContent?.includes("2026"),
        {},
        inline,
      )
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Saved")
      await p.reload()
      await openLayoutFields(p)
      await p.waitForSelector(inline)
      assert.ok((await p.$eval(inline, (el) => el.textContent))?.includes("2026"))
      await p.hover(".ms-written")
      await p.hover('.ms-written button[aria-label="More options"]')
      await p.waitForSelector(".wp-more", { visible: true })
      const choose = async (name: string) => {
        const button = await p.waitForSelector("::-p-text(" + name + ")")
        await button!.click()
      }
      await choose("Copy styles")
      await p.hover('.ms-written[data-kind="Heading"]')
      await p.hover('.ms-written[data-kind="Heading"] button[aria-label="More options"]')
      await choose("Paste styles")
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Saved")
      const heading = await p.evaluate(
        () => JSON.parse(localStorage.getItem("prototype:try:1")!).docs.milos.nodes[2],
      )
      assert.equal(heading.styles.desktop.fontSize, "19px")
      assert.equal(heading.styles.desktop.padding, "24px 6% 12px")
      assert.equal(heading.p.text, "Λίγο πριν από τη δύση")
      await p.click(".wp-append button")
      await p.keyboard.type("https://example.org/a")
      assert.equal(await p.$(".wp-slash"), null)
      await p.keyboard.press("Enter")
      await p.keyboard.press("/")
      await p.waitForSelector(".wp-slash input")
      await p.keyboard.type("head")
      await p.keyboard.press("Enter")
      await p.waitForFunction(
        () => document.querySelectorAll(".ms-written[data-kind=Heading]").length === 2,
      )
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Saved")
      await p.setViewport({ width: 1024, height: 706 })
      await p.goto(base.origin + "/prototype/try/builder")
      await p.waitForSelector(".fr-current .md-picked")
      assert.equal(await p.$eval(".ms-left .ms-row.active", (el) => el.textContent), "Hero")
      await p.waitForFunction(
        () =>
          Math.abs(
            document.querySelector(".fr-current .ms-ruler")!.getBoundingClientRect().width - 460,
          ) < 4,
      )
      assert.equal(await p.$$eval(".fr-board", (els) => els.length), 3)
      await p.click('[title="Focus mode"]')
      await p.waitForFunction(() => document.querySelectorAll(".fr-board").length === 1)
      await p.click('[aria-label="Separate Padding"]')
      await p.waitForSelector('input[aria-label="Padding Top"]')
      await p.click(".fr-current .md-Stack .md-Text", { clickCount: 2 })
      await p.waitForSelector('[aria-label="Edit layer text"]')
      await p.keyboard.type("My studio")
      await p.keyboard.press("Enter")
      await p.waitForFunction(
        () => document.querySelector(".fr-current .md-Stack .md-Text")?.textContent === "My studio",
      )
      await p.click('[title="Insert blocks"]')
      await p.waitForSelector(".ms-grid button")
      await p.evaluate(() => {
        const source = Array.from(document.querySelectorAll(".ms-grid button")).find(
          (b) => b.textContent?.trim() === "Button",
        )!
        const target = document.querySelector(".fr-current .md-Section")!
        const rect = target.getBoundingClientRect()
        const dataTransfer = new DataTransfer()
        source.dispatchEvent(new DragEvent("dragstart", { dataTransfer, bubbles: true }))
        for (const event of ["dragover", "drop"])
          target.dispatchEvent(
            new DragEvent(event, {
              dataTransfer,
              bubbles: true,
              clientX: rect.x + rect.width / 2,
              clientY: rect.y + rect.height / 2,
              cancelable: true,
            }),
          )
      })
      await p.waitForSelector(".fr-current .md-Section .md-Button")
      assert.deepEqual(errors, [])
    } finally {
      await browser.close()
    }
  },
)

test(
  "sign up, provision Studio, edit through the dashboard and publish CMS fields",
  { timeout: 180000 },
  async () => {
    const base = new URL(process.env.NEXTAUTH_URL!)
    if (
      base.hostname !== "localhost" ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
    )
      throw Error("Use an isolated local application and meincheck replica set")
    const tag = "project" + nanoid(12).replace(/[_-]/g, "a").toLowerCase()
    const email = tag + "@example.invalid"
    const browser = await puppeteer.launch({ headless: true })
    const p = await browser.newPage()
    const errors: string[] = []
    p.on("pageerror", (err) => errors.push(String(err)))
    p.setDefaultTimeout(30000)
    try {
      await p.setViewport({ width: 1366, height: 820 })
      await p.goto(
        base.origin + "/prototype/register?callbackUrl=" + encodeURIComponent("/dashboard?new=1"),
        { waitUntil: "networkidle2" },
      )
      for (const [name, value] of Object.entries({
        name: "Design Team",
        username: tag,
        email,
        password: nanoid(),
      }))
        await p.type('input[name="' + name + '"]', value)
      await p.click(".pa-primary")
      await p.waitForSelector(".pt-create")
      await p.type(".pt-create input", tag)
      await p.click(".pt-create footer .pt-primary")
      await p.waitForSelector(".pt-options .picked")
      await p.type('[aria-label="Search templates"]', "Stride")
      await p.click('[aria-label="Live preview of Stride"]')
      await p.waitForSelector(".catalog-live .md-site")
      await p.locator(".catalog-bar .bd-choice").click()
      await p.locator('.bd-option[data-value="shop"]').click()
      await p.click(".catalog-live .md-results .md-Button a")
      await p.locator(".catalog-live .md-shop .bd-choice").click()
      await p.locator('.bd-option[data-value="EU 40"]').click()
      await p.locator(".catalog-live .md-shop .md-button").click()
      await p.waitForFunction(() =>
        document.querySelector(".catalog-live .md-shop a")?.textContent?.includes("(1)"),
      )
      await p.locator(".catalog-live .md-shop a").click()
      await p.waitForSelector(".catalog-live .md-cart-line")
      await p.click('[aria-label="Replay animations"]')
      await p.click('[aria-label="Phone preview"]')
      assert.match(
        await p.$eval(".catalog-live .md-cart-line", (e) => e.textContent || ""),
        /EU 40/,
      )
      await p.keyboard.press("Escape")
      await p.waitForSelector(".catalog-live", { hidden: true })
      assert.equal(await p.$eval(".catalog-current", (e) => e.textContent?.trim()), "Studio")
      await p.click(".pt-create footer .pt-primary")
      await p.waitForSelector(".pt-mini")
      await p.click(".pt-create footer .pt-primary")
      await p.waitForSelector(".ms[data-ready=true] .fr-current .md-picked")
      const site = await db.site.findUniqueOrThrow({ where: { subdomain: tag } })
      const siteUrl = base.origin + "/prototype/" + site.id
      assert.equal(p.url(), siteUrl + "/builder")
      assert.equal((await workspace(site.id))?.docs.site.title, tag)
      await p.goto(base.origin + "/dashboard", { waitUntil: "networkidle2" })
      await p.waitForSelector(".pt-list")
      await p.click(".pt-line .pt-action")
      await p.waitForSelector(".pt-content")
      await p.click('.pt-content [href$="/articles/milos"]')
      await openLayoutFields(p)
      await p.waitForSelector(".ms[data-ready=true] .wp-info input")
      assert.equal(p.url(), siteUrl + "/articles/milos")
      await p.click(".wp-demo button:nth-of-type(2)")
      await p.waitForSelector(".ms-protected .ms-field input")
      const guide = "Κλήμα από τη θάλασσα"
      await p.$eval(".wp-info input", (el) => (el as HTMLInputElement).select())
      await p.keyboard.sendCharacter(guide)
      await p.click(".wp-demo a")
      await p.waitForSelector(".ms[data-ready=true] .ps-table")
      assert.equal(p.url(), siteUrl + "/cms")
      await p.click(".ps-table tbody tr:first-child .ps-open")
      await openLayoutFields(p)
      await p.waitForSelector(".wp-info input")
      assert.equal(await p.$eval(".wp-info input", (el) => (el as HTMLInputElement).value), guide)
      await p.click('button[aria-label="Publish"]')
      await p.waitForSelector('.ms-dialog[aria-label="Publish"]')
      assert.equal(
        await p.$eval(
          ".ms-publish-list label:first-child input",
          (el) => (el as HTMLInputElement).checked,
        ),
        true,
      )
      assert.ok(await p.$(".ms-publish-list input:disabled:checked"))
      await p.click(".ms-dialog .ms-blue")
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Published")
      const api = base.origin + "/api/v1/" + site.id
      const article = await (await fetch(api + "/articles/milos")).json()
      assert.ok(article.html.includes(guide))
      const page = await (await fetch(api + "/pages/journal")).json()
      assert.equal(page.title, "Journal")
      const check = await browser.newPage()
      await check.goto(site.url + "/article/milos", { waitUntil: "networkidle2" })
      assert.ok(await check.$eval(".md-site", (el, v) => el.textContent?.includes(v), guide))
      await check.close()
      await p.bringToFront()
      await p.goto(siteUrl + "/cms?panel=Articles")
      await p.waitForSelector(".ps-toolbar .ms-blue")
      await p.click(".ps-toolbar .ms-blue")
      await p.waitForSelector('dialog[open][aria-label="New article"] #ps-slug')
      await p.type(".ps-create input", "Early boats")
      assert.equal(await p.$eval("#ps-slug", (el) => (el as HTMLInputElement).value), "early-boats")
      await p.type("#ps-slug", "-in-milos")
      await p.click(".ps-create .ms-blue")
      await openLayoutFields(p)
      await p.waitForSelector(".ms-written .ms-prose")
      await p.click(".ms-written .ms-prose")
      await p.keyboard.type("Island notes")
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Saved")
      const created = await workspace(site.id)
      const draft = Object.values(created!.docs).find((d) => d.slug === "early-boats-in-milos")
      assert.equal(draft?.data.template, "articleTemplate")
      assert.ok(!created!.live[draft!.id])
      await p.goto(siteUrl + "/cms?panel=Pages")
      await p.waitForSelector(".ms[data-ready=true] .ps-toolbar .ms-blue")
      await p.click(".ps-toolbar .ms-blue")
      await p.waitForSelector(".ps .ms-dialog input")
      await p.type(".ps .ms-dialog input", "Private page")
      await p.click(".ps .ms-dialog .ms-blue")
      await p.waitForFunction(
        () => document.querySelector(".ps header .ps-status")?.textContent === "Saved",
      )
      assert.ok(
        Object.values((await workspace(site.id))!.docs).some(
          (d) => d.kind === "page" && d.slug === "private-page",
        ),
      )
      assert.equal((await fetch(api + "/pages/private-page")).status, 404)
      await p.click(".ps-close")
      await p.type(".ps-search input", "Private")
      await p.waitForFunction(() => location.search.includes("q=Private"))
      await p.click(".ps-table tbody tr:first-child .ps-open")
      await p.waitForSelector(".fr-menu")
      await p.goBack()
      await p.waitForSelector(".ps-search input")
      assert.equal(
        await p.$eval(".ps-search input", (el) => (el as HTMLInputElement).value),
        "Private",
      )
      assert.ok(p.url().includes("panel=Pages"))
      await p.goForward()
      await p.waitForSelector(".editor-exit")
      await p.click(".editor-exit")
      await p.waitForSelector(".ps-table")
      assert.ok(p.url().includes("q=Private"))
      const firstAction = ".ps-table tbody tr:first-child .act-trigger"
      await p.click(firstAction)
      await p.waitForSelector(".act-menu:popover-open")
      await p.click(".act-menu:popover-open button:nth-child(2)")
      await p.waitForSelector(".ps-document-actions")
      await p.waitForFunction(() => document.querySelector(".ps-status")?.textContent === "Saved")
      assert.ok(
        Object.values((await workspace(site.id))!.docs).some((d) => d.slug === "private-page-copy"),
      )
      await p.click(".ps-document-actions .ins-delete")
      await p.waitForSelector(".act-confirm[open]")
      await p.keyboard.press("Escape")
      await p.waitForSelector(".act-confirm", { hidden: true })
      await p.click(".ps-document-actions .ins-delete")
      await p.waitForSelector(".act-confirm[open] .act-danger")
      await p.click(".act-confirm .act-danger")
      await p.waitForSelector(".ps-removed")
      await p.waitForFunction(() => document.querySelector(".ps-status")?.textContent === "Saved")
      assert.ok(
        !Object.values((await workspace(site.id))!.docs).some(
          (d) => d.slug === "private-page-copy",
        ),
      )
      await p.click('.ws-body .ws-nav a[href$="/store"]')
      await p.waitForSelector(".ps-merchant .ps-sales")
      await p.click(".ps-toolbar .ms-blue")
      await p.waitForSelector(".ps .ms-dialog input")
      await p.type(".ps .ms-dialog input", "Canvas print")
      await p.type('.ps .ms-dialog input[type="number"]', "18.95")
      await p.click(".ps .ms-dialog .ms-blue")
      await p.waitForSelector(".ps-product")
      await p.waitForFunction(() => document.querySelector(".ps-status")?.textContent === "Saved")
      const catalog = (await workspace(site.id))!.docs
      const product = Object.values(catalog).find((d) => d.kind === "product")!
      assert.equal(product.data.price, "1895")
      assert.ok(Object.values(catalog).some((d) => d.slug === "shop"))
      assert.ok(Object.values(catalog).some((d) => d.slug === "cart"))
      await p.click(".ps-product .act-trigger")
      await p.waitForSelector(".ps-product .act-menu:popover-open .destructive")
      await p.keyboard.press("Escape")
      await p.click(".ps-product .ps-open")
      await p.waitForSelector(".studio-preview")
      await p.click(".studio-preview")
      await p.waitForSelector(".ms-preview .md-Buy button")
      await p.click(".ms-preview .md-Buy button")
      await p.waitForFunction(() =>
        document.querySelector(".md-Buy a")?.textContent?.includes("(1)"),
      )
      await p.click(".md-Buy a")
      await p.waitForSelector(".md-checkout")
      assert.ok(await p.$(".md-checkout .md-button:disabled"))
      assert.equal(await db.studioOrder.count({ where: { siteId: site.id } }), 0)
      assert.equal((await fetch(api + "/pages/shop")).status, 404)
      assert.deepEqual(errors, [])
    } finally {
      await browser.close()
      const user = await db.user.findUnique({ where: { email } })
      if (user) {
        for (const site of await db.site.findMany({ where: { userId: user.id } })) {
          const where = { siteId: site.id }
          await db.studioWorkspace.deleteMany({ where })
          await db.studioVersion.deleteMany({ where })
          await db.notification.deleteMany({ where })
          await db.site.delete({ where: { id: site.id } })
          if (site.featuresId) await db.features.deleteMany({ where: { id: site.featuresId } })
        }
        await db.user.delete({ where: { id: user.id } })
      }
      await db.$disconnect()
    }
  },
)

test(
  "owner invites an editor, reviews the blog release and withdraws a post",
  { timeout: 180000 },
  async () => {
    const base = new URL(process.env.NEXTAUTH_URL!)
    if (
      base.hostname !== "localhost" ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
    )
      throw Error("Use isolated local meincheck")
    const subdomain = "blog" + nanoid(8).toLowerCase().replace(/[_-]/g, "x")
    const password = nanoid()
    const hashedPassword = await bcrypt.hash(password, 10)
    const create = (name: string) =>
      db.user.create({
        data: { email: name + "-" + subdomain + "@example.invalid", name, hashedPassword },
      })
    const owner = await create("Publisher"),
      editor = await create("Editor")
    const site = await db.site.create({
      data: {
        title: "Island dispatches",
        subdomain,
        userId: owner.id,
        url: base.origin.replace("localhost", subdomain + ".localhost"),
      },
    })
    const browser = await puppeteer.launch({ headless: true })
    const p = await browser.newPage()
    const ctx = await browser.createBrowserContext()
    const recipient = await ctx.newPage()
    const url = base.origin + "/prototype/" + site.id
    const shot = async (name: string) => {
      if (process.env.STUDIO_SHOTS) {
        await new Promise((r) => setTimeout(r, 300))
        await p.screenshot({ path: (process.env.STUDIO_SHOTS + name + ".png") as `${string}.png` })
      }
    }
    const login = async (page: typeof p, email: string) => {
      await page.goto(base.origin + "/api/auth/csrf")
      await page.evaluate(
        async (email, password) => {
          const csrfToken = (await (await fetch("/api/auth/csrf")).json()).csrfToken
          await fetch("/api/auth/callback/credentials", {
            method: "POST",
            body: new URLSearchParams({ email, password, csrfToken, json: "true" }),
          })
        },
        email,
        password,
      )
    }
    const wait = async (selector: string) => p.waitForSelector(selector, { visible: true })
    const click = async (selector: string) => {
      await wait(selector)
      await p.click(selector)
    }
    try {
      await change(site.id, owner.id, { op: "start", starter: "Studio" })
      await p.setViewport({ width: 1366, height: 820 })
      await login(p, owner.email!)
      await p.goto(url + "/builder")
      await click(".fr-invite")
      await wait("#team-invite")
      await shot("team")
      await p.type("#team-invite", editor.email!)
      await click(".team-access form button")
      await wait('.team-access [aria-label="Revoke"]')
      await login(recipient, editor.email!)
      await recipient.goto(base.origin + "/dashboard")
      await recipient.waitForSelector(".team-inbox .team-primary")
      await recipient.click(".team-inbox .team-primary")
      await recipient.waitForFunction((id) => location.pathname === "/dashboard/" + id, {}, site.id)
      await p.bringToFront()
      await click('button[title="Refresh team"]')
      await click(".team-access nav button:first-child")
      await wait('.team-access [aria-label="Remove"]')
      await shot("members")
      await p.keyboard.press("Escape")
      await p.waitForSelector(".sd", { hidden: true })
      await p.goto(url + "/articles/milos")
      await openLayoutFields(p)
      await click('button[title="Block inserter"]')
      await wait(".writer-catalog button")
      await shot("inserter")
      await click(".writer-side header button:nth-child(2)")
      await wait(".writer-mini")
      await click('button[title="List view"]')
      await wait(".writer-list")
      await click(".writer-side header button:nth-child(2)")
      await wait(".writer-headings")
      await click(".ms-right .ms-tabs button:first-child")
      await shot("outline")
      await p.type('.post-fields input[placeholder="Travel, Culture, Food"]', "Travel, Walking")
      await click('button[aria-label="Publish"]')
      await wait(".sd-review")
      await shot("release")
      await click(".sd-meta summary")
      await p.type(".sd-meta textarea", "A coastal walk")
      await click(".sd-meta .sd-check input")
      await click(".sd-meta summary")
      await click(".sd-review footer button:first-child")
      await wait(".pv-frame .md-site")
      await click('.pv-bar [title="Phone"]')
      await p.locator(".pv-route .bd-choice").click()
      await p.locator('.bd-option[data-value="journal"]').click()
      await wait(".pv-frame .md-post-search")
      await shot("preview")
      assert.equal(await p.$eval(".pv-frame .md-site", (el) => el.clientWidth), 390)
      await click(".pv-back")
      await click(".sd-review footer .ms-blue")
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Published")
      const publicPage = await browser.newPage()
      await publicPage.goto(site.url + "/journal", { waitUntil: "networkidle2" })
      await publicPage.waitForSelector(".md-post-search")
      await publicPage.select('.md-post-search select[aria-label="All tags"]', "Walking")
      await publicPage.type(".md-post-search input", "no-match-123")
      await publicPage.waitForFunction(() => !document.querySelector(".md-results a"))
      await publicPage.click(".md-post-search button")
      await publicPage.waitForSelector('.md-results a[href="/article/milos"]')
      await publicPage.goto(site.url + "/article/milos")
      assert.match(
        await publicPage.$eval('meta[name="robots"]', (el) => el.getAttribute("content") || ""),
        /noindex/,
      )
      assert.equal(
        await publicPage.$eval('meta[name="description"]', (el) => el.getAttribute("content")),
        "A coastal walk",
      )
      const articles = await fetch(
        base.origin +
          "/api/v1/" +
          site.id +
          "/articles?q=" +
          encodeURIComponent("καλοκαιρι") +
          "&tag=Walking",
      )
      const results = await articles.json()
      assert.equal(results.length, 1)
      assert.deepEqual(results[0].tags, ["Travel", "Walking"])
      await publicPage.close()
      await p.bringToFront()
      await click('button[aria-label="Publish"]')
      await click(".sd-review .sd-remove")
      await click(".sd-review .sd-remove")
      await p.waitForFunction(
        () => document.querySelector(".wp-save")?.textContent === "Unpublished",
      )
      const after = (await workspace(site.id))!
      assert.ok(after.docs.milos)
      assert.ok(!after.live.milos)
      await click(".ms-top .bucket-launch")
      await wait(".mb-empty")
      assert.match(await p.$eval(".mb-quota", (el) => el.textContent || ""), /250 MB/)
      await click(".media-bucket nav button:first-child")
      const upload = await p.waitForSelector('.media-bucket input[type="file"]')
      await upload!.uploadFile(
        "public/images/templates/blue.webp",
        "public/images/templates/cream.webp",
      )
      await wait(".mb-tiles button:nth-child(2)")
      await p.type(".mb-body aside textarea", "Coastal view")
      await click(".mb-body aside button.mb-primary")
      await p.waitForSelector(".mb-body aside button.mb-primary", { hidden: true })
      await shot("bucket")
      await click(".mb-layout footer input[type=checkbox]")
      await click(".mb-layout footer .mb-primary")
      await wait(".ms-written .wp-gallery img")
      assert.equal(await p.$$(".ms-written .wp-gallery img").then((a) => a.length), 2)
      await p.waitForFunction(() => document.querySelector(".wp-save")?.textContent === "Saved")
      await p.reload()
      await openLayoutFields(p)
      await wait(".wp-gallery img")
      await p.waitForFunction(() =>
        Array.from(document.querySelectorAll<HTMLImageElement>(".wp-gallery img")).every(
          (img) => img.naturalWidth > 0,
        ),
      )
      await click(".ms-top .bucket-launch")
      await click(".mb-tiles button:first-child")
      await click(".mb-body aside button.mb-delete")
      await click(".mb-body aside button.mb-delete")
      await p.waitForFunction(() =>
        document.querySelector(".mb-layout [role=alert]")?.textContent?.includes("Used by"),
      )
      await p.keyboard.press("Escape")
      const chord = async (key: "a" | "z") => {
        await p.keyboard.down("Control")
        await p.keyboard.press(key)
        await p.keyboard.up("Control")
      }
      await p.click(".ms-written .ms-prose.Text")
      await chord("a")
      await wait(".wp-selection")
      await p.keyboard.press("Backspace")
      await p.waitForFunction(() => document.querySelectorAll(".ms-written").length === 2)
      assert.ok(await p.$(".ms-protected"))
      await chord("z")
      await wait(".wp-gallery img")
      await p.evaluate(() => {
        const el = document.querySelector<HTMLElement>(".ms-writing")!
        el.scrollTop = el.scrollHeight
      })
      const box = await p.$eval(".ms-writing", (el) => {
        const r = el.getBoundingClientRect()
        return [r.left + 40, r.bottom - 45]
      })
      await p.mouse.click(box[0], box[1])
      await p.keyboard.type("After the last block")
      await p.keyboard.press("Enter")
      await p.keyboard.type("Second line")
      await p.waitForFunction(() => document.activeElement?.textContent?.includes("Second line"))
      await p.keyboard.press("Home")
      await p.keyboard.press("Backspace")
      await p.waitForFunction(() =>
        document
          .querySelector(".ms-writing")
          ?.textContent?.includes("After the last blockSecond line"),
      )
      await p.keyboard.press("End")
      await p.keyboard.press("Enter")
      await p.keyboard.press("Backspace")
      await p.waitForFunction(() =>
        document.activeElement?.textContent?.includes("After the last blockSecond line"),
      )
      await p.keyboard.press("End")
      await p.keyboard.press("Enter")
      await p.waitForFunction(
        () => document.activeElement?.matches(".ms-prose") && !document.activeElement?.textContent,
      )
      await p.evaluate(() => {
        const data = new DataTransfer()
        data.setData("text/plain", "Πρώτη παράγραφος\n\nΔεύτερη παράγραφος")
        document.activeElement!.dispatchEvent(
          new ClipboardEvent("paste", {
            clipboardData: data,
            bubbles: true,
            cancelable: true,
          }),
        )
      })
      await p.waitForFunction(() => {
        const paragraphs = [...document.querySelectorAll(".ms-written .ms-prose")]
        return (
          paragraphs.at(-2)?.textContent === "Πρώτη παράγραφος" &&
          paragraphs.at(-1)?.textContent === "Δεύτερη παράγραφος"
        )
      })
      // Greek input reports τ on the physical T key.
      await p.evaluate(() =>
        document.activeElement!.dispatchEvent(
          new KeyboardEvent("keydown", {
            code: "KeyT",
            key: "τ",
            ctrlKey: true,
            altKey: true,
            bubbles: true,
            cancelable: true,
          }),
        ),
      )
      await p.waitForFunction(() => {
        const paragraphs = [...document.querySelectorAll(".ms-written .ms-prose")]
        return paragraphs.at(-2) === document.activeElement && !document.activeElement?.textContent
      })
      await p.keyboard.press("Delete")
      await p.waitForFunction(() => document.activeElement?.textContent === "Δεύτερη παράγραφος")
      await click(".wp-append button:last-child")
      await wait(".wp-slash input")
      await p.keyboard.press("Escape")
    } finally {
      await browser.close()
      const where = { siteId: site.id }
      await db.studioAsset.deleteMany({ where })
      await db.notification.deleteMany({ where: { userId: editor.id } })
      await db.invitation.deleteMany({ where })
      await db.studioWorkspace.deleteMany({ where })
      await db.studioVersion.deleteMany({ where })
      await db.site.delete({ where: { id: site.id } })
      await db.user.deleteMany({ where: { id: { in: [owner.id, editor.id] } } })
      await db.$disconnect()
    }
  },
)

test(
  "dashboard filters, profile, security and website settings persist",
  { timeout: 180000 },
  async () => {
    const base = new URL(process.env.NEXTAUTH_URL!)
    if (
      base.hostname !== "localhost" ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
    )
      throw Error("Use isolated local meincheck")
    const subdomain = "blog" + nanoid(8).toLowerCase().replace(/[_-]/g, "x")
    const password = nanoid()
    const hashedPassword = await bcrypt.hash(password, 10)
    const create = (name: string) =>
      db.user.create({
        data: { email: name + "-" + subdomain + "@example.invalid", name, hashedPassword },
      })
    const owner = await create("Publisher"),
      editor = await create("Editor")
    const site = await db.site.create({
      data: {
        title: "Island dispatches",
        subdomain,
        userId: owner.id,
        url: base.origin.replace("localhost", subdomain + ".localhost"),
      },
    })
    const browser = await puppeteer.launch({ headless: true })
    const p = await browser.newPage()

    const settings = base.origin + "/dashboard/" + site.id + "/projects/settings"
    const shot = async (name: string) => {
      if (process.env.STUDIO_SHOTS) {
        await new Promise((r) => setTimeout(r, 300))
        await p.screenshot({ path: (process.env.STUDIO_SHOTS + name + ".png") as `${string}.png` })
      }
    }
    const login = async (page: typeof p, email: string) => {
      await page.goto(base.origin + "/api/auth/csrf")
      await page.evaluate(
        async (email, password) => {
          const csrfToken = (await (await fetch("/api/auth/csrf")).json()).csrfToken
          await fetch("/api/auth/callback/credentials", {
            method: "POST",
            body: new URLSearchParams({ email, password, csrfToken, json: "true" }),
          })
        },
        email,
        password,
      )
    }
    const wait = async (selector: string) => p.waitForSelector(selector, { visible: true })
    const click = async (selector: string) => {
      await wait(selector)
      await p.click(selector)
    }
    try {
      await change(site.id, owner.id, { op: "start", starter: "Studio" })
      await p.setViewport({ width: 1366, height: 820 })
      await login(p, owner.email!)

      p.setDefaultTimeout(13000)
      await p.goto(base.origin + "/dashboard")
      await click(".pt-filter .ws-choice")
      await shot("filter")
      await click('.ws-option[data-state="unchecked"]')
      await wait(".pt-list p button")
      await click(".pt-list p button")
      assert.equal(await p.$(".ws-body > .ws-nav"), null)
      await p.type(".pt-filter input", "nonexistent.domain.invalid")
      await p.click(".pt-list p button")
      await p.click(".ws-avatar")
      await p.waitForSelector(".ws-dropdown")
      assert.equal(await p.$(".ws-pop[open]"), null)
      await p.keyboard.press("Escape")
      await p.waitForSelector(".ws-dropdown", { hidden: true })
      const viewport = p.viewport()!
      await p.setViewport({ width: 390, height: 810 })
      await p.click(".ws-avatar")
      await p.waitForSelector(".ws-dialog-account[open]")
      await p.locator(".ws-dialog-account .ws-account a").click()
      await p.waitForSelector(".ws-profile")
      await p.click(".ws-brand")
      await p.waitForSelector(".pt-line .pt-action")
      await p.setViewport(viewport)
      await click(".ws-avatar")
      await click(".ws-dropdown a")
      await wait('.ws-profile [name="name"]')
      await shot("user")
      await p.type('[name="name"]', " Account")
      await click(".ws-profile .ws-save")
      await p.waitForFunction(() => Array.from(document.querySelectorAll("[data-sonner-toast] [data-title]")).some(el => el.textContent === "Profile saved"))
      assert.equal(
        (await db.user.findUniqueOrThrow({ where: { id: owner.id } })).name,
        "Publisher Account",
      )
      await click(".ws-profile nav button:nth-child(2)")
      const nextPassword = nanoid()
      await p.type('[name="currentPassword"]', password)
      await p.type('[name="newPassword"]', nextPassword)
      await p.type('[name="confirm"]', nextPassword)
      await click(".ws-profile .ws-save")
      await p.waitForFunction(() => Array.from(document.querySelectorAll("[data-sonner-toast] [data-title]")).some(el => el.textContent === "Password changed"))
      assert.ok(
        await bcrypt.compare(
          nextPassword,
          (await db.user.findUniqueOrThrow({ where: { id: owner.id } })).hashedPassword!,
        ),
      )
      await click(".ws-profile nav button:nth-child(3)")
      await click("#developer-mode")
      await wait("#developer-mode[aria-checked=true]:enabled")
      assert.equal(
        (await db.user.findUniqueOrThrow({ where: { id: owner.id } })).developerMode,
        true,
      )
      await p.goto(settings)
      await wait(".ws-settings form textarea")
      await shot("general")
      await p.type(".ws-settings form textarea", "Project description")
      await click(".ws-settings form .ws-save")
      await p.waitForFunction(() => Array.from(document.querySelectorAll("[data-sonner-toast] [data-title]")).some(el => el.textContent === "Website settings saved"))
      assert.equal(
        (await db.site.findUniqueOrThrow({ where: { id: site.id } })).description,
        "Project description",
      )
      await click('.ws-settings nav a[href$="/features"]')
      await wait('.ws-settings [role="switch"]')
      await shot("seo")
      await click('.ws-settings [role="switch"]')
      await click(".ws-settings .ws-save")
      await p.waitForFunction(() => Array.from(document.querySelectorAll("[data-sonner-toast] [data-title]")).some(el => el.textContent === "Search and media settings saved"))
      await p.reload()
      await wait('.ws-settings [role="switch"][aria-checked=false]')
      const draft = await workspace(site.id)
      assert.ok(draft)
      await change(site.id, owner.id, {
        op: "publish",
        generation: draft.generation,
        ids: Object.keys(draft.docs),
      })
      const live = await browser.newPage()
      await live.goto(site.url + "/article/milos")
      await live.waitForSelector('meta[name="robots"][content*="noindex"]')
      await live.waitForSelector("h1")
      await live.close()
      for (const path of ["team", "webhooks", "api", "domains"]) {
        await p.goto(settings + "/" + path, { waitUntil: "networkidle2" })
        await wait(".ws-settings > section")
        await shot("setting-" + path)
        if (path === "webhooks") {
          await p.type('.ws-settings input[type=url]', "https://example.invalid/revalidate")
          assert.ok(await p.$(".ws-settings .ws-save:disabled"))
          await p.type('.ws-settings input[type=password]', nanoid())
          await click(".ws-settings .ws-save")
          await p.waitForFunction(() => Array.from(document.querySelectorAll("[data-sonner-toast] [data-title]")).some(el => el.textContent === "Webhook settings saved"))
          await p.reload()
          await wait('.ws-settings button.text-red-700')
          await click('.ws-settings button.text-red-700')
          await wait('.ws-settings form [role=alert]')
          await click('.ws-settings button.text-red-700')
          await p.waitForFunction(() => Array.from(document.querySelectorAll("[data-sonner-toast] [data-title]")).some(el => el.textContent === "Webhook settings removed"))
          assert.equal(await p.$eval('.ws-settings input[type=url]', el => (el as HTMLInputElement).value), "")
        }
      }
      await p.setViewport({ width: 390, height: 812 })
      await p.goto(settings + "/features")
      await wait(".ws-settings progress")
      await shot("mobileSeo")
      assert.ok(await p.$eval(".ws-main", (el) => el.scrollWidth <= el.clientWidth))
    } finally {
      await browser.close()
      const where = { siteId: site.id }
      await db.studioAsset.deleteMany({ where })
      await db.notification.deleteMany({ where: { userId: editor.id } })
      await db.invitation.deleteMany({ where })
      await db.studioWorkspace.deleteMany({ where })
      await db.studioVersion.deleteMany({ where })
      await db.site.delete({ where: { id: site.id } })
      await db.user.deleteMany({ where: { id: { in: [owner.id, editor.id] } } })
      await db.$disconnect()
    }
  },
)
