const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")
test("site navigation scrolls independently and keeps the collapse control reachable", async (t) => {
  const js = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
 import {createRoot} from "react-dom/client"
 import {WorkspaceFrame} from "./src/builder/WorkspaceFrame"
 const site={id:'a'.repeat(24),title:"Σοφία Πλατανισιώτη Studio",owner:true,favicon:'/icon.svg'}
 createRoot(document.querySelector("#app")).render(<WorkspaceFrame site={site} account={{name:"Test",sites:[site,{...site,id:'b'.repeat(24),title:'Other site',favicon:'/broken.png'}]}} section="overview" documents={[1,2,3,4].map(n=>({id:String(n),title:"Page "+n,kind:"page"}))}><h1>Dashboard</h1></WorkspaceFrame>)`,
    },
    bundle: true,
    jsx: "automatic",
    write: false,
    loader: { ".css": "empty" },
    plugins: [
      {
        name: "shell",
        setup(build) {
          build.onResolve(
            { filter: /^(next\/navigation|next-auth\/react|\.\/DashboardAgent)$/ },
            (args) => ({ path: args.path, namespace: "shell" }),
          )
          build.onLoad({ filter: /.*/, namespace: "shell" }, () => ({
            contents: "export const useRouter=()=>({}),signOut=()=>{},DashboardAgent=()=>null",
          }))
        },
      },
    ],
  })
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const p = await browser.newPage()
  p.on("pageerror", (e) => console.error(e.message))
  await p.setRequestInterception(true)
  p.on("request", (r) =>
    r.url().endsWith("/icon.svg")
      ? r.respond({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="15"/></svg>',
        })
      : r.respond({
          contentType: "text/html",
          body: '<!doctype html><style>*{box-sizing:border-box}button{background:none;border:0}</style><div id="app"></div>',
        }),
  )
  await p.goto("http://localhost:3000/dashboard")
  for (const name of ["workspace", "workspace-search", "preferences", "promotions", "dashboard-agent"])
    await p.addStyleTag({ path: "src/builder/" + name + ".css" })
  await p.setViewport({ width: 1450, height: 840 })
  await p.addScriptTag({ content: js.outputFiles[0].text })
  await p.waitForSelector(".ws-site", { timeout: 3000 })
  await p.evaluate(() => {
    document.querySelector(".dash-agent-slot").innerHTML =
      '<div class="dash-nav-agent"><button>◉</button></div>'
  })
  for (const [width, height] of [
    [1450, 840],
    [1220, 680],
    [1024, 640],
    [950, 470],
  ]) {
    await p.setViewport({ width, height })
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a instanceof CSSTransition)
          .map((a) => a.finished.catch(() => {})),
      ),
    )
    const sizes = await p.evaluate(() => {
      const nav = document.querySelector(".ws-body > .ws-nav"),
        list = nav.querySelector(".ws-context")
      const toggle = nav.querySelector(".ws-minimize"),
        last = list.querySelector("a[href$='/projects/settings']")
      last.scrollIntoView({ block: "nearest" })
      return [
        toggle.getBoundingClientRect().bottom <= innerHeight,
        last.getBoundingClientRect().bottom <= list.getBoundingClientRect().bottom + 1,
        list.scrollWidth <= list.clientWidth + 1,
        nav.scrollTop === 0,
      ]
    })
    assert.deepEqual(sizes, [true, true, true, true], width + "x" + height)
  }
  await p.setViewport({ width: 1450, height: 840 })
  for (const trigger of [".ws-site", ".ws-search"]) {
    await p.click(trigger)
    await p.waitForFunction(() => document.querySelector("dialog[open] .finder-icon img")?.naturalWidth > 0)
    await p.waitForSelector('dialog[open] [href$="bbbbbbbbbbbbbbbbbbbbbbbb"] .finder-icon svg')
    await p.type("dialog[open] input", "Σοφία")
    await p.waitForFunction(
      () =>
        document.querySelectorAll("dialog[open] [role=option]").length === 1 &&
        document.querySelector("dialog[open] .finder-icon img")?.naturalWidth > 0,
      { timeout: 3000 },
    )
    await p.keyboard.press("Escape")
    await p.waitForSelector("dialog[open]", { hidden: true })
  }
  await p.click(".ws-minimize")
  await p.waitForSelector(".ws[data-compact=true]")
  await p.mouse.move(800, 300)
  await p.waitForFunction(() => document.querySelector(".ws-nav").offsetWidth === 70)
  await p.waitForFunction(
    () => {
      const button = document.querySelector(".ws-body .ws-site")
      const icon = button.querySelector("img")
      const a = button.getBoundingClientRect(),
        b = icon.getBoundingClientRect()
      return (
        icon.naturalWidth > 0 &&
        Math.abs(a.left + a.width / 2 - b.left - b.width / 2) < 1 &&
        !button.querySelector(".ws-site-chevron").getClientRects().length
      )
    },
    { timeout: 3000 },
  )
  await p.hover(".ws-nav")
  await p.waitForFunction(() => document.querySelector(".ws-nav").offsetWidth === 260)
  await p.click(".ws-minimize")
  await p.waitForSelector(".ws[data-compact=false]")
  await p.setViewport({ width: 390, height: 660 })
  await p.click(".ws-mobile")
  await p.waitForSelector("dialog[open] .ws-context")
})
