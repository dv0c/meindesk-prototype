const assert = require("node:assert/strict")
const { build } = require("esbuild")
const puppeteer = require("puppeteer")

;(async () => {
  const bundle = await build({
    stdin: {
      resolveDir: process.cwd(), loader:"tsx",
      contents:`
import {createRoot} from "react-dom/client"
import {NotificationCenter} from "./src/builder/NotificationCenter"
import {TeamAccess} from "./src/builder/TeamAccess"
import {useState} from "react"
function App() {
  const [dark,toggle]=useState(false)
  return <div className="ws" data-mode={dark?"dark":"light"}>
    <header className="ws-head"><NotificationCenter dark={dark}/><button id="theme" onClick={()=>toggle(!dark)}>Theme</button></header>
    <div style={{padding:14,background:dark?"#202127":"white"}}><TeamAccess siteId="website"/></div>
  </div>
}
createRoot(document.getElementById("root")).render(<App/>)
`,
    },
    jsx:"automatic", write:false, bundle:true, loader:{".css":"empty"},
    plugins:[{name:"fixture", setup(b){
      b.onResolve({filter:/team-actions|notification-actions|^next\/navigation$/},()=>({path:"actions",namespace:"fixture"}))
      b.onLoad({filter:/.*/,namespace:"fixture"},()=>({contents:`
const owner={id:"one",name:"Nora",email:"owner@example.org"}
let role="Editor", read=false, sent=[]
let pending=[{id:"abc",site:{title:"DataBase"},role:"Writer",inviter:{name:"George"},expires:new Date(Date.now()+604800000)}]
export const useRouter=()=>({refresh(){},push(path){window.destination=path}})
export const getTeamMembers=async()=>({owner,members:[{id:"two",name:"Alex",email:"alex@example.org"}],roles:{two:role},invitations:sent,viewer:owner.id})
export const inviteMember=async(_,email,r)=>{sent.push({email,role:r,id:"xyz",expires:Date.now()+604800000});window.sent=r;return {success:true}}
export const setMemberRole=async (site,id,r)=>{window.role=role=r;return {success:true}}
export const receivedInvitations=async()=>pending
export const acceptInvitation=async()=>{pending=[];return {success:true,siteId:"website"}}
export const declineInvitation=async()=>{pending=[];return {success:true}}
export const removeMember=async()=>({success:true}),revokeInvitation=removeMember
export const dashboardNotifications=async(unread)=>({count:read?0:1,items:unread&&read?[]:[{title:"Site created",message:"Your site is ready.",id:"news",createdAt:new Date(),read,link:"/dashboard/website"}]})
export const markAllNotificationsRead=async()=>{read=true;return {success:true}},markNotificationRead=markAllNotificationsRead
`}))
    }}],
  })
  const browser=await puppeteer.launch()
  try {
    for(const width of [390,1280]){
      const page=await browser.newPage()
      page.setDefaultTimeout(7500)
      const errors=[]
      page.on("pageerror",e=>errors.push(e.message))
      await page.setViewport({width,height:800})
      await page.setContent('<style>*{box-sizing:border-box}body,h2,h3,p{margin:0}button{border:none;background:none;font:inherit}</style><div id="root"></div>')
      for(const file of ["workspace","team-access","notification-center"])await page.addStyleTag({path:"src/builder/"+file+".css"})
      await page.addScriptTag({content:bundle.outputFiles[0].text})
      await page.waitForSelector(".team-person select")
      await page.select(".team-person select","Reviewer")
      await page.waitForFunction(()=>window.role==="Reviewer")
      await page.type("#team-invite","writer@example.org")
      await page.select(".team-permission select","Writer")
      await page.click("form .team-primary")
      await page.waitForFunction(()=>window.sent==="Writer")
      if(width===390)await page.click("#theme")
      await page.waitForFunction(()=>document.querySelector(".nc-bell span")?.textContent==="2")
      await page.click(".nc-bell")
      await page.waitForSelector(".nc-panel[open] .nc-actions")
      assert.ok(await page.$eval(".nc-panel",d=>d.scrollWidth<=d.clientWidth&&d.getBoundingClientRect().right<=innerWidth))
      assert.ok(await page.$eval(".nc-invites",d=>d.innerText.includes("Writer")))
      await page.click(".nc-panel footer button")
      await page.waitForFunction(()=>document.querySelector(".nc-bell span")?.textContent==="1")
      await page.keyboard.press("Escape")
      await page.waitForSelector(".nc-panel:not([open])")
      await page.evaluate(()=>window.dispatchEvent(new Event("open-notifications")))
      await page.waitForSelector('.nc-panel[open] nav button:last-child[aria-pressed=true]')
      await page.click(width===390?".nc-actions button:first-child":".nc-actions button:last-child")
      await page.waitForSelector(".nc-panel:not([open])")
      assert.equal(await page.evaluate(()=>window.destination),width===390?undefined:"/dashboard/website")
      assert.deepEqual(errors,[])
      await page.close()
      console.log("Team roles and notifications OK",width)
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
