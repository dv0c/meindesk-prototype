const assert = require("node:assert/strict")
const esbuild = require("esbuild")
const puppeteer = require("puppeteer")
;(async () => {
  const js = (
    await esbuild.build({
      stdin: {
        loader: "tsx",
        resolveDir: process.cwd(),
        contents: `
 import {createRoot} from "react-dom/client"
 import Marketplace from "./src/builder/Marketplace"
 createRoot(document.querySelector("main")).render(<Marketplace/>)
 `,
      },
      bundle: true,
      jsx: "automatic",
      loader: { ".css": "empty" },
      write: false,
    })
  ).outputFiles[0].text
  const browser = await puppeteer.launch()
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(7000)
    p.on("pageerror", (err) => console.error(err.stack?.slice(0, 650)))
    await p.setContent("<main></main>")
    const id = "community:12345678-1234-4222-8444-123456789012"
    await p.evaluate(
      (listing) => {
        window.events = []
        window.fetch = async (url, options) => {
          if (url.startsWith("/api/studio/market-templates")) {
            if (options.method === "PATCH") {
              const action = JSON.parse(options.body)
              window.events.push(action.action)
              return new Response(null, { status: 204 })
            }
            return Response.json([
              { ...listing, views: 14, installs: 3, revision: 0, unpublished: false },
            ])
          }
          if (options.method === "POST") window.installed = JSON.parse(options.body).asset
          return Response.json(window.installed ? [window.installed] : [])
        }
      },
      { id, template: require("./market-fixture.json") },
    )
    await p.addScriptTag({ content: js })
    await p.waitForSelector('[aria-label="Preview Horizon Studio"]')
    await p.click('[aria-label="Preview Horizon Studio"]')
    await p.waitForFunction(() =>
      document.querySelector(".catalog-live")?.innerText.includes("Design in motion"),
    )
    await p.click(".catalog-use")
    await p.waitForSelector(".market-grid article a")
    assert.equal(await p.evaluate(() => window.installed), id)
    assert.ok(
      (await p.$eval(".market-grid article a", (a) => a.getAttribute("href"))).endsWith(
        encodeURIComponent(id),
      ),
    )
    await p.setViewport({ width: 360, height: 760 })
    for (const f of ["marketplace", "my-templates"])
      await p.addStyleTag({ path: "src/builder/" + f + ".css" })
    await p.click(".market > header button")
    await p.waitForSelector(".mt-row")
    assert.match(await p.$eval(".mt-stats", (el) => el.innerText), /14 views/)
    assert.equal(await p.evaluate(() => document.body.scrollWidth <= 360), true)
    await p.click(".mt-row .mt-actions button:nth-child(2)")
    await p.type(".mt-edit input", " Plus")
    await p.click(".mt-edit summary")
    await p.click(".mt-save .mt-primary")
    await p.waitForFunction(() =>
      document.querySelector(".mt-info")?.innerText.includes("Horizon Studio Plus"),
    )
    await p.click(".mt-row .mt-actions button:last-child")
    await p.click(".mt-confirm .mt-primary")
    await p.waitForSelector(".mt-info small[data-live=false]")
    await p.click(".mt-row .mt-actions button:last-child")
    await p.click(".mt-confirm .mt-primary")
    await p.waitForSelector(".mt-info small[data-live=true]")
    assert.deepEqual(await p.evaluate(() => window.events), [
      "view",
      "update",
      "unpublish",
      "republish",
    ])
    console.log("Passed owner editing, stats and publication controls")
    console.log("Passed Marketplace listing, live preview, install and create link")
  } finally {
    await browser.close()
  }
})()
