const pup = require("puppeteer"),
  esbuild = require("esbuild"),
  assert = require("node:assert/strict")
;(async () => {
  const js = (
    await esbuild.build({
      stdin: {
        contents: `
 import React from "react"
 import {createRoot} from "react-dom/client"
 import {Sheet} from "./src/builder/view"
 import {doc,node} from "./src/builder/model"
 import {LayerOptions,IconPicker} from "./src/builder/SiteLayerControls"
 import StylePanel from "./src/builder/StylePanel"
 import {mobileNavigation} from "./src/builder/siteLayers"
 const pages=["home","shop","saved","user"].map(id=>doc("page",id,[node("Section",{},{height:"1800px"})],{},id,id==="home"?"":id))
 const bar=mobileNavigation(pages)
 pages[0].nodes.push(bar)
 const docs={site:doc("site","Test",[],{pageCut:"Speed"}),...Object.fromEntries(pages.map(d=>[d.id,d]))}
 const root=createRoot(document.querySelector("main"))
 function show(id,preview=true){
 root.render(<Sheet key={id} docs={docs} siteId="test" page={docs[id]} preview={preview} open={show}/>)
 }
 window.scope=()=>{bar.p.globalScope="selected";bar.p.globalPages="shop";show("saved")}
 window.publicPage=()=>show("shop",false)
 function Inspector(){
   const [n,set]=React.useState(node("Stack",{},{position:"fixed"}))
   const patch=delta=>set({...n,p:{...n.p,...delta.p},styles:{desktop:{...n.styles.desktop,...delta.styles?.desktop}}})
   const d={...docs.home,nodes:[n]}
   return <div className="ms"><LayerOptions {...{n,patch,docs,d}}/><StylePanel {...{n,patch}} device="desktop"/><IconPicker n={n} patch={patch}/><output>{JSON.stringify(n)}</output></div>
 }
 window.blank=()=>root.render(<Inspector/>)
 show("home")
 `,
        resolveDir: process.cwd(),
        loader: "tsx",
      },
      jsx: "automatic",
      write: false,
      loader: { ".css": "empty" },
      bundle: true,
    })
  ).outputFiles[0].text
  const browser = await pup.launch()
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(4000)
    p.on("pageerror", (e) => console.error(e.message.slice(0, 200)))
    await p.setViewport({ width: 390, height: 760 })
    await p.setContent(
      '<style>body{margin:0}.pv-frame{contain:paint;height:100vh}main{overflow:auto;height:100%}</style><div class="pv-frame"><main></main></div>',
    )
    for (const path of ["site.css", "interiors.css"])
      await p.addStyleTag({ path: "src/builder/" + path })
    await p.addScriptTag({ content: js })
    const bar = "[role=navigation]"
    await p.waitForSelector(bar)
    const rect = () =>
      p.$eval("[role=navigation]", (el) => {
        const r = el.getBoundingClientRect()
        return [r.left, r.width, r.bottom]
      })
    assert.deepEqual(await rect(), [0, 390, 760])
    assert.equal(await p.$$eval(".md-box-target", (a) => a.length), 4)
    assert.equal(await p.$$eval("svg", (a) => a.length), 4)
    await p.$eval("main", (el) => (el.scrollTop = 5000))
    assert.deepEqual(await rect(), [0, 390, 760])
    assert.ok(
      await p.evaluate(
        () =>
          document.querySelector(".md-Section").getBoundingClientRect().bottom <=
          document.querySelector("[role=navigation]").getBoundingClientRect().top + 1,
      ),
    )
    await p.click('a[href="/shop"]')
    await p.waitForSelector('a[href="/shop"][aria-current="page"]')
    assert.deepEqual(await rect(), [0, 390, 760])
    for (const width of [960, 1440]) {
      await p.setViewport({ width, height: 760 })
      assert.equal((await rect())[1], 0)
    }
    await p.setViewport({ width: 390, height: 760 })
    await p.evaluate(() => window.scope())
    await p.waitForSelector(bar, { hidden: true })
    await p.evaluate(() => window.publicPage())
    await p.waitForSelector(bar, { visible: true })
    assert.deepEqual(await rect(), [0, 390, 760])
    await p.evaluate(() => window.blank())
    await p.waitForSelector(".site-tools summary")
    await p.click(".site-tools summary")
    await p.click('[title="Show on desktop"]')
    await p.click('[title="Show on tablet"]')
    await p.click('button[aria-label="Show on"]')
    await p.waitForSelector('.bd-option[data-value="all"]')
    await p.click('.bd-option[data-value="all"]')
    await p.click('[aria-label="Bottom center"]')
    await p.click('.site-icons [title="Heart"]')
    const edited = await p.$eval("output", (el) => JSON.parse(el.textContent))
    assert.equal(edited.p.globalScope, "all")
    assert.equal(edited.p.hiddenDevices, "desktop tablet")
    assert.equal(edited.styles.desktop.bottom, "0")
    assert.equal(edited.styles.desktop.translate, "-50% 0")
    assert.equal(edited.p.icon, "Heart")
    console.log("Mobile navigation checks passed")
  } finally {
    await browser.close()
  }
})()
