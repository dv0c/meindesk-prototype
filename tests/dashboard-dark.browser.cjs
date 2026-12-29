const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")
test("dashboard themes cover controls, portals and interaction states without recoloring website previews", async (t) => {
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const p = await browser.newPage()
  await p.setViewport({ width: 1512, height: 850 })
  await p.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
    { name: "prefers-color-scheme", value: "light" },
  ])
  await p.setRequestInterception(true)
  p.on("request", (r) =>
    r.respond({ contentType: "text/html", body: "<!doctype html><body><main></main></body>" }),
  )
  await p.goto("http://localhost:3000/dashboard")
  for (const name of [
    "workspace",
    "preferences",
    "dashboard",
    "overview",
    "project-studio",
    "marketplace",
    "workspace-select",
    "action-menu",
    "media-bucket",
    "dashboard-agent",
    "team-access",
    "form-designer",
    "website-setup",
    "template-store",
  ])
    await p.addStyleTag({ path: "src/builder/" + name + ".css" })
  const js = (
    await esbuild.build({
      stdin: {
        resolveDir: process.cwd(),
        loader: "tsx",
        contents: `
 import {createRoot} from "react-dom/client"
 import {usePreferences,PreferenceControls} from "./src/builder/Preferences"
 import {inspectDashboard} from "./src/builder/dashboardActions"
 window.checkTheme=()=>inspectDashboard(document).ui.controls.find(c=>c.name==="Dark")
 function App(){
 const {dark}=usePreferences(), mode=dark?"dark":"light"
 return <>
 <div className="ms ms-hub"><div className="ps"><div className="ws" data-mode={mode} data-compact="false">
 <header className="ws-head"><button className="ws-avatar">T</button></header>
 <div className="ws-body">
 <aside className="ws-nav"><div className="ws-rail"><a href="#home">Home</a></div><div className="ws-context"><a aria-current="page" href="#current">Current</a></div></aside>
 <div className="ws-main">
 <div className="pt">
 <div className="ov-buttons"><button className="ov-more">•••</button></div>
 <div className="ov-grid"><a href="#pages">Pages</a></div>
 <section className="pt-content"><details open className="ov-summary"><summary>Website content</summary>
 <div className="pt-card"><div><div className="pt-doc">Article<button className="pt-doc-settings">Edit</button></div></div></div></details></section>
 <div className="pt-list"><button className="act-trigger">More</button></div>
 </div>
 <div className="ws-account"><PreferenceControls/></div>
 <div className="ws-settings"><nav><a aria-current="page">Settings</a></nav><section><section className="bg-white">Domains</section><div className="ws-settings-card"><input placeholder="Title"/><button className="ws-save" disabled>Save</button></div></section></div>
 <section className="ps-main"><table className="ps-table"><tbody><tr className="selected"><td>Selected</td><td>Document</td></tr></tbody></table><input/><div className="ps-pagination">Page</div></section>
 <div className="market"><button aria-pressed="true">Installed</button></div>
 <div className="md-site"><input style={{background:"white",color:"black"}}/></div>
 </div></div></div></div></div>
 <div className="setup-existing" data-mode={mode} hidden style={{display:"none"}}><div className="setup"><div className="setup-stage"><header><button aria-pressed="true">Preview</button></header></div><div className="catalog"><div className="catalog-filters"><button>Filter</button></div></div></div></div>
 <div className="ov-more-menu" data-mode={mode}><a href="#preview">Preview</a></div>
 <div className="ws-options" data-mode={mode}><div className="ws-option" data-state="checked">Checked</div></div>
 <dialog open className="media-bucket" data-mode={mode} style={{pointerEvents:"none",opacity:0}}><div className="mb-folders"><button aria-pressed="true">Photos</button></div><div className="mb-context">Menu</div></dialog>
 </>
 }
 createRoot(document.querySelector("main")).render(<App/>)
 `,
      },
      bundle: true,
      jsx: "automatic",
      write: false,
    })
  ).outputFiles[0].text
  await p.addScriptTag({ content: js })
  await p.waitForSelector(".ws-theme")
  const style = (q, prop = "backgroundColor") => p.$eval(q, (e, k) => getComputedStyle(e)[k], prop)
  const settle = () =>
    p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a instanceof CSSTransition)
          .map((a) => a.finished.catch(() => {})),
      ),
    )
  const toggle = async (name) => {
    await p.$eval('[title="' + name + '"]', (b) => b.click())
    await p.waitForSelector('.ws[data-mode="' + name.toLowerCase() + '"]')
    await settle()
  }
  await p.waitForSelector('.ws[data-mode="light"]')
  const light = await style(".ov-summary summary")
  await toggle("Dark")
  assert.equal((await p.evaluate(() => window.checkTheme())).group, "Theme")
  const lum = (rgb) => {
    const [r, g, b] = rgb
      .match(/[\d.]+/g)
      .map(Number)
      .map((c) => (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  async function dark(q) {
    const bg = await style(q),
      fg = await style(q, "color")
    assert.ok(!bg.endsWith(", 0)") && lum(bg) < 0.22, q + " background " + bg)
    assert.ok((lum(fg) + 0.05) / (lum(bg) + 0.05) >= 4.5, q + " contrast " + fg + " on " + bg)
  }
  for (const q of [
    ".setup-stage",
    ".setup-stage button",
    ".catalog-filters button",
    ".ws-rail",
    ".ws-context a",
    ".ov-more",
    ".ov-summary summary",
    ".ov-grid a",
    ".act-trigger",
    ".ws-settings-card",
    ".ws-settings-card input",
    ".ws-settings .bg-white",
    ".ws-settings nav a",
    ".ps-table td:nth-child(2)",
    ".ps-main input",
    ".ps-pagination",
    ".ov-more-menu",
    ".ws-options",
    ".ws-option",
    ".media-bucket",
    ".mb-folders button",
    ".mb-context",
    ".market button",
  ])
    await dark(q)
  for (const q of [
    ".ov-more",
    ".ov-summary summary",
    ".ov-grid a",
    ".pt-doc-settings",
    ".act-trigger",
  ]) {
    const before = await style(q)
    await p.hover(q)
    await p.$eval(q, (el) => Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {}))))
    await dark(q)
    assert.notEqual(await style(q), before, q + " hover")
  }
  await p.$eval(".ov-more", (el) => (el.dataset.state = "open"))
  await dark(".ov-more")
  await p.keyboard.press("Tab")
  await p.focus(".ws-settings input")
  assert.notEqual(await style(".ws-settings input", "outlineStyle"), "none")
  assert.ok(Number(await style(".ws-save", "opacity")) < 1)
  assert.equal(await style(".md-site input"), "rgb(255, 255, 255)")
  await p.setViewport({ width: 390, height: 770 })
  await dark(".ov-summary summary")
  await dark(".ws-settings nav a")
  await toggle("Light")
  assert.equal(await style(".ov-summary summary"), light)
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }])
  await p.$eval("[title=System]", (el) => el.click())
  await p.waitForSelector('.ws[data-mode="dark"]')
  await settle()
  await dark(".ov-more-menu")
})
