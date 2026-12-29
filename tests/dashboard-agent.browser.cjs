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
 import {Home, Globe, Store, UserRound} from "lucide-react"
 import {createRoot} from "react-dom/client"
 import {DashboardAgent,DashboardAgentProvider} from "./src/builder/DashboardAgent"
 const root=createRoot(document.body)
 window.go=(url)=>{
   history.pushState({}, "", url)
   root.render(<DashboardAgentProvider accountId="test-user">
     <div key={location.href} className="ws" data-compact="false">
       <header className="ws-head"><DashboardAgent siteId="0123456789abcdef01234567"/></header>
       <div className="ws-body">
         <nav className="ws-nav"><div className="ws-rail"><div className="dash-agent-slot" data-agent-ignore />{[Home, Globe, Store, UserRound].map((Icon,i) => <a key={i} href="/dashboard"><Icon/><span>Dashboard</span></a>)}</div></nav>
         <main className="ws-main">
           {location.pathname==="/dashboard/marketplace" && <>
             <h1>Marketplace</h1>
             <input type="password" aria-label="Protected" defaultValue="sensitive"/>
             <input aria-label="Search" defaultValue="existing"/>
             <button onClick={e=>e.currentTarget.nextElementSibling.textContent+=document.querySelector('[aria-label=Search]').value}>Install</button>
             <div role="status"/>
           </>}
         </main>
       </div>
     </div>
   </DashboardAgentProvider>)
 }
 window.go(location.href)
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
              contents: "export const usePathname=()=>location.pathname,useSearchParams=()=>location.search,useRouter=()=>({push:window.go})",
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
        { op: "fill", id: id("Search"), value: "Orbit" },
        { op: "click", id: id("Install") },
        { op: "done", message: "## Marketplace\n**Installed**\n- Orbit" },
      ][snapshots.length - 1] || { op: "click", id: id("Install") }
      return r.respond({ contentType: "application/json", body: JSON.stringify(step) })
    }
    return r.respond({
      contentType: "text/html",
      body: "<!doctype html><body></body>",
    })
  })
  await p.goto("http://localhost:3000/dashboard")
  async function load() {
  for (const name of ["workspace", "preferences", "agent-motion", "agent-studio", "dashboard-agent"])
    await p.addStyleTag({ path: "src/builder/" + name + ".css" })
  await p.addScriptTag({ content: js })
  await p.waitForSelector(".agent-launch")
  await p.waitForSelector(".agent-launch .md-bot")
  }
  await load()
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])
  assert.equal(await p.$eval(".bot-float", (el) => getComputedStyle(el).animationName), "none")
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }])
  await p.waitForSelector(".dash-ask")
  await p.click('[title="Ask the agent"]')
  await p.waitForSelector('.dash-options[data-visible=true]')
  await p.type(".dash-ask input", "mark")
  await p.keyboard.press("ArrowDown")
  await p.keyboard.press("Enter")
  assert.equal(await p.$eval(".dash-ask input", el => el.value), "Open Marketplace")
  await p.$eval(".dash-ask input", el => el.select())
  await p.type(".dash-ask input", "Draft question")
  await p.evaluate(() => Promise.all(document.querySelector(".dash-ask").getAnimations().map(a => a.finished)))
  await p.click('[title="Open agent panel"]')
  await p.waitForSelector("textarea")
  assert.equal(await p.$eval("textarea", el => el.value), "Draft question")
  await p.waitForSelector(".dash-panel")
  await p.evaluate(() => Promise.all(document.querySelector(".agent-dock").getAnimations().map(a => a.finished)))
  await p.setViewport({ width: 1440, height: 900 })
  await p.waitForFunction(() => document.querySelector(".dash-panel").getBoundingClientRect().right === document.querySelector(".ws-body").getBoundingClientRect().right)
  assert.ok(await p.evaluate(() => {
    const dock = document.querySelector(".agent-dock").getBoundingClientRect()
    const shell = document.querySelector(".ws-body").getBoundingClientRect()
    return dock.right === shell.right && dock.top === shell.top && dock.width < shell.width / 2
  }))
  assert.equal(await p.$eval(".agent-welcome h2", el => getComputedStyle(el).color), "rgb(25, 25, 29)")
  await p.click('[title="Expand panel"]')
  await p.waitForSelector('.dash-panel[data-wide="true"]')
  await p.waitForFunction(() => Math.abs(document.querySelector(".dash-panel").getBoundingClientRect().left -
    document.querySelector(".ws-nav").getBoundingClientRect().right) < 1)
  await p.hover(".dash-nav-agent")
  await p.waitForFunction(() => document.querySelector(".ws-nav").getBoundingClientRect().width === 66)
  assert.ok(await p.$eval(".dash-nav-agent .md-bot", el => el.getBoundingClientRect().width > 20))
  assert.ok(await p.evaluate(() => {
    const rail = document.querySelector(".ws-nav").getBoundingClientRect()
    const history = document.querySelector(".dash-chats").getBoundingClientRect()
    const thread = document.querySelector(".agent-side").getBoundingClientRect()
    return Math.abs(rail.right-history.left)<1 && history.right===thread.left && history.width===258
  }))
  await p.click(".dash-new")
  await p.type("textarea", "open domain")
  await p.keyboard.press("Enter")
  await p.waitForFunction(() => location.pathname.endsWith("/settings/domains"))
  await p.waitForFunction(() => localStorage.getItem("meindesk:dashboard-chats:v1:test-user")?.includes("open domain"))
  await p.reload()
  await load()
  await p.click('[title="Ask Agent"]')
  await p.waitForSelector(".dash-chat-list button")
  await p.evaluate(() => Promise.all(document.querySelector(".dash-panel").getAnimations().map(a => a.finished.catch(()=>{}))))
  assert.equal(await p.$$eval(".ws-rail a svg",icons=>icons.filter(svg=>svg.getBoundingClientRect().width>0).length),4)
  await p.click(".dash-new")
  await p.type('[aria-label="Search chats"]', "domain")
  await p.click(".dash-chat-list button:first-child")
  assert.equal(await p.$eval(".agent-msg.user", el=>el.innerText), "open domain")
  assert.equal(snapshots.length, 0)
  await p.click('[title="Restore panel"]')
  await p.evaluate(() => Promise.all(document.querySelector(".dash-panel").getAnimations().map(a => a.finished.catch(()=>{}))))
  await p.evaluate(()=>document.querySelector(".ws").dataset.mode="dark")
  await p.waitForSelector('.dash-panel[data-mode=dark]')
  assert.equal(await p.$eval(".agent-side", el=>getComputedStyle(el).colorScheme),"dark")
  await p.setViewport({ width: 375, height: 720 })
  await p.waitForSelector(".dash-panel[data-compact]")
  assert.deepEqual(await p.$eval(".dash-panel",el=>{
    const r=el.getBoundingClientRect()
    return [r.x,r.y,r.width,r.height]
  }),[0,0,375,720])
  await p.click('[title="Chat history"]')
  await p.waitForSelector(".dash-chats",{visible:true})
  await p.click('[title="Close history"]')
  await p.evaluate(()=>document.querySelector(".ws").dataset.mode="light")
  await p.waitForSelector('.dash-panel[data-mode=light]')
  await p.click('[title="New chat"]')
  await p.type("textarea", "open domain")
  await p.keyboard.press("Enter")
  await p.waitForFunction(() => location.pathname.endsWith("/settings/domains"))
  assert.equal(snapshots.length, 0)
  assert.equal(await p.$(".agent-config"), null)
  await p.click('[title="New chat"]')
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
  await p.click('[title="Close dashboard agent"]')
  await p.waitForSelector(".dash-ask")
  await p.click(".agent-launch")
  await p.waitForSelector(".dash-panel")
  await p.evaluate(() => Promise.all(document.querySelector(".agent-dock").getAnimations().map(a => a.finished)))
  await p.waitForSelector('.agent-compose .agent-model[title="gemini-3.5-flash-lite"]:enabled')
  assert.equal(await p.$("iframe"), null)
  await p.click('[title="Close dashboard agent"]')
  await p.waitForSelector(".dash-ask")
  await p.click('[title="Ask the agent"]')
  await p.type(".dash-ask input", "Open Marketplace")
  await p.evaluate(() => Promise.all(document.querySelector(".dash-ask").getAnimations().map(a => a.finished)))
  await p.click(".dash-ask button[type=submit]")
  await p.waitForFunction(() => location.pathname === "/dashboard/marketplace")
  assert.equal(snapshots.length, 0)
  await p.waitForSelector(".agent-meter")
  await p.evaluate(() => Promise.all(document.querySelector(".agent-dock").getAnimations().map(a => a.finished)))
  await p.type("textarea", "unfinished draft")
  await p.evaluate(() => {
    window.previousMain = document.querySelector("main")
    window.originalInput = document.querySelector("textarea")
    window.go("/dashboard/marketplace?tab=mine")
  })
  await p.waitForFunction(() => document.querySelector("main") !== window.previousMain)
  assert.ok(await p.evaluate(() => window.originalInput === document.querySelector("textarea") &&
    window.originalInput.value === "unfinished draft" && document.querySelector(".agent-msg.user")?.innerText.includes("Open Marketplace")))
  await p.click('[title="New chat"]')
  await p.click(".agent-meter")
  assert.ok(await p.$eval(".agent-usage", el => el.offsetHeight < 120 && el.scrollWidth <= el.clientWidth))
  await p.click(".agent-usage summary")
  await p.waitForSelector(".agent-usage details[open]")
  await p.click(".agent-usage summary")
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
  const f = p.mainFrame()
  assert.equal(await f.$eval("input:last-of-type", (e) => e.value), "existing")
  await p.click(".agent-review .agent-primary")
  await review("Install")
  const status = () => f.$eval("main [role=status]", (e) => e.textContent)
  assert.equal(await status(), "")
  await p.click(".agent-review .agent-primary")
  await p.waitForSelector(".agent-msg.assistant")
  await p.waitForSelector(".agent-side .md-bot[data-mood=done]")
  assert.equal(await status(), "Orbit")
  assert.ok(snapshots[2].headings.includes("Orbit"))
  assert.doesNotMatch(JSON.stringify(snapshots), /mock-local-key|Protected|sensitive|existing/)
  assert.equal(await p.$$eval(".agent-step", (els) => els.length), 2)
  await p.$eval(".agent-reply strong", (el) => window.getSelection().selectAllChildren(el))
  await p.waitForSelector(".agent-reply-button")
  await p.click(".agent-reply-button")
  await p.waitForSelector(".agent-suggestions")
  assert.equal(await p.$eval(".agent-quote span", (el) => el.textContent), "Installed")
  await p.keyboard.press("ArrowDown")
  await p.keyboard.press("Enter")
  assert.equal(await p.$eval("textarea", (el) => el.value), "Explain this in more detail")
  await p.click('[title="Remove quote"]')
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
  await f.$eval("main button", (button) => (button.textContent = "Changed after approval request"))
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
