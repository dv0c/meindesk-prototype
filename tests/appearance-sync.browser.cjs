const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")

test("appearance updates reach another tab without overwriting its draft", async (t) => {
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  let data = { favicon: "", social: "", indexable: true, titleFormat: "{page}" }
  const writes = []
  const bundle = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
      import {createRoot} from "react-dom/client"
      import {useState,useEffect} from "react"
      import {appearanceChanges,persistAppearance,useAppearanceSync} from "./src/components/Settings/appearanceSync"
      function App(){
        const [saved,remember]=useState(window.initial)
        const [value,set]=useState(window.initial)
        useAppearanceSync("site",fresh=>{
          set(current=>({...fresh,...appearanceChanges(saved,current)}))
          remember(fresh)
        })
        useEffect(()=>{
          window.edit=patch=>set({...value,...patch})
          window.save=()=>persistAppearance("site",appearanceChanges(saved,value))
          window.draft=value
        })
        return null
      }
      createRoot(document.body).render(<App/>)
    `,
    },
    bundle: true,
    jsx: "automatic",
    write: false,
    plugins: [
      {
        name: "mock-actions",
        setup(b) {
          b.onResolve({ filter: /saveAppearance$/ }, () => ({ path: "actions", namespace: "mock" }))
          b.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
            contents: "export const saveAppearance=window.write,readAppearance=window.read",
          }))
        },
      },
    ],
  })
  async function tab() {
    const page = await browser.newPage()
    await page.setRequestInterception(true)
    page.on("request", (r) =>
      r.respond({ contentType: "text/html", body: "<!doctype html><body></body>" }),
    )
    await page.goto("http://localhost:3000/dashboard")
    await page.exposeFunction("read", () => data)
    await page.exposeFunction("write", (_, patch) => {
      writes.push(patch)
      return (data = { ...data, ...patch })
    })
    await page.evaluate((d) => (window.initial = d), data)
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    await page.waitForFunction(() => !!window.draft)
    return page
  }
  const a = await tab(),
    b = await tab()
  await a.evaluate(() => window.edit({ social: "hero" }))
  await a.waitForFunction(() => window.draft.social === "hero", { polling: 50 })
  await b.evaluate(() => window.edit({ favicon: "icon", indexable: false }))
  await b.waitForFunction(() => window.draft.favicon === "icon")
  await b.evaluate(() => window.save())
  await a.waitForFunction(() => window.draft.favicon === "icon", { polling: 50 })
  assert.deepEqual(await a.evaluate(() => window.draft), { ...data, social: "hero" })
  await a.evaluate(() => window.save())
  await b.waitForFunction(() => window.draft.social === "hero", { polling: 50 })
  assert.deepEqual(writes, [{ favicon: "icon", indexable: false }, { social: "hero" }])
})
