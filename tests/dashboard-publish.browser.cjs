const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")
test("publish review handles long titles, selection and narrow screens", async (t) => {
  const js = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
 import {createRoot} from "react-dom/client"
 import {WorkspaceFrame} from "./src/builder/WorkspaceFrame"
 import {DashboardPublish} from "./src/builder/DashboardPublish"
 import {starter} from "./src/builder/starters"
 const docs=starter("Blank","Sophia Studio")
 const home=Object.values(docs).find(d=>d.kind==="page")
 home.title="Όταν ο ψυχικός πόνος αναζητά διέξοδο ".repeat(2)
 const draft=Object.fromEntries(Object.keys(docs).map(id=>[id,"new"]))
 const live={...draft,[home.id]:"old"}
 const site={id:'a'.repeat(24),title:"Σοφία Πλατανισιώτη Studio",owner:true,favicon:'/icon.svg'}
 createRoot(document.querySelector("#app")).render(<WorkspaceFrame site={site} account={{name:"Test",sites:[site,{...site,id:'b'.repeat(24),title:'Other site',favicon:'/broken.png'}]}} section="publish" documents={[1,2,3,4].map(n=>({id:String(n),title:"Page "+n,kind:"page"}))}><DashboardPublish siteId={site.id} initial={{docs,draft,live}} previous={{...docs,[home.id]:{...home,title:"Previous title"}}} website="https://sophia-preview.meindesk.gr"/></WorkspaceFrame>)`,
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
            {
              filter:
                /^(next\/navigation|next-auth\/react|\.\/DashboardAgent|\.\/DashboardPreview|\.\/useWorkspace)$/,
            },
            (args) => ({ path: args.path, namespace: "shell" }),
          )
          build.onLoad({ filter: /.*/, namespace: "shell" }, () => ({
            contents:
              "export const useRouter=()=>({}),signOut=()=>{},DashboardAgent=()=>null,request=(_url,p)=>{if(p.op==='draftCredits')return [{name:'Test editor',time:'2026-01-01'}]; throw Error('Unexpected mutation')}; export default ()=>'Review ready'",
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
          body: '<!doctype html><style>body{font:14px Arial;margin:0}button{font:inherit}*{transition:none!important;animation:none!important}*{box-sizing:border-box}button{background:none;border:0}</style><div id="app"></div>',
        }),
  )
  await p.goto("http://localhost:3000/dashboard")
  for (const name of [
    "dashboard",
    "dashboard-publish",
    "workspace",
    "workspace-search",
    "preferences",
    "promotions",
    "dashboard-agent",
  ])
    await p.addStyleTag({ path: "src/builder/" + name + ".css" })
  await p.setViewport({ width: 1450, height: 840 })
  await p.addScriptTag({ content: js.outputFiles[0].text })
  await p.waitForSelector(".pub-row", { timeout: 3000 })
  const disabled = () => p.$eval(".pub-review .pt-primary", (b) => b.disabled)
  assert.ok(await disabled())
  await p.click(".pub-diff summary")
  await p.waitForFunction(
    () => document.querySelector(".pub-field small")?.textContent.includes("Test editor"),
    { timeout: 2000 },
  )
  assert.equal(await p.$eval(".pub-field pre", (e) => e.textContent), "Previous title")
  await p.click(".pub-field button")
  await p.waitForSelector(".pub-diff dialog[open]", { timeout: 2000 })
  await p.click(".pub-diff footer button")
  assert.equal(await p.$(".pub-diff dialog[open]"), null)
  await p.click(".pub-row input")
  assert.ok(!(await disabled()))
  for (const width of [1450, 390, 320]) {
    await p.setViewport({ width, height: 900 })
    await p.evaluate(
      (w) => (document.querySelector(".ws").dataset.mode = w === 390 ? "dark" : "light"),
      width,
    )
    if (process.env.PUB_CAPTURE) await p.screenshot({ path: "/tmp/pub" + width + ".png" })
    assert.ok(
      await p.$$eval(".pub,.pub-row,.pub-review", (els) =>
        els.every((e) => e.scrollWidth <= e.clientWidth + 1),
      ),
    )
  }
  await p.click(".pub-list header button")
  assert.ok(await disabled())
  await p.click(".pub-list header button")
  await p.click(".pub-review .pt-action")
  await p.waitForFunction(() => document.body.textContent.includes("Review ready"), { timeout: 2000 })
})
