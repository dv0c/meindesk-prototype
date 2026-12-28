const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")

// Run against a local Next.js server. No lead is sent to the inquiry endpoint.
test("Prototype navigation, pinned examples, motion preference and inquiry", async (t) => {
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const origin = process.env.PROTOTYPE_TEST_ORIGIN || "http://localhost:3000"
  await page.setViewport({ width: 1440, height: 900 })
  await page.goto(origin + "/prototype?lang=en", { waitUntil: "domcontentloaded" })
  await page.waitForSelector("#examples[data-pin]")
  await page.hover("nav button")
  await page.waitForSelector('#prototype-menu[data-open="true"]')
  await page.evaluate(() =>
    Promise.all(
      document
        .querySelector("#prototype-menu")
        .getAnimations()
        .map((a) => a.finished),
    ),
  )
  // Crossing another trigger en route to a menu link must not replace the panel.
  await page.hover("nav > button:nth-of-type(2)")
  await page.hover("#prototype-menu section a")
  await new Promise((resolve) => setTimeout(resolve, 240))
  assert.equal(await page.$eval("#prototype-menu h3", (el) => el.textContent), "Build")
  await page.hover("nav > button:nth-of-type(3)")
  await page.waitForFunction(() => document.querySelector("#prototype-menu h3").textContent === "Explore")
  assert.equal(await page.$$eval("nav section", (nodes) => nodes.length), 4)
  await page.keyboard.press("Escape")
  await page.waitForSelector('#prototype-menu[data-open="false"]')
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  const mark = await page.$("footer a[aria-label=Prototype]")
  const bounds = await mark.boundingBox()
  const moveOnMark = async (x, y) => {
    await page.mouse.move(Math.round(bounds.x + x), Math.round(bounds.y + y))
    return mark.evaluate((el) => (el.dataset.moving ? el.style.getPropertyValue("--frame") : ""))
  }
  assert.match(await moveOnMark(30, 30), /0.webp/)
  await new Promise((resolve) => setTimeout(resolve, 525))
  assert.match(await moveOnMark(30, 150), /0.webp/)
  assert.match(await moveOnMark(30, 160), /0.svg/)
  assert.match(await moveOnMark(30, 300), /0.svg/)
  assert.equal(await moveOnMark(bounds.width * 0.5, bounds.height * 0.32), "")
  assert.equal(await moveOnMark(bounds.width * 0.98, 5), "")
  assert.equal(await moveOnMark(bounds.width * 0.8, bounds.height * 0.85), "")
  assert.match(await moveOnMark(30, 50), /0.svg/)
  const disclosure = await page.$("#faq details")
  const toggle = async () => disclosure.evaluate((d) => d.querySelector("summary").click())
  const height = async () => disclosure.evaluate((d) => d.offsetHeight)
  const closed = await height()
  await toggle()
  await new Promise((resolve) => setTimeout(resolve, 100))
  const opening = await height()
  await new Promise((resolve) => setTimeout(resolve, 560))
  const opened = await height()
  assert.ok(opening > closed && opening < opened)
  await toggle()
  await new Promise((resolve) => setTimeout(resolve, 140))
  const closing = await height()
  assert.ok(closing > closed && closing < opened)
  await page.waitForFunction((d, h) => d.offsetHeight === h, {}, disclosure, closed)
  for (const width of [1440, 390]) {
    await page.setViewport({ width, height: 900 })
    await page.waitForFunction(() => {
      const area = document.querySelector("#examples")
      const panel = area.firstElementChild
      const row = panel.querySelector("div")
      return Math.abs(area.offsetHeight - panel.offsetHeight - (row.scrollWidth - row.clientWidth)) < 2
    })
    for (const fraction of [0, 0.5, 1, 0]) {
      await page.evaluate((f) => {
        const area = document.querySelector("#examples")
        window.scrollTo(
          0,
          area.offsetTop - 68 + (area.offsetHeight - area.firstElementChild.offsetHeight) * f,
        )
      }, fraction)
      await page.waitForFunction(
        (f) => {
          const row = document.querySelector("#examples > div > div")
          return (
            Math.abs(row.scrollLeft - (row.scrollWidth - row.clientWidth) * f) < 2 &&
            Math.abs(row.parentElement.getBoundingClientRect().top - 68) < 2
          )
        },
        {},
        fraction,
      )
    }
  }
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])
  await page.waitForSelector("#examples:not([data-pin])")
  await page.click("#examples button:last-child")
  await page.waitForFunction(() => document.querySelector("#examples > div > div").scrollLeft > 0)
  await page.evaluate(() => {
    const form = document.querySelector("#contact form")
    window.fetch = async () => new Response("{}")
    form.elements.namedItem("name").value = "Test"
    form.elements.namedItem("phone").value = "123456789"
    form.elements.namedItem("email").value = "test@example.org"
    form.querySelector("input[type=checkbox]").checked = true
    form.requestSubmit()
  })
  await page.waitForSelector("#contact [role=status]")
})

test("Pricing expands and collapses the plan panels and FAQs", async (t) => {
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const origin = process.env.PROTOTYPE_TEST_ORIGIN || "http://localhost:3000"
  await page.setViewport({ width: 390, height: 844 })
  await page.goto(origin + "/prototype/explore/pricing?lang=en", { waitUntil: "domcontentloaded" })
  await page.evaluate(() => document.fonts.ready)
  const disclosures = await page.$$("details")
  for (const [index, el] of disclosures.slice(0, 3).entries()) {
    if (index < 2) assert.equal(await el.$$eval("article", (cards) => cards.length), 3)
    const heights = await el.evaluate(async (details) => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
      const read = () => details.getBoundingClientRect().height
      const summary = details.querySelector("summary")
      summary.scrollIntoView({ block: "center" })
      await wait(100)
      const values = [read()]
      for (let i = 0; i < 2; i++) {
        summary.click()
        await wait(145)
        values.push(read())
        await wait(560)
        values.push(read())
      }
      return values
    })
    const [closed, opening, open, closing, final] = heights
    assert.ok(
      opening > closed && opening < open && closing > closed && closing < open,
      JSON.stringify(heights),
    )
    assert.ok(Math.abs(closed - final) < 1)
  }
  assert.ok(disclosures.length > 2)
})
