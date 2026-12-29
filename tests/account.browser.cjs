const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")
test("account settings and mobile workspace navigation", async (t) => {
  const p = await settingsFixture(t)
  await p.waitForSelector(".ac")
  await p.type(".ac [name=name]", " X")
  await p.click(".ac footer button[type=button]")
  assert.equal(await p.$eval(".ac [name=name]", (e) => e.value), "Alex Morgan")
  await p.focus(".ac [name=name]")
  await p.keyboard.press("End")
  await p.type(".ac [name=name]", " Test")
  await p.click(".ac .ws-save")
  await p.waitForFunction(
    () => document.querySelector(".ac-identity strong").textContent === "Alex Morgan Test",
  )
  await p.click(".ac nav button:nth-child(2)")
  await p.waitForSelector("[name=currentPassword]")
  for (const [name, text] of Object.entries({
    currentPassword: "test-old",
    newPassword: "test-new",
    confirm: "different",
  }))
    await p.type("[name=" + name + "]", text)
  await p.click(".ac .ws-save")
  await p.waitForSelector(".ac [role=alert]")
  await p.click(".ac nav button:first-child")
  await p.waitForSelector(".ac-themes")
  await p.click(".ac-themes button:nth-child(2)")
  await p.waitForSelector(".ws[data-mode=dark]")
  await p.click(".ac-langs button[lang=el]")
  await p.waitForSelector(".ws[lang=el]")
  for (const width of [390, 320]) {
    await p.setViewport({ width, height: width === 320 ? 660 : 830 })
    await p.click(".ws-mobile")
    await p.waitForSelector(".wm-person", { visible: true })
    assert.ok(await p.$eval(".ws-dialog-nav", (e) => e.scrollHeight <= e.clientHeight + 1))
    assert.ok(await p.$eval(".wm-person", (e) => e.getBoundingClientRect().bottom <= innerHeight))
    await p.keyboard.press("Escape")
    await p.waitForSelector(".wm-person", { hidden: true })
    for (const i of [2, 3, 4, 5, 1]) {
      await p.click(".ac nav button:nth-child(" + i + ")")
      await p.waitForSelector(".ac nav button:nth-child(" + i + ")[aria-pressed=true]")
      assert.ok(
        await p.$eval(".ac", (e) => e.scrollWidth <= e.clientWidth + 1),
        "overflow " + width + " tab " + i,
      )
      if (i === 5) {
        await p.type(".ac input[type=search]", "blue")
        await p.waitForFunction(() => document.querySelectorAll(".ac-access a").length === 1)
      }
    }
  }
})

