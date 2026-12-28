const test = require("node:test")
const assert = require("node:assert/strict")
const esbuild = require("esbuild")
const puppeteer = require("puppeteer")
test("dashboard pilot navigates, waits for approval, observes result and cancels", async (t) => {
  const js = (
    await esbuild.build({
      stdin: {
        resolveDir: process.cwd(),
        loader: "tsx",
        contents: `
 import {createRoot} from "react-dom/client"
 import {DashboardAgent} from "./src/builder/DashboardAgent"
 createRoot(document.querySelector("main")).render(<DashboardAgent/>)
 `,
      },
      bundle: true,
      jsx: "automatic",
      write: false,
      loader: { ".css": "empty" },
      define: { "process.env.NODE_ENV": '"production"' },
      plugins: [
        {
          name: "router",
          setup(b) {
            b.onResolve({ filter: /^next\/navigation$/ }, () => ({ path: "nav", namespace: "mock" }))
            b.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
              contents: "export const useRouter=()=>({refresh(){}})",
            }))
          },
        },
      ],
    })
  ).outputFiles[0].text
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const p = await browser.newPage()
  p.setDefaultTimeout(9000)
  const snapshots = []
  let connection = {}
  await p.setRequestInterception(true)
  p.on("request", (r) => {
    const path = new URL(r.url()).pathname
    if (path === "/api/agent/connection") {
      if (r.method() === "POST") {
        const { provider, model, clear } = JSON.parse(r.postData())
        connection = clear ? {} : { provider, model }
      }
      return r.respond({ contentType: "application/json", body: JSON.stringify(connection) })
    }
    if (path === "/api/dashboard/agent") {
      assert.equal(JSON.parse(r.postData()).window, 4096)
      assert.equal(JSON.parse(r.postData()).key, undefined)
      const ui = JSON.parse(JSON.parse(r.postData()).context)
      snapshots.push(ui)
      const id = (name) => ui.controls.find((c) => c.name === name)?.id
      const step = [
        { op: "navigate", section: "Marketplace" },
        { op: "fill", id: id("Search"), value: "Orbit" },
        { op: "click", id: id("Install") },
        { op: "done", message: "## Marketplace\n**Installed**\n- Orbit" },
      ][snapshots.length - 1] || { op: "click", id: id("Install") }
      return r.respond({ contentType: "application/json", body: JSON.stringify(step) })
    }
    return r.respond({
      contentType: "text/html",
      body:
        path === "/dashboard/marketplace"
          ? '<main><h1>Marketplace</h1><input type="password" aria-label="Protected" value="sensitive"><input aria-label="Search" value="existing"><button onclick="this.nextElementSibling.textContent+=document.querySelectorAll(&quot;input&quot;)[1].value">Install</button><div role="status"></div></main>'
          : "<main></main>",
    })
  })
  await p.goto("http://localhost:3000/dashboard")
  for (const name of ["agent-motion", "agent-studio", "dashboard-agent"])
    await p.addStyleTag({ path: "src/builder/" + name + ".css" })
  await p.addScriptTag({ content: js })
  await p.waitForSelector(".agent-launch")
  await p.waitForSelector(".agent-launch .md-bot")
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])
  assert.equal(await p.$eval(".bot-float", (el) => getComputedStyle(el).animationName), "none")
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }])
  await p.click(".agent-launch")
  await p.setViewport({ width: 375, height: 720 })
  await p.click(".agent-welcome button")
  assert.equal(await p.$eval("textarea", (el) => el.value), "Find a template in Marketplace")
  await p.click('[title="New chat"]')
  await p.click(".agent-model")
  assert.ok(await p.$eval(".agent-config", (el) => el.scrollWidth <= el.clientWidth))
  await p.click(".agent-config .agent-model")
  await p.waitForSelector(".agent-model-list")
  await p.waitForFunction(() =>
    Array.from(document.querySelectorAll('[role="menuitemcheckbox"]')).some((el) => {
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x + 10, r.y + r.height / 2))
    }),
  )
  await (await p.$$('[role="menuitemcheckbox"]'))[4].click()
  await p.waitForSelector('.agent-config .agent-model[title="gemini-3.6-flash"]')
  await p.waitForSelector(".agent-model-list", { hidden: true })
  await p.focus("input[type=password]")
  await p.keyboard.press("Escape")
  await p.waitForSelector(".agent-config", { hidden: true })
  await p.setViewport({ width: 800, height: 600 })
  await p.click(".agent-model")
  await p.type("input[type=password]", "mock-local-key")
  await p.click(".agent-config .agent-primary")
  await p.waitForSelector(".agent-config", { hidden: true })
  await p.click(".agent-compose .agent-model")
  const choices = '[role="menuitemcheckbox"]'
  await p.waitForSelector(choices)
  assert.equal((await p.$$(choices)).length, 6)
  await (await p.$$(choices))[1].click()
  await p.waitForSelector('.agent-compose .agent-model[title="gpt-4.1"]:enabled')
  await p.click(".agent-compose .agent-model")
  await p.waitForSelector(choices)
  await (await p.$$(choices))[3].click()
  await p.waitForSelector(".agent-config")
  assert.equal(await p.$eval("input[type=password]", (el) => el.value), "")
  assert.equal(await p.$eval(".agent-config .agent-model", (el) => el.title), "gemini-3.5-flash-lite")
  await p.type("input[type=password]", "mock-local-key")
  await p.click(".agent-config .agent-primary")
  await p.waitForSelector(".agent-config", { hidden: true })
  await p.click('[title="Back"]')
  await p.click(".agent-launch")
  await p.waitForSelector('.agent-compose .agent-model[title="gemini-3.5-flash-lite"]:enabled')
  const url = ".agent-browser input"
  async function navigate(path) {
    await p.click(url, { clickCount: 3 })
    await p.keyboard.press("Backspace")
    await p.keyboard.type(path)
    await p.keyboard.press("Enter")
  }
  const at = (path) =>
    p.waitForFunction(
      (path) =>
        document.querySelector(".agent-dashboard-frame").contentDocument.URL ===
          location.origin + path &&
        document.querySelector(".agent-browser input").value === location.origin + path,
      {},
      path,
    )
  await at("/dashboard")
  await navigate("/dashboard/account?tab=Security")
  await at("/dashboard/account?tab=Security")
  await p.click('[title="Go back"]')
  await at("/dashboard")
  await p.click('[title="Go forward"]')
  await at("/dashboard/account?tab=Security")
  await navigate("https://example.org/dashboard")
  await p.waitForSelector(".agent-browser [role=alert]")
  await p.keyboard.press("Escape")
  await p.click('[title="Go back"]')
  await at("/dashboard")
  await p.type("textarea", "Open Marketplace")
  await p.click("[title=Send]")
  await at("/dashboard/marketplace")
  await p.waitForSelector(".agent-step")
  assert.equal(snapshots.length, 0)
  await p.click('[title="New chat"]')
  await p.click('[title="Go back"]')
  await at("/dashboard")
  await p.click(".agent-meter")
  await p.click(".agent-usage button:first-child")
  assert.equal(
    await p.$eval(".agent-usage button:first-child", (el) => el.getAttribute("aria-pressed")),
    "true",
  )
  await p.click(".agent-meter")
  async function send() {
    await p.type("textarea", "Install Orbit")
    await p.waitForSelector("[title=Send]:enabled")
    await p.click("[title=Send]")
  }
  await send()
  const review = (text) =>
    p.waitForFunction(
      (text) => document.querySelector(".agent-review")?.innerText.includes(text),
      {},
      text,
    )
  await review("Search")
  await p.waitForSelector(".agent-side .md-bot[data-mood=review]")
  const f = p.frames().find((f) => f.url().endsWith("/marketplace"))
  assert.equal(await f.$eval("input:last-of-type", (e) => e.value), "existing")
  await p.click(".agent-review .agent-primary")
  await review("Install")
  const status = () => f.$eval("[role=status]", (e) => e.textContent)
  assert.equal(await status(), "")
  await p.click(".agent-review .agent-primary")
  await p.waitForSelector(".agent-msg.assistant")
  await p.waitForSelector(".agent-side .md-bot[data-mood=done]")
  assert.equal(await status(), "Orbit")
  assert.ok(snapshots[3].headings.includes("Orbit"))
  assert.doesNotMatch(JSON.stringify(snapshots), /mock-local-key|Protected|sensitive|existing/)
  assert.equal(await p.$$eval(".agent-step", (els) => els.length), 3)
  await p.$eval(".agent-reply strong", (el) => window.getSelection().selectAllChildren(el))
  await p.waitForSelector(".agent-reply-button")
  await p.click(".agent-reply-button")
  await p.waitForSelector(".agent-suggestions")
  assert.equal(await p.$eval(".agent-quote span", (el) => el.textContent), "Installed")
  await p.keyboard.press("ArrowDown")
  await p.keyboard.press("Enter")
  assert.equal(await p.$eval("textarea", (el) => el.value), "Explain this in more detail")
  await p.click('[title="Remove quote"]')
  await p.click('[title="Expand chat"]')
  assert.equal(await p.$eval(".agent-stage", (el) => getComputedStyle(el).display), "none")
  await p.click('[title="Restore split view"]')
  await p.focus("textarea")
  await p.keyboard.press("Home")
  await p.keyboard.down("Shift")
  await p.keyboard.press("End")
  await p.keyboard.up("Shift")
  await send()
  await review("Install")
  await p.click("[title=Stop]")
  await p.waitForSelector(".agent-msg.manual")
  assert.equal(await status(), "Orbit")
  await send()
  await review("Install")
  await f.$eval("button", (button) => (button.textContent = "Changed after approval request"))
  await p.click(".agent-review .agent-primary")
  await p.waitForSelector(".agent-msg.failed")
  assert.equal(await status(), "Orbit")
  assert.match(await p.$eval(".agent-msg.failed", (el) => el.textContent), /control changed/)
})

test("embedded compact sidebar stays inside its column on hover and focus", async (t) => {
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const p = await browser.newPage()
  await p.setViewport({ width: 1060, height: 750 })
  await p.setContent(
    '<div class="ws" data-compact="true" data-agent-preview="true"><header></header><div class="ws-body"><nav class="ws-nav"><div class="ws-rail"><a href="#"><span>Home</span></a></div></nav><main class="ws-main"></main></div></div>',
  )
  for (const name of ["workspace", "preferences"])
    await p.addStyleTag({ path: "src/builder/" + name + ".css" })
  await p.hover(".ws-nav")
  await p.keyboard.press("Tab")
  await p.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.playState === "running" && a instanceof CSSTransition)
        .map((a) => a.finished.catch(() => {})),
    ),
  )
  assert.ok(
    await p.evaluate(
      () =>
        document.querySelector(".ws-nav").getBoundingClientRect().right <=
        document.querySelector(".ws-main").getBoundingClientRect().left,
    ),
  )
  assert.equal(await p.$eval(".ws-rail span", (el) => getComputedStyle(el).display), "none")
})
