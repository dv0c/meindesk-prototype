const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")

test("website reports, access controls and opt-in speed tests", async (t) => {
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = [],
    requests = []
  let limited = false
  page.on("pageerror", (e) => errors.push(e.message))
  await page.setRequestInterception(true)
  page.on("request", (r) => {
    const url = new URL(r.url())
    if (r.isNavigationRequest())
      return r.respond({ contentType: "text/html", body: "<!doctype html><body><main></main></body>" })
    requests.push(url)
    const metric = {
      value: url.searchParams.get("preset") === "last30Days" ? 84 : 42,
      previous: 35,
      percent: 20,
      trend: "up",
    }
    const data =
      url.hostname === "www.googleapis.com"
        ? { lighthouseResult: { categories: { performance: { score: 0.94 } }, audits: {} } }
        : {
            cardMetrics: { totalViews: metric, uniqueVisitors: metric, sessions: metric },
            viewsOverTime: [
              { date: "Jan 1", views: 12, visitors: 5, sessions: 9 },
              { date: "Jan 2", views: 30, visitors: 14, sessions: 17 },
            ],
          }
    return r.respond({
      status: limited ? 429 : 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify(data),
    })
  })
  await page.goto("http://localhost:3000/dashboard")
  for (const name of ["workspace", "preferences", "dashboard", "overview", "site-services"])
    await page.addStyleTag({ path: "src/builder/" + name + ".css" })
  const js = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
 import {createRoot} from "react-dom/client"
 import {TrafficCard,TrafficSummary,useTraffic} from "./src/builder/TrafficCard"
 import {SiteServices} from "./src/builder/SiteServices"
 const site={id:"test",url:"https://example.org/?private=1",title:"Test",status:"Published",owner:false}
 function Traffic(){const traffic=useTraffic(site.id);return <><TrafficSummary siteId={site.id} traffic={traffic}/><TrafficCard siteId={site.id} traffic={traffic}/></>}
 const root=createRoot(document.querySelector("main"))
 window.show=(section)=>root.render(<div className="ws" data-mode="light"><div className="ws-main" style={{gridRow:"1/3"}}>
 {section==="traffic"?<div className="pt site-main"><Traffic/></div>:
 <SiteServices key={section} site={site} section={section} domains={[{host:"example.org",active:true,dns:true,verified:true}]} events={[]} usage={{plan:"Studio",used:5000000,limit:10000000}}/>}
 </div></div>)
 window.show("traffic")
 `,
    },
    bundle: true,
    loader: { ".css": "empty" },
    jsx: "automatic",
    write: false,
  })
  await page.addScriptTag({ content: js.outputFiles[0].text })
  await page.waitForSelector(".sv-totals button")
  await page.click(".sv-period button:last-child")
  await page.waitForFunction(() => document.querySelector(".sv-totals strong")?.textContent.includes("84"))
  assert.ok(requests.some((r) => r.searchParams.get("preset") === "last30Days"))
  await page.click(".sv-totals button:nth-child(2)")
  await page.waitForSelector(".sv-totals button:nth-child(2)[aria-pressed=true]")
  for (const section of ["traffic", "hosting", "security", "performance"]) {
    await page.evaluate((s) => window.show(s), section)
    await page.waitForSelector(
      {
        traffic: ".sv-traffic",
        security: ".sv-badge",
        performance: ".sv button.pt-primary",
        hosting: ".sv progress",
      }[section],
    )
    if (section === "security") assert.equal(await page.$('a[href*="panel=links"]'), null)
    for (const width of [1200, 390, 320]) {
      await page.setViewport({ width, height: 800 })
      assert.equal(
        await page.$eval(".ws-main", (e) => e.scrollWidth <= e.clientWidth + 1),
        true,
        section + " " + width,
      )
    }
  }
  assert.ok(!requests.some((r) => r.hostname === "www.googleapis.com"))
  await page.click(".sv button.pt-action:nth-child(2)")
  await page.click(".sv button.pt-primary")
  await page.waitForFunction(() => document.body.innerText.includes("94/100"))
  const call = requests.find((r) => r.hostname === "www.googleapis.com")
  assert.equal(call.searchParams.get("strategy"), "desktop")
  assert.equal(call.searchParams.get("url"), "https://example.org/")
  limited = true
  await page.click(".sv button.pt-primary")
  await page.waitForSelector('[role="alert"]')
  assert.equal(requests.filter((r) => r.hostname === "www.googleapis.com").length, 2)
  await page.evaluate(() => window.show("hosting"))
  await page.waitForSelector(".sv progress")
  await page.evaluate(() => window.show("performance"))
  await page.waitForFunction(() => document.body.innerText.includes("94/100"))
  assert.deepEqual(errors, [])
})