async function settingsFixture(t) {
  const bundle = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
import {createRoot} from "react-dom/client"
import Account from "./src/app/dashboard/account/AccountSettings"
import {SettingsLayout} from "./src/components/Settings/SettingsLayout"
import {GeneralSettings} from "./src/components/Settings/GeneralSettings"
import {FeaturesSettings} from "./src/components/Settings/FeaturesSettings"
import {WorkspaceFrame} from "./src/builder/WorkspaceFrame"
const data={name:"Alex Morgan",username:"alex",email:"alex@example.com",sites:["Blue Studio","Fresh","Studio","Shop"].map((title,i)=>({title,owner:!!i,id:String(i)}))}
const root=createRoot(document.querySelector("#root"))
const site={id:"a".repeat(24),title:"Alex Morgan · Portfolio",description:"A creative studio",owner:true}
window.renderSettings=(seo,owner)=>{
const props={siteId:site.id,title:site.title,origin:"https://studio-portfolio-preview.meindesk.gr",owner}
root.render(<WorkspaceFrame section="settings" site={site} account={data}><SettingsLayout {...props} workspace>
{seo?<FeaturesSettings {...props} subdomain="studio" description={site.description} initial={{indexable:true,favicon:"",social:""}}/>:<div className="web-general"><GeneralSettings owner={owner} site={site}/><aside className="web-links ws-settings-card">Quick access</aside></div>}
</SettingsLayout></WorkspaceFrame>)}
root.render(<WorkspaceFrame section="profile" account={data}><Account {...data} joined="2025-01-01" password providers={[]} developer={false} progress={[]}/></WorkspaceFrame>)
`,
    },
    outdir: "out",
    write: false,
    bundle: true,
    jsx: "automatic",
    plugins: [
      {
        name: "fixture",
        setup(b) {
          b.onResolve(
            {
              filter:
                /^(next\/navigation|next-auth\/react|sonner|.*\/(DashboardAgent|Promotions|PrototypeLogo|tutorialActions|user-actions|MediaBucket|saveAppearance))$/,
            },
            (args) => ({ path: args.path, namespace: "stub" }),
          )
          b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
            resolveDir: process.cwd(),
            contents: `
 import {useSyncExternalStore} from 'react'
 export const usePathname=()=>location.pathname,BucketButton=()=>null,saveAppearance=async()=>null,readAppearance=async()=>({})
 export function useSearchParams(){return new URLSearchParams(useSyncExternalStore(cb=>{window.addEventListener("popstate",cb);return ()=>window.removeEventListener("popstate",cb)},()=>location.search))}
 export const useRouter=()=>({push:url=>history.pushState(null,"",url),refresh(){}}),useSession=()=>({update:async()=>{}}),toast={success(){},error(){}}
 export const DashboardAgent=()=>null,Promotions=()=>null,PrototypeLogo=()=>null,resetTutorials=async()=>{},signOut=()=>{},toggleDeveloperMode=async()=>{},changePassword=async()=>({}),completeProfile=async()=>({})
 `,
          }))
        },
      },
    ],
  })
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const p = await browser.newPage()
  p.setDefaultTimeout(4500)
  p.on("pageerror", (e) => console.error(e.message))
  await p.setRequestInterception(true)
  p.on("request", (r) =>
    r.respond({ contentType: "text/html", body: '<!doctype html><div id="root"></div>' }),
  )
  await p.goto("http://localhost:3000/dashboard/account")
  await p.evaluate(() => {
    const push = history.pushState.bind(history)
    history.pushState = (...args) => {
      push(...args)
      dispatchEvent(new Event("popstate"))
    }
  })
  await p.addStyleTag({
    content:
      "*{box-sizing:border-box;margin:0;padding:0;border:0 solid}button{background:none;color:inherit;font:inherit}a{color:inherit;text-decoration:none}.ws{--font-geist-sans:Arial}[role=switch]{width:32px;height:20px;flex:none}" +
      bundle.outputFiles.find((f) => f.path.endsWith(".css")).text,
  })
  await p.setViewport({ width: 1366, height: 900 })
  await p.addScriptTag({ content: bundle.outputFiles.find((f) => f.path.endsWith(".js")).text })
  return p
}

test("website settings roles, previews and navigation", async (t) => {
  const p = await settingsFixture(t)
  await p.evaluate(() => window.renderSettings(false, true))
  await p.waitForSelector(".web-settings")
  assert.equal(await p.$$eval(".web-settings>nav a", (links) => links.length), 6)
  await p.type(".web-general textarea", " change")
  await p.click(".web-general footer button[type=button]")
  assert.equal(await p.$eval(".web-general textarea", (e) => e.value), "A creative studio")
  await p.evaluate(() => window.renderSettings(false, false))
  await p.waitForSelector(".web-general textarea:disabled")
  assert.equal(await p.$(".web-general .ws-save"), null)
  await p.evaluate(() => window.renderSettings(true, true))
  await p.waitForSelector(".web-meta input")
  await p.type(".web-meta input", "{page} - {site}")
  assert.equal(
    await p.$eval(".web-result>strong", (el) => el.textContent),
    "Home - Alex Morgan · Portfolio",
  )
  await p.click(".web-meta [role=switch]")
  await p.waitForSelector("[data-indexable=false]")
  await p.evaluate(() => {
    localStorage.setItem("prototype:preferences", "el:dark")
    dispatchEvent(new Event("storage"))
  })
  await p.waitForSelector(".ws[lang=el][data-mode=dark]")
  for (const width of [1366, 920, 390, 320]) {
    await p.setViewport({ width, height: 800 })
    for (const seo of [true, false]) {
      await p.evaluate((seo) => window.renderSettings(seo, true), seo)
      await p.waitForSelector(seo ? ".web-meta" : ".web-general")
      for (const q of [".web-settings", ".web-settings>nav", seo ? ".web-images" : ".web-general"]) {
        assert.ok(await p.$eval(q, (e) => e.scrollWidth <= e.clientWidth + 1), q + " " + width)
      }
    }
  }
})
