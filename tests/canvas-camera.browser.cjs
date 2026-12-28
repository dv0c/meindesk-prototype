const test = require("node:test")
const assert = require("node:assert/strict")
const puppeteer = require("puppeteer")
const esbuild = require("esbuild")

test("canvas applies exact zoom once per frame without rebuilding responsive sheets", async t => {
  const bundle = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(), loader: "tsx",
      contents: `
        import {createRoot} from "react-dom/client"
        import {useRef, useSyncExternalStore, useLayoutEffect} from "react"
        import {useCanvasCamera} from "./src/builder/useCanvasCamera"
        import {LayerHandles} from "./src/builder/CanvasSelection"
        import {CanvasSheet} from "./src/builder/CanvasSheet"
        import {Sheet} from "./src/builder/view"
        import {starter, makeBlock} from "./src/builder/starters"
        const docs = starter("Blank","Canvas")
        docs.home.nodes = Array.from({length:60}, () => makeBlock("Text"))
        window.commits = []
        function App() {
          const camera = useCanvasCamera(1)
          const {x,y,zoom} = useSyncExternalStore(camera.subscribe,camera.snapshot)
          const pos = {x,y}
          useLayoutEffect(() => {
            window.camera = camera
            window.commits.push({...pos,zoom})
          })
          const canvas = useRef(null), paper = useRef(null), refresh = useRef(null)
          return <><div ref={canvas}>{[1200,900,390].map((width,i) => {
            const props = {siteId:"try",docs,page:docs.home,preview:i!==0,design:i===0}
            return <div key={width} ref={i===0?paper:null} style={{width,position:"absolute",left:i*450,transformOrigin:"top left",transform:"translate3d("+pos.x+"px,"+pos.y+"px,0) scale("+zoom+")"}}>
              {location.hash === "#plain" ? <Sheet {...props}/> : <CanvasSheet {...props} actions={{}}/>}
            </div>
          })}</div><LayerHandles {...{canvas,paper,refresh}} selected={docs.home.nodes[0].id}>
            {box => <output data-id={box.el.dataset.layer} data-x={box.left} data-y={box.top}/>}
          </LayerHandles></>
        }
        createRoot(document.querySelector("main")).render(<App/>)
      `,
    },
    define: {"process.env.NODE_ENV": '"production"'},
    jsx:"automatic", bundle:true, write:false, loader:{".css":"empty"},
  })
  const browser = await puppeteer.launch()
  t.after(() => browser.close())
  const p = await browser.newPage()
  await p.setViewport({width:1440,height:840})
  await p.setContent("<main></main>")
  await p.addStyleTag({path:"src/builder/site.css"})
  for (const plain of [true,false]) {
    await p.evaluate(plain => {location.hash = plain ? "plain" : ""}, plain)
    await p.addScriptTag({content:bundle.outputFiles[0].text})
    await p.waitForFunction(() => window.camera && window.commits.length === 1)
    const result = await p.evaluate(async () => {
      const frame = () => new Promise(requestAnimationFrame)
      await frame()
      for(let i=0;i<20;i++) {
        const v=window.camera.target()
        window.camera.queue({x:v.x+1,y:v.y+2,zoom:1+(i+1)/40})
      }
      for(let i=0;i<5;i++) await frame()
      const burst=window.commits.slice(1)
      window.camera.queue({x:0,y:0,zoom:3})
      window.camera.stop()
      await frame()
      const stopped=window.camera.target()
      const start=await frame()
      const count = window.commits.length
      for(let i=0;i<90;i++) {
        window.camera.queue({x:i,y:-i,zoom:.6+i/100})
        await frame()
      }
      const elapsed=performance.now()-start
      const commits=window.commits.length-count
      for(let i=0;i<4;i++) await frame()
      const layer=document.querySelector('[data-layer="'+document.querySelector("output").dataset.id+'"]').getBoundingClientRect()
      const origin=document.querySelector("main > div").getBoundingClientRect()
      const handle=document.querySelector("output").dataset
      return {burst,stopped,last:window.commits.at(-1),fps:Math.round(1000*commits/elapsed),
        aligned: Math.abs(layer.left-origin.left-Number(handle.x))<.1 && Math.abs(layer.top-origin.top-Number(handle.y))<.1}

    })
    t.diagnostic((plain ? "Plain sheets" : "Memoized sheets") + " · " + result.fps + " committed updates/s")
    assert.deepEqual(result.burst,[{x:20,y:40,zoom:1.5}])
    assert.deepEqual(result.stopped,result.burst[0])
    assert.deepEqual(result.last,{x:89,y:-89,zoom:1.49})
    assert.ok(result.aligned)
    await p.reload()
    await p.setContent("<main></main>")
    await p.addStyleTag({path:"src/builder/site.css"})
  }
})
