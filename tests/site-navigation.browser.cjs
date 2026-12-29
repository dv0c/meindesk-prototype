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
 const site={id:'a'.repeat(24),title:"Σοφία Πλατανισιώτη Studio",owner:true}
 createRoot(document.querySelector("#app")).render(<WorkspaceFrame site={site} account={{name:"Test",sites:[site,{...site,id:'b'.repeat(24)}]}} section="overview" documents={[1,2,3,4].map(n=>({id:String(n),title:"Page "+n,kind:"page"}))}><h1>Dashboard</h1></WorkspaceFrame>)`,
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
            { filter: /^(next\/navigation|next-auth\/react|\.\/DashboardAgent|\.\/WorkspaceSearch)$/ },
            (args) => ({ path: args.path, namespace: "shell" }),
          )
          build.onLoad({ filter: /.*/, namespace: "shell" }, () => ({
            contents:
              "export const useRouter=()=>({}),signOut=()=>{},DashboardAgent=()=>null,WorkspaceSearch=()=>null",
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
    r.respond({
      contentType: "text/html",
      body: '<!doctype html><style>*{box-sizing:border-box}button{background:none;border:0}</style><div id="app"></div>',
    }),
  )
  await p.goto("http://localhost:3000/dashboard")
  for (const name of ["workspace", "preferences", "promotions", "dashboard-agent"])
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
  await p.click(".ws-minimize")
  await p.waitForSelector(".ws[data-compact=true]")
  await p.mouse.move(800, 300)
  await p.waitForFunction(() => document.querySelector(".ws-nav").offsetWidth === 70)
  await p.hover(".ws-nav")
  await p.waitForFunction(() => document.querySelector(".ws-nav").offsetWidth === 260)
  await p.click(".ws-minimize")
  await p.waitForSelector(".ws[data-compact=false]")
  await p.setViewport({ width: 390, height: 660 })
  await p.click(".ws-mobile")
  await p.waitForSelector("dialog[open] .ws-context")
})
