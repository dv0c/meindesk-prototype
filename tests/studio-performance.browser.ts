import puppeteer from "puppeteer"
import assert from "node:assert/strict"
import { starter } from "../src/builder/starters"
import { copy, walk } from "../src/builder/model"

async function benchmark() {
  const docs = starter("Pulse", "Pulse")
  const sections = docs.home.nodes.slice(1)
  docs.home.nodes.push(...copy(sections), ...copy(sections))
  const hero = docs.home.nodes[0].children[0]
  hero.name = "Hero"
  Object.assign(hero.styles.desktop!, {position:"absolute",left:"60px",top:"60px",width:"425px",height:"480px"})
  docs.home.nodes[0].styles.desktop!.position = "relative"
  const browser = await puppeteer.launch()
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(20000)
    const errors: string[] = []
    page.on("pageerror", e => { errors.push(String(e)) })
    await page.setViewport({width:1600,height:1000,deviceScaleFactor:1})
    await page.evaluateOnNewDocument(docs => {
      localStorage.setItem("prototype:try:1",JSON.stringify({
        docs,generation:0,draft:Object.fromEntries(Object.keys(docs).map(id=>[id,"1"])),live:{}
      }))
    }, docs)
    await page.goto("http://localhost:3000/prototype/try/builder/home",{waitUntil:"domcontentloaded",timeout:60000})
    await page.waitForSelector(".ms-resize")
    await page.waitForSelector(".pt-loading",{hidden:true})
    await page.evaluate(()=>document.fonts.ready)
    const layers = await page.$$eval(".fr-board [data-layer]", els=>els.length)
    console.log("Pulse",Object.keys(docs).length,"documents",walk(docs.home.nodes).length,"home layers",layers,"rendered")
    assert.equal(await page.$$eval(".fr-board", els=>els.length),3)
    assert.equal(await page.$eval(".fr-current .md-picked", el=>el.getAttribute("data-layer")),hero.id)
    await page.evaluate("window.__name = fn => fn") // tsx decorates nested function names
    await page.evaluate(async () => {
      const panel = document.querySelector(".ms-left")!
      const sheet = document.querySelector<HTMLElement>(".fr-current .ms-sheet")!
      const initial = sheet.style.transform
      const frame = () => new Promise(resolve=>requestAnimationFrame(resolve))
      for (const target of [panel, document.body, sheet]) {
        for (const deltaY of [-12, 12]) {
          target.addEventListener("wheel", e=>e.stopPropagation(), {once:true})
          const event = new WheelEvent("wheel", {bubbles:true,cancelable:true,ctrlKey:true,deltaY,clientX:720,clientY:410})
          if (target.dispatchEvent(event)) throw Error("Browser zoom escaped")
          await frame()
          if ((sheet.style.transform !== initial) !== (target===sheet && deltaY<0))
            throw Error("Unexpected canvas zoom")
        }
      }
      if (!panel.dispatchEvent(new WheelEvent("wheel",{bubbles:true,cancelable:true,deltaY:10})))
        throw Error("Panel scrolling blocked")
      await new Promise(resolve=>setTimeout(resolve,150))
    })
    for (const kind of ["zoom","move","resize"] as const) {
      const result = await page.evaluate(async (kind,id) => {
        const board = document.querySelector<HTMLElement>(".fr-current .ms-sheet")!
        const layer = board.querySelector<HTMLElement>('[data-layer="'+id+'"]')!
        const surface = document.querySelector(".ms-canvas")!
        const handle = document.querySelector(kind==="move"?".ms-move":".ms-resize")!
        const scale=board.getBoundingClientRect().width/board.offsetWidth
        const width=layer.offsetWidth, height=layer.offsetHeight
        const rect = handle.getBoundingClientRect()
        const frame = () => new Promise<number>(resolve=>requestAnimationFrame(resolve))
        const point = (type:string,x:number,y:number,altKey=false) => new PointerEvent(type,{
          altKey,bubbles:true,cancelable:true,isPrimary:true,pointerId:1,buttons:type==="pointerup"?0:1,
          clientX:rect.left+3+x,clientY:rect.top+3+y,
        })
        await frame()
        if(kind!=="zoom")handle.dispatchEvent(point("pointerdown",0,0))
        const intervals:number[] = []
        const start = await frame()
        let previous=start, changes=0, last="", elapsed=0, lastZoom=0
        while(elapsed<2200){
          const now=await frame()
          elapsed=now-start
          const value=kind==="zoom"?board.style.transform:kind==="move"?layer.style.left:layer.style.width
          if(value!==last)changes++
          last=value
          intervals.push(now-previous)
          previous=now
          for(let j=0;j<3;j++){
            const phase=(elapsed+j*2)/230
            if(kind==="zoom"){
              const zoom=23*Math.sin(phase)
              surface.dispatchEvent(new WheelEvent("wheel",{ctrlKey:true,clientX:720,clientY:410,deltaY:lastZoom-zoom,bubbles:true,cancelable:true}))
              lastZoom=zoom
            } else layer.dispatchEvent(point("pointermove",110+95*Math.sin(phase),55+50*Math.cos(phase)))
          }
        }
        if(kind!=="zoom"){
          layer.dispatchEvent(point("pointermove",83,61,true))
          layer.dispatchEvent(point("pointerup",83,61,true))
        }
        else surface.dispatchEvent(new WheelEvent("wheel",{ctrlKey:true,clientX:720,clientY:410,deltaY:lastZoom,bubbles:true,cancelable:true}))
        for(let i=0;i<8;i++)await frame()
        if(kind==="zoom"){
          await new Promise(resolve=>setTimeout(resolve,150))
          const sheets=Array.from(surface.querySelectorAll<HTMLElement>(".fr-board > .ms-sheet"))
          for(const [i,sheet] of sheets.entries()){
            const rect=sheet.getBoundingClientRect()
            if(sheet.style.willChange || Math.abs(rect.width/sheet.offsetWidth-scale)>.001)
              throw Error("Zoom did not settle at the original scale")
            if(i && Math.abs(rect.left-sheets[i-1].getBoundingClientRect().right-92)>1)
              throw Error("Unexpected gap between previews")
          }
        }
        if(kind==="resize"){
          const saved=JSON.parse(localStorage.getItem("prototype:try:1")!).docs.home.nodes[0].children[0].styles.desktop
          if(Math.abs(parseFloat(saved.width)-width-83/scale)>2 || Math.abs(parseFloat(saved.height)-height-61/scale)>2)
            throw Error(JSON.stringify({saved,width,height,scale}))
        }
        intervals.sort((a,b)=>a-b)
        return {fps:Math.round(1000*intervals.length/elapsed),updates:Math.round(1000*changes/elapsed),p95:Math.round(intervals[Math.floor(intervals.length*.95)]*10)/10,changed:changes}
      },kind,hero.id)
      console.log(kind,result)
      assert.equal(errors.length,0,errors[0])
      assert.ok(result.changed>4)
    }
    // Send Chrome mouse input so hit testing crosses the actual panel boundary.
    const probe = await page.evaluateHandle(() => {
      const canvas = document.querySelector(".ms-canvas")!
      const sidebar = document.querySelector(".ms-left")!
      const sheet = canvas.querySelector<HTMLElement>(".fr-current .ms-sheet")!
      const metrics = () => [devicePixelRatio, innerWidth, innerHeight, visualViewport?.scale].join("/")
      const initial = metrics()
      const stats = {initial, pageChanges:0, canvas:0, sidebar:0, other:0, escaped:0, transitions:0, increases:0, decreases:0}
      let previous = "", scale = sheet.getBoundingClientRect().width
      function sample() {
        if (metrics() !== initial) stats.pageChanges++
        const width = sheet.getBoundingClientRect().width
        if (width > scale) stats.increases++
        if (width < scale) stats.decreases++
        scale = width
      }
      window.addEventListener("wheel", e => {
        if (!e.isTrusted || !e.ctrlKey) return
        const zone = canvas.contains(e.target as Node) ? "canvas" : sidebar.contains(e.target as Node) ? "sidebar" : "other"
        stats[zone]++
        if (previous && previous !== zone) stats.transitions++
        previous = zone
        if (!e.defaultPrevented) stats.escaped++
      }, true)
      window.addEventListener("resize",sample)
      visualViewport?.addEventListener("resize",sample)
      function tick(){ sample(); requestAnimationFrame(tick) }
      requestAnimationFrame(tick)
      const left = sidebar.getBoundingClientRect(), right = canvas.getBoundingClientRect()
      return {stats, path:[left.x+left.width/2, right.x+right.width/2, right.y+right.height/2]}
    })
    const [from,to,y] = await probe.evaluate(p=>p.path)
    await page.keyboard.down("Control")
    const input = await page.createCDPSession()
    const start = Date.now()
    try {
      for(let i=0;i<640;i++){
        const t = Math.abs(i%16-8)/8
        const pos = {x:from+(to-from)*t,y:y+60*Math.sin(i/6)}
        if(i<320){
          await page.mouse.move(pos.x,pos.y)
          await page.mouse.wheel({deltaY:Math.floor(i/4)%2 ? 40 : -40})
        } else {
          await Promise.all([
            input.send("Input.dispatchMouseEvent",{type:"mouseMoved",...pos,modifiers:2}),
            input.send("Input.dispatchMouseEvent",{type:"mouseWheel",...pos,modifiers:2,deltaX:0,deltaY:i%4<2 ? 65 : -65})
          ])
        }
      }
    } finally {await page.keyboard.up("Control")}
    await new Promise(resolve=>setTimeout(resolve,300))
    const result = await probe.evaluate(p=>p.stats)
    console.log("Ctrl+wheel", Date.now()-start,"ms", result)
    assert.ok(result.transitions>=30 && result.canvas>0 && result.sidebar>0)
    assert.ok(result.increases>0 && result.decreases>0)
    assert.equal(result.escaped,0)
    assert.equal(result.pageChanges,0)
    assert.equal(errors.length,0,errors[0])
  } finally {await browser.close()}
}
benchmark().catch(e=>{console.error(e);process.exitCode=1})
