"use client"
import {guideKind,guidePreset} from "./guidePresets"
import {GuidePart} from "./GuidePart"
import {parts} from "./nativeGuide"
import {VectorIcon} from "./VectorIcon"
import {canShare,sharedLayers,localLayers,isBox,hiddenCSS} from "./siteLayers"
import {cardGroups,type CardSlot,activePanel,hasPanels,panelKind} from "./panelLayers"
import {linkedOverlays,overlayEvent} from "./overlayLinks"
import {notify,readNotice} from "./notifications"
import { unavailableSophiaMedia } from "./sophiaMedia"
import { Coverflow } from "./Coverflow"
import { siteWidths, MoreResults, semanticTag, activateControl } from "./responsiveSite"
import {formFields,choices,fieldLimit,minimum,validateAnswers} from "./formFields"
import { BuilderSelect } from "./BuilderSelect"
import { connectScroll, readScenes } from "./scrollSequence"
import {SplitText,parseSplit} from "./SplitText"
import { styleKeys } from "./styleKeys"
import { timelineCSS } from "./timeline"
import { entrances, curves, motionDefaults, pageMotion, layerMotion, transitions } from "./motion"
import React, { lazy, Suspense, createContext, useContext, useId, useRef, useState, type ReactNode } from "react"
import {
  containers,
  widgetLayers,
  byOrder,
  layout,
  pathOf,
  props,
  safeURL,
  walk,
  type Block,
  type Dict,
  type Doc,
  type Library,
} from "./model"
import { articleTags, queryArticles } from "./blog"
import { DocumentationCode, Registered, type ComponentRegistry } from "./Registry"
import { Inline } from "./Inline"
import { Shop } from "./Shop"
import "./site.css"
import "./editions.css"
import "./interiors.css"

export function dropZone(e: React.DragEvent, n: Block) {
  return layerZone(e.currentTarget as HTMLElement,e,n)
}
export function layerZone(t: HTMLElement, e: Pick<MouseEvent,"clientX"|"clientY">, n:Block) {
  if (overlayEvent(n) || t.dataset.panelTarget || t.parentElement?.classList.contains("md-panel-body")) return "inside"
  const rect = t.getBoundingClientRect()
  const style = getComputedStyle(t.parentElement!)
  const horizontal =
    style.display === "grid" || (style.display === "flex" && style.flexDirection.startsWith("row"))
  const f = horizontal ? (e.clientX - rect.left) / rect.width : (e.clientY - rect.top) / rect.height
  if (containers.includes(n.type) && f > 0.2 && f < 0.8) return "inside"
  return horizontal ? (f > 0.5 ? "right" : "left") : f > 0.5 ? "after" : "before"
}
type View = {
  guidePreview?: {id:string;name:string}
  pendingWidgetSources?: readonly string[]
  restoreCard?: (id:string,slot:CardSlot)=>void
  addPanel?: (id:string)=>void
  editOverlay?: string
  openInsertAt?: (id:string)=>void
  isolatedBlock?: Block
  siteId: string
  docs: Library
  page: Doc
  uiBindings?: import("./shadcnEvents").UIBindings
  uiHandlers?: import("./shadcnEvents").UIHandlers
  registry?: ComponentRegistry
  preview?: boolean
  sequencing?: boolean
  inline?: (id: string, key: string, value: string) => void
  design?: boolean
  selected?: string
  open?: (id: string) => void
  select?: (id: string) => void
  labelLink?: (id: string, pageId: string, label: string) => void
  edit?: (id: string, record: Doc, value?: string) => void
  drag?: (e: React.DragEvent, id: string) => void
  drop?: (e: React.DragEvent, id: string) => void
}
const Context = createContext<View & { defaults?: Map<string, Dict>; play?: boolean; scene?: Dict }>(null!)
export { styleKeys } from "./styleKeys"
export function css(values: Dict = {}) {
  return Object.entries(values)
    .filter(
      ([k, v]) =>
        styleKeys.includes(k) &&
        v &&
        /^[\p{L}\d\s#.,'"()%+\-/*]+$/u.test(v) &&
        !/(url|image|expression|\/\*|\*\/)/i.test(v),
    )
    .map(([k, v]) => {
      const unit =
        /^(left|right|top|bottom|width|minWidth|maxWidth|height|minHeight|maxHeight|gap|margin|padding|borderRadius|letterSpacing|fontSize)$/.test(
          k,
        ) && /^-?\d+(\.\d+)?$/.test(v)
          ? "px"
          : ""
      return k.replace(/[A-Z]/g, (l) => "-" + l.toLowerCase()) + ":" + v + unit
    })
    .join(";")
}
const TriggerMap=createContext(new Map<string,Block[]>())
const OverlayTriggers=lazy(()=>import("./Shadcn").then(m=>({default:m.OverlayTriggers})))
const Shadcn = lazy(()=>import("./Shadcn"))
export function Sheet({ siteId, docs, page, ...opts }: View) {
  const s = docs.site.data
  const play = !opts.sequencing && !opts.design && !opts.inline && (!opts.preview || !!opts.open)
  const siteRoot = useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const site=siteRoot.current
    if(!play || !site || !s.themeSheet)return
    const header=site.querySelector("header.site-header")
    if(!header)return
    const sync=()=>header.classList.toggle("is-scrolled",site.getBoundingClientRect().top < (site.closest(".pv-frame")?.getBoundingClientRect().top ?? 0))
    document.addEventListener("scroll",sync,true)
    return ()=>document.removeEventListener("scroll",sync,true)
  },[play,s.themeSheet,page.id])
  const scroll = (play || opts.sequencing) && page.data.timelineDriver === "scroll"
  const scenes = scroll ? readScenes(page.data) : undefined
  const pin = scroll && !scenes?.size ? page.data.scrollPin : ""
  React.useLayoutEffect(() => {
    if (!play || !scroll || !siteRoot.current) return
    return connectScroll(siteRoot.current, page.data).destroy
  }, [play, scroll, page, docs])
  const cut = pageMotion(s, page.data)
  const animate = play && cut.name !== "None"
  const navigation =
    play &&
    !opts.preview &&
    (animate || !!s.edition || !!s.pageCut || Object.values(docs).some((d) => d.data.pageCut))
  const defaults =
    play && s.edition ? motionDefaults(layout(page, docs), page.id !== "home") : undefined
  const root = useId().replace(/[^a-z0-9]/gi, "")
  const scope = opts.preview
    ? ":is(.setup-page,.catalog-scroll,.pv-frame,.fx-screen):has(.md-" + root + ")"
    : ":root"
  const cutStyle = animate
    ? scope +
      "{--md-cut:" +
      transitions[cut.name] +
      ";--md-time:" +
      cut.duration +
      "ms;--md-curve:" +
      (cut.curve === "Custom" ? "cubic-bezier(.22,.75,.2,1)" : cut.curve) +
      "}"
    : ""
  const vars = Object.entries({
    ink: s.ink,
    paper: s.paper,
    accent: s.accent,
    heading: s.heading,
    font: s.font,
  })
    .filter(([, v]) => /^[\p{L}\d\s#.,'"-]+$/u.test(v))
    .map(([k, v]) => "--" + k + ":" + v)
    .join(";")
  const surface = opts.design && opts.editOverlay
    ? walk(layout(page, docs)).find(b=>b.id===opts.editOverlay && overlayEvent(b)) : undefined
  const nodes = page.data.guideLayout==="blocks" || surface || opts.isolatedBlock || page.kind === "widget" ? [page] : [docs.header, page, docs.footer].filter(Boolean)
  const sharing = !surface && !opts.isolatedBlock && page.kind !== "widget"
  const shared = React.useMemo(()=>sharing ? sharedLayers(docs,page,!!opts.design) : [],[sharing,docs,page,opts.design])
  React.useLayoutEffect(()=>{
    const root=siteRoot.current
    if(!root || opts.design) return
    const bars=Array.from(root.querySelectorAll<HTMLElement>('[data-reserve-bottom="yes"]'))
    const measure=()=>{
      let gap=0
      for(const bar of bars){
        const style=getComputedStyle(bar)
        if(style.position==="fixed" && bar.offsetHeight && style.bottom!=="auto")
          gap=Math.max(gap,bar.offsetHeight+Math.max(0,parseFloat(style.bottom)||0))
      }
      root.style.setProperty("--md-bottom-gap",gap+"px")
    }
    measure()
    if(!bars.length)return
    const observer=new ResizeObserver(measure)
    bars.forEach(bar=>observer.observe(bar))
    observer.observe(root)
    return ()=>observer.disconnect()
  },[docs,page,opts.design,opts.isolatedBlock])
  const content = nodes.map((d) => (
          <div
            key={d.id}
            data-doc={d.id}
            data-interior={(d === page && page.id !== "home" && !!s.edition) || undefined}
            onDoubleClick={(e) => {
              if (opts.design && d !== page) {
                e.stopPropagation()
                opts.open?.(d.id)
              }
            }}
          >
            {surface ? <OverlayStage layer={surface} record={page.kind==="template" && docs[page.data.sample] || page} /> : <Blocks root
              pin={d === page ? pin : undefined} scenes={d === page ? scenes : undefined}
              nodes={opts.isolatedBlock ? [opts.isolatedBlock] : sharing && canShare(d) ? localLayers(layout(d,docs)) : layout(d, docs)}
              record={
                page.kind === "template" && docs[page.data.sample] ? docs[page.data.sample] : page
              }
              stack={[d.id]}
              locked={d !== page ? d.id : undefined}
            />}
          </div>
        ))
  const theme = /^[a-z][a-z0-9-]{0,40}$/.test(s.themeSheet || "") ? s.themeSheet : ""
  return (
    <Context.Provider value={{ siteId, docs, page, ...opts, defaults, play }}>
      <div
        onClickCapture={(e) => {
          if ((opts.preview || opts.design) && (e.target as Element).closest("a"))
            e.preventDefault()
        }}
        lang={s.language || undefined}
        dir={s.rtl==="yes"?"rtl":undefined}
        ref={siteRoot}
        data-seq-scroll={scroll || undefined}
        data-guide={page.data.guideLayout || undefined}
        data-edition={s.edition || undefined}
        data-play={play ? (opts.preview ? "preview" : "site") : undefined}
        data-cut={animate ? cut.name : undefined}
        data-home={page.id === "home" || undefined}
        className={"md-site md-" + root + (opts.design ? " md-edit" : "")}
      >
        {play && s.reduceMotion==="yes" && <style>{`@media(prefers-reduced-motion:reduce){.md-${root},.md-${root} *{animation:none!important;transition:none!important;scroll-behavior:auto!important;cursor:auto!important}}`}</style>}
        <style>{".md-" + root + "{" + vars + "}" + cutStyle}</style>
        {navigation && <style>{"@view-transition{navigation:auto}"}</style>}
        {theme ? <>
        <link rel="stylesheet" href={"/"+theme+"/site.css"} />
        <div data-page-tone={page.data.tone} className={"md-"+theme+" "+(s.bodyClass || "")}
          onKeyDown={e=>{if(e.key==="Escape" && siteRoot.current?.hasAttribute("data-menu-open")) void activateControl(e.currentTarget,"menu","")}}>
        {content}
        </div></> : content}
        {shared.map(({owner,block})=>(
          <div key={owner.id+":"+block.id} data-doc={owner.id} data-shared-layer={block.id} style={{display:"contents"}}>
            <Blocks root nodes={[block]} record={page} stack={[owner.id]} locked={owner.id===page.id?undefined:owner.id}/>
          </div>
        ))}
        {!opts.design && <div aria-hidden="true" style={{height:"var(--md-bottom-gap,0px)",flexShrink:0}}/>}
      </div>
    </Context.Provider>
  )
}
function OverlayStage({layer,record}:{layer:Block;record:Doc}) {
  const c=useContext(Context)
  const {id,children}=layer
  const p=props(layer,record,c.docs)
  const kind=p.component.slice(7)
  const modal=["dialog","alert-dialog","drawer","sheet"].includes(kind)
  const menu=kind.endsWith("-menu")
  const visible=children.some(b=>!overlayEvent(b)||b.p.triggerLayer===undefined||b.p.triggerLayer==="@builtin")
  return <section className="md-overlay-stage" data-kind={kind}>
    <div className="md-overlay-tools">
      <button type="button" onClick={()=>c.select?.(p.triggerLayer && p.triggerLayer!=="@builtin"?p.triggerLayer:"")}>← Back</button>
      <button type="button" onClick={()=>c.select?.(id)}>{layer.name}</button>
      <button type="button" onClick={()=>c.openInsertAt?.(id)}>+ Add element</button>
    </div>
    <div data-layer={id} className="md-overlay-panel md-layer"
      onDragOver={e=>e.preventDefault()} onDrop={e=>c.drop?.(e,id)}
      onClick={e=>{e.stopPropagation();c.select?.(id)}}>
      {modal&&<div className="md-overlay-heading">{p.label}</div>}
      {(modal||(!visible&&!menu))&&p.description&&<div className="md-overlay-desc">{p.description}</div>}
      <div className="md-overlay-body">
        <Blocks root nodes={children} record={record} stack={[c.page.id]} />
        {!visible&&<button type="button" className="md-overlay-empty" onClick={e=>{e.stopPropagation();c.openInsertAt?.(id)}}>Drop elements here or click to insert</button>}
      </div>
      {menu&&p.items?.split("\n").filter(Boolean).map((item,i)=><div className="md-overlay-option" key={i}>{item.split("|")[0]}</div>)}
      {kind==="drawer"&&<div className="md-overlay-option">{p.closeText||"Close"}</div>}
      {kind==="alert-dialog"&&<div className="md-overlay-option">{p.cancelText||"Cancel"} · {p.confirmText||"Continue"}</div>}
    </div>
  </section>
}

type Render = { record: Doc; stack: string[]; locked?: string }
function Blocks({ nodes, root, pin, scenes, ...render }: Render & { root?:boolean; nodes: Block[]; pin?: string; scenes?: Map<string,Dict> }) {
  const context = useContext(Context)
  const output=nodes.filter(n=>!overlayEvent(n)||n.p.triggerLayer===undefined||n.p.triggerLayer==="@builtin").map((n) => n.id === pin || scenes?.has(n.id) ? (
    <div key={n.id} data-seq-range={n.id}>
      <Context.Provider value={{ ...context, scene: scenes?.get(n.id) }}>
        <div className="md-seq-fixed"><Layer n={n} {...render} /></div>
      </Context.Provider>
    </div>
  ) : <Layer key={n.id} n={n} {...render} />)
  return root?<TriggerMap.Provider value={linkedOverlays(nodes)}>{output}</TriggerMap.Provider>:output
}
// React updates the other representations of a field while the browser keeps its caret.
function InlineField({ value, commit }: { value: string; commit: (text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const composing = useRef(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (el && !composing.current && el.innerText !== value) el.textContent = value
  }, [value])
  return (
    <div
      ref={ref}
      contentEditable="plaintext-only"
      role="textbox"
      style={{ whiteSpace: "pre-wrap" }}
      onCompositionStart={() => {
        composing.current = true
      }}
      onCompositionEnd={(e) => {
        composing.current = false
        commit(e.currentTarget.innerText)
      }}
      onInput={(e) => {
        if (!composing.current) commit(e.currentTarget.innerText)
      }}
    />
  )
}
function CanvasText({ initial, finish }: { initial: string; finish: (value?: string) => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  const closed = useRef(false)
  React.useLayoutEffect(() => {
    const el = ref.current!
    el.textContent = initial
    el.focus({ preventScroll: true })
    window.getSelection()?.selectAllChildren(el)
  }, [initial])
  return (
    <span
      ref={ref}
      contentEditable="plaintext-only"
      role="textbox"
      aria-label="Edit layer text"
      style={{
        display: "inline-block",
        whiteSpace: "pre-wrap",
        minWidth: "1ch",
        outline: "none",
        cursor: "text",
        userSelect: "text",
      }}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onBlur={(e) => {
        if (!closed.current) {
          closed.current = true
          finish(e.currentTarget.innerText)
        }
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.nativeEvent.isComposing) return
        if (e.key === "Escape") {
          e.preventDefault()
          closed.current = true
          finish()
        }
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
    />
  )
}
function CardCanvas({owner,render}:{owner:Block;render:(nodes:Block[])=>ReactNode}){
  const c=useContext(Context)
  return <div className="md-panel-editor md-card-editor">
    {cardGroups(owner).map(({slot,layers})=>{
      const section=layers.find(item=>item.type==="Stack")
      return <div key={slot} className="md-panel-body" data-panel-target={section?.id}
        onDragOver={e=>{if(section){e.stopPropagation();e.preventDefault()}}}
        onDrop={e=>{if(section){e.stopPropagation();c.drop?.(e,section.id)}}}
        onClick={e=>{e.stopPropagation();c.select?.(section?.id||owner.id)}}>
        <div className="md-card-tools">
          <button type="button" onClick={e=>{e.stopPropagation();c.select?.(section?.id||owner.id)}}>{slot}</button>
          <button type="button" aria-label={(section?"Add element to ":"Restore ")+slot}
            onClick={e=>{
              e.stopPropagation()
              if(section)c.openInsertAt?.(section.id)
              else c.restoreCard?.(owner.id,slot)
            }}>{section?"+ Add element":"+ Restore"}</button>
        </div>
        {render(layers)}
        {section&&!layers.some(item=>item.children.length||item.type!=="Stack")&&
          <button type="button" data-panel-target={section.id} onClick={e=>{e.stopPropagation();c.openInsertAt?.(section.id)}}>Drop elements here</button>}
      </div>
    })}
  </div>
}

function PanelCanvas({owner, render}: {owner:Block;render:(nodes:Block[])=>ReactNode}) {
  const c=useContext(Context)
  const [last,remember]=useState("")
  const current=activePanel(owner,c.selected,last)
  React.useEffect(()=>remember(current?.id||""),[current?.id])
  const kind=panelKind(owner)
  function pick(id:string){
    remember(id)
    c.select?.(id)
  }
  return <div className="md-panel-editor">
    <div className="md-panel-strip" onDoubleClick={e=>e.stopPropagation()}>
      {owner.children.map((item,i)=><button key={item.id} type="button"
        data-panel-target={item.id} aria-pressed={current===item}
        title={"Edit "+item.name+" or drop elements here"}
        onDragOver={e=>{e.preventDefault();e.stopPropagation()}}
        onDrop={e=>{e.stopPropagation();c.drop?.(e,item.id)}}
        onClick={e=>{e.stopPropagation();pick(item.id)}}>
        {kind==="Slide" ? (i+1)+" · " : ""}{item.name || kind+" "+(i+1)}
      </button>)}
      <button type="button" className="md-panel-add" onClick={e=>{e.stopPropagation();c.addPanel?.(owner.id)}}>+ {kind}</button>
    </div>
    {current && <div className="md-panel-body" key={current.id}>
      {render([current])}
      <button type="button" data-panel-target={current.id}
        onDrop={e=>{e.stopPropagation();c.drop?.(e,current.id)}}
        onClick={e=>{e.stopPropagation();c.openInsertAt?.(current.id)}}>
        + Add element to {current.name}
      </button>
    </div>}
  </div>
}

function Layer({ n, record, stack, locked }: Render & { n: Block }) {
  const c = useContext(Context)
  const { docs, design } = c
  const p = props(n, record, docs),
    id = locked || n.id
  const previewName=c.guidePreview?.id===id?c.guidePreview.name:undefined
  const kind=guideKind(n,c.page.data.apiDocs==="yes")
  const skin=kind && guidePreset(kind,previewName||p.guidePreset)
  const code = "md" + useId().replace(/[^a-z0-9]/gi, "")
  const [changed, toggle] = useState(false)
  const [editing, write] = useState(false)
  const [tablet,phone] = siteWidths(docs.site.data)
  const selector = ".md-site " + (p.tag ? "[data-doc] " : "") + "." + code
  const sheet =
    selector +
    "{" +
    css(n.styles.desktop) +
    "}@container site (width < " + tablet + "px){" +
    selector +
    "{" +
    css(n.styles.tablet) +
    "}}@container site (width < " + phone + "px){" +
    selector +
    "{" +
    css(n.styles.phone) +
    "}}" + hiddenCSS(selector,p.hiddenDevices,tablet,phone)
  const element = useRef<HTMLDivElement>(null)
  const [entered, enter] = useState(false)
  React.useEffect(() => {
    if (design || c.sequencing || !p.entrance || p.start !== "In view" || !element.current) return
    if (!window.IntersectionObserver) {
      enter(true)
      return
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        enter(true)
        observer.disconnect()
      }
    })
    observer.observe(element.current)
    return () => observer.disconnect()
  }, [p.start, p.entrance, design, c.sequencing])
  const duration = Math.min(30000, Math.max(0, Number(p.duration || 400) || 0)) + "ms"
  const curve = curves.includes(p.ease) ? p.ease : "ease-out"
  const motion: React.CSSProperties = {}
  if(p.persistent==="yes" && !design && !c.preview)
    motion.viewTransitionName="md-pin-"+n.id.replace(/[^a-zA-Z0-9_-]/g,"")
  if (p.persistent!=="yes" && !design && !c.sequencing && entrances.includes(p.entrance)) {
    motion.animation =
      "pt-" +
      p.entrance +
      " " +
      duration +
      " " +
      curve +
      " " +
      Math.max(0, Math.min(30000, Number(p.delay) || 0)) +
      "ms backwards"
    motion.animationPlayState = p.start === "In view" && !entered ? "paused" : "running"
  }
  if (!design && p.hover && p.hover !== "None")
    motion.transition = ["scale", "translate", "filter", "rotate"]
      .map((k) => k + " " + duration + " " + curve)
      .join(",")
  const ref = useRef<HTMLDialogElement>(null)
  const [panel, show] = useState(0)
  const child = (nodes = n.children) => <Blocks {...{ nodes, record, stack, locked }} />
  const links=useContext(TriggerMap)
  const attached=links.get(n.id)
  function overlayBody(source:Block){
    if(!source.children.length)return undefined
    const scoped=new Map(links)
    scoped.delete(source.p.triggerLayer)
    return <TriggerMap.Provider value={scoped}>
      <div className="md-site md-overlay-body" data-doc={c.page.id} data-content={source.p.component.slice(7)}>
        {child(source.children)}
      </div>
    </TriggerMap.Provider>
  }
  const clickOverlay=attached?.some(o=>overlayEvent(o)==="Click")
  function withTrigger(target:React.ReactElement){
    if(!attached?.length||design||c.inline)return target
    const interactive=["input","button","textarea","select"].includes(p.tag)||(!clickOverlay&&!!href)||(!clickOverlay&&!!p.action)||
      ["button","switch","checkbox","input","textarea","select","toggle","slider","combobox","input-otp","input-group"].includes(p.component?.slice(7))
    return <Suspense fallback={target}><OverlayTriggers
      sources={attached.map(o=>({id:o.id,p:props(o,record,docs),body:overlayBody(o)}))}
      focusable={!interactive} click={!!clickOverlay}
      handlers={c.uiHandlers} bindings={c.uiBindings}>{target}</OverlayTriggers></Suspense>
  }
  const href = clickOverlay ? "" : p.link && docs[p.link] ? pathOf(docs[p.link], docs) : safeURL(p.href)
  const boxLink=isBox(n)&&!!href
  const activeLink=!!href&&href===pathOf(c.page,docs)
  if(activeLink){
    if(/^#[a-f0-9]{6}$/i.test(p.activeColor))motion.color=p.activeColor
    if(/^#[a-f0-9]{6}$/i.test(p.activeBackground))motion.backgroundColor=p.activeBackground
  }
  function act() {
    if (design) return
    if (p.action === "Navigate" && href) {
      const d = Object.values(docs).find((d) => pathOf(d, docs) === href)
      if (c.preview || (c.siteId==="export" && d)) {
        if (d) c.open?.(d.id)
      } else location.assign(withQuery(href, docs))
    }
    if (p.action === "Next") show((i) => (i + 1) % Math.max(n.children.length, 1))
    if (p.action === "Open") ref.current?.showModal()
    if (p.action === "Toggle") toggle((x) => !x)
  }
  const edit = design
    ? {
        draggable: !locked && !editing,
        onDragStart: (e: React.DragEvent) => {
          e.stopPropagation()
          c.drag?.(e, id)
        },
        onDragOver: (e: React.DragEvent) => {
          e.preventDefault()
          e.stopPropagation()
          const target = e.currentTarget as HTMLElement
          const zone = dropZone(e, n)
          if (target.dataset.drop !== zone) {
            target
              .closest(".ms")
              ?.querySelectorAll("[data-drop]")
              .forEach((el) => el.removeAttribute("data-drop"))
            target.dataset.drop = zone
          }
        },
        onDragLeave: (e: React.DragEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            e.currentTarget.removeAttribute("data-drop")
        },
        onDrop: (e: React.DragEvent) => {
          e.stopPropagation()
          e.currentTarget.removeAttribute("data-drop")
          c.drop?.(e, id)
        },
        onClick: (e: React.MouseEvent) => {
          e.preventDefault()
          e.stopPropagation()
          c.select?.(id)
        },
        onDoubleClick: (e: React.MouseEvent) => {
          e.stopPropagation()
          if (!locked && n.type === "Navigation") return
          if (
            !locked &&
            ["Heading", "Text", "Quote", "Button"].includes(n.type) &&
            p.text !== undefined
          ) {
            c.select?.(id)
            write(true)
            return
          }
          locked
            ? c.open?.(
                docs[locked]
                  ? locked
                  : walk(c.page.nodes).find((b) => b.id === locked)?.p.widget || locked,
              )
            : c.edit?.(id, docs[p.record] || record)
        },
      }
    : p.action && !clickOverlay
      ? {
          role: "button",
          tabIndex: 0,
          onClick: p.trigger !== "Hover" ? act : undefined,
          onMouseEnter: p.trigger === "Hover" ? act : undefined,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              if(n.type==="Button"){const notice=readNotice(p.clickNotice);if(notice)notify(notice)}
            act()
            }
          },
        }
      : {}
  const link = (content: ReactNode) =>
    href ? (
      <a
        href={href}
        aria-current={activeLink?"page":undefined}
        aria-label={p.label || (boxLink ? walk(n.children).find(child=>child.p.text)?.p.text || n.name : undefined)}
        className={boxLink?"md-box-target":undefined}
        onClickCapture={e=>{if(!c.preview&&!design)e.currentTarget.href=withQuery(href,docs)}}
        onClick={(e) => {
          if (c.preview || design) {
            e.preventDefault()
            if (c.preview && !design && href.length > 1 && href.startsWith("#")) {
              const site = e.currentTarget.closest(".md-site")
              site
                ?.querySelector("#" + CSS.escape(href.slice(1)))
                ?.scrollIntoView({ block: "start" })
              return
            }
            const dest = Object.values(docs).find((d) => pathOf(d, docs) === href)
            if (!design && dest) c.open?.(dest.id)
          }
        }}
      >
        {content}
      </a>
    ) : (
      content
    )
  function renderText(links:boolean){
    const config=(c.play||c.sequencing)&&parseSplit(p.splitText)
    return config?<SplitText key={p.text+String(links)} text={p.text} links={links} config={config} p={p} data={c.scene||(docs[stack[0]]||c.page).data} editing={!!c.sequencing}/>:<Inline text={p.text} links={links}/>
  }
  const content = () => {
    if(design && !locked && hasPanels(n))return p.component==="shadcn/card"
      ? <CardCanvas owner={n} render={child}/> : <PanelCanvas owner={n} render={child}/>
    switch (n.type) {
      case "Heading":
        return React.createElement(
          "h" + (Number(p.level) >= 1 && Number(p.level) <= 6 ? Math.floor(Number(p.level)) : 2),
          {},
          link(renderText(!href)),
        )
      case "Text":
        return <p>{link(renderText(!href))}</p>
      case "Quote":
        return (
          <blockquote>
            {renderText(true)}
          </blockquote>
        )
      case "Table":
        return (
          <table>
            <tbody>
              {p.text?.split("\n").map((r, i) => (
                <tr key={i}>
                  {r.split("|").map((v, j) => (i ? <td key={j}>{v}</td> : <th key={j}>{v}</th>))}
                </tr>
              ))}
            </tbody>
          </table>
        )
      case "List":
        return (
          <ul>
            {p.text?.split("\n").map((r, i) => (
              <li key={i}>
                <Inline text={r} />
              </li>
            ))}
          </ul>
        )
      case "Image":
        if(p.icon)return link(<VectorIcon p={p}/>)
        return link(
          safeURL(p.src) ? (
            <img
              src={safeURL(p.src)}
              alt={p.alt || ""}
              key={p.src}
              onError={(e) => {
                e.currentTarget.alt = p.alt || "Image unavailable"
              }}
            />
          ) : (docs[p.record] || record).kind === "product" && n.bind.src === "cover" ? (
            <span
              className="md-product-placeholder"
              role="img"
              aria-label="Product image unavailable"
            >
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4" />
              </svg>
              {design && "Add a product image"}
            </span>
          ) : (
            <span>{p.alt || "Choose an image"}</span>
          ),
        )
      case "Component":
        if (p.component?.startsWith("shadcn/") && p.version === "1"){
          const panels = !hasPanels(n) ? undefined : p.component==="shadcn/card"
            ? cardGroups(n).flatMap(({slot,layers})=>layers
                .filter(item=>item.type!=="Stack"||item.children.length)
                .map(item=>({item,name:slot})))
            : n.children.map(item=>({item,name:item.name}))
          return <Suspense fallback={null}><Shadcn
            panels={panels?.map(({item,name})=>({id:item.id,name,content:<React.Fragment key={item.id}>{child([item])}</React.Fragment>}))}
            body={overlayEvent(n)?overlayBody(n):undefined}
            p={clickOverlay&&p.component==="shadcn/button"?{...p,link:""}:p}
            layerId={id} handlers={c.uiHandlers} bindings={c.uiBindings} design={!!design}/>
          </Suspense>
        }
        if (Object.hasOwn(parts,p.component) && p.version==="1") return <GuidePart trying={!!previewName} p={previewName?{...p,guidePreset:previewName}:p} page={c.page} siteId={c.siteId} editing={!!design || !!c.preview && !c.open} preview={!!c.preview}/>
        if (p.component === "DocumentationCode" && p.version === "1")
          return <DocumentationCode code2={p.code2} label2={p.label2} code3={p.code3} label3={p.label3} code={p.code} label={p.label} siteId={c.siteId} editing={!!design} />
        return (
          <Registered
            name={p.component}
            version={p.version}
            raw={p.properties}
            registry={c.registry}
            preview={docs.site.data.componentPreview}
            editor={design || c.preview}
          />
        )
      case "Audio":
        return <audio controls src={safeURL(p.src) || undefined} />
      case "Archives":
        return (
          <ul>
            {Object.values(docs)
              .filter((x) => x.kind === "article")
              .sort((a, b) => (b.data.date || "").localeCompare(a.data.date || ""))
              .map((x) => (
                <li key={x.id}>
                  <a onClickCapture={e=>{if(!c.preview)e.currentTarget.href=withQuery(pathOf(x,docs),docs)}} href={pathOf(x, docs)} onClick={() => c.preview && c.open?.(x.id)}>
                    {x.title}
                  </a>
                </li>
              ))}
          </ul>
        )
      case "Shortcode":
        return (
          <span>
            {p.text?.replace(/\[(title|author|date|year|site)\]/g, (_, k) =>
              k === "title"
                ? record.title
                : k === "year"
                  ? String(new Date().getFullYear())
                  : k === "site"
                    ? docs.site.title
                    : record.data[k] || "",
            )}
          </span>
        )
      case "Video":
        return /^https:\/\/(www\.)?(youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/)/.test(
          p.src,
        ) ? (
          <iframe
            title={p.alt || "Video"}
            src={safeURL(p.src)}
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        ) : (
          <video src={safeURL(p.src) || undefined} controls />
        )
      case "HTML":
        if (n.p.sandboxSource) return (
          <iframe
            key={c.pendingWidgetSources?.includes(n.p.sandboxSource) ? "review" : "active"}
            title={n.name || "Custom widget"}
            sandbox={c.pendingWidgetSources?.includes(n.p.sandboxSource) ? "" : "allow-scripts"}
            referrerPolicy="no-referrer"
            style={{display:"block",width:"100%",height:"100%",border:0,pointerEvents:design?"none":undefined}}
            srcDoc={'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; base-uri \'none\'; form-action \'none\'"><style>body{margin:0}*{box-sizing:border-box}</style>'+n.p.sandboxSource}
          />
        )
        return (
          <div
            className={n.p.gutenberg ? "article-blocks" : undefined}
            dangerouslySetInnerHTML={{ __html: n.p.html || "" }}
          />
        )
      case "Button":
        if (p.control&&!clickOverlay) return <button type="button" onClick={design ? undefined : e=>void activateControl(e.currentTarget,p.control,new URL(pathOf(c.page,docs),location.href).href)}>{p.text}</button>
        if (p.clickNotice&&!clickOverlay&&!href&&!p.action) return <button type="button">{p.text}</button>
        return link(<span>{p.text}</span>)
      case "Navigation":
        return (
          <Navigation
            labels={p}
            editable={!!design && !locked}
            commit={(pageId, text) => {
              if (pageId === docs.home.id) c.edit?.(id, docs[p.record] || record, text)
              else c.labelLink?.(id, pageId, text)
            }}
          />
        )
      case "Collection":
        return <Results {...{ n, p, record, stack, locked }} />
      case "Widget": {
        const w = docs[p.widget]
        if (!w || w.kind !== "widget" || stack.includes(w.id) || stack.length > 12)
          return design ? "Choose a widget" : null
        const layers = widgetLayers(w, n, p)
        return <Blocks root nodes={layers} record={record} stack={[...stack, w.id]} locked={id} />
      }
      case "Body":
        return design ? "Story content · managed in Write" : null
      case "Buy":
      case "Cart":
        return (
          <Shop
            siteId={c.siteId}
            docs={docs}
            key={p.record || record.id}
            product={n.type === "Buy" ? docs[p.record] || record : undefined}
            label={p.label}
            hidePrice={p.priceDisplay === "hide"}
            openCart={c.open}
            preview={!!(design || c.preview || c.siteId==="export")}
          />
        )
      case "Form":
        return <Inquiry id={n.id} text={p.text} config={p} />
      case "Accordion":
        return n.children.map((ch, i) => (
          <details key={ch.id} open={design || undefined}>
            <summary>{ch.name}</summary>
            {child([ch])}
          </details>
        ))
      case "Tabs":
      case "Slider":
        if(n.type==="Slider" && p.presentation==="coverflow" && n.children.length) {
          const slides = design ? n.children : n.children.filter(slide => !unavailableSophiaMedia.has(slide.p.src))
          if (!slides.length) return null
          return <Coverflow slides={slides.map(slide=>({id:slide.id,content:child([slide])}))}/>
        }
        return (
          <>
            <div className="md-tabs">
              {n.children.map((ch, i) => (
                <button
                  type="button"
                  key={ch.id}
                  aria-pressed={i === panel}
                  onClick={() => show(i)}
                >
                  {ch.name}
                </button>
              ))}
            </div>
            {child(n.children.slice(panel, panel + 1))}
            {n.type === "Slider" && (
              <button
                className="md-button"
                onClick={() => show((panel + 1) % Math.max(1, n.children.length))}
              >
                Next →
              </button>
            )}
          </>
        )
      case "Popup":
        return (
          <>
            <button className="md-button" onClick={() => !design && ref.current?.showModal()}>
              {p.text}
            </button>
            {design ? (
              child()
            ) : (
              <dialog ref={ref}>
                <button aria-label="Close" onClick={() => ref.current?.close()}>
                  ✕
                </button>
                {child()}
              </dialog>
            )}
          </>
        )
      case "Divider":
        return <hr />
      default:
        return child()
    }
  }
  if (p.tag && !editing) {
    const tag = semanticTag(p.tag)
    const control = clickOverlay?"":p.control
    const url = tag === "iframe" ? (/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+/.test(p.src) ? p.src : undefined) : safeURL(p.src) || undefined
    if (!design && tag === "img" && url && unavailableSophiaMedia.has(url)) {
      return <span role="img" aria-label={p.alt || record.title} className={p.classes} style={{ visibility: "hidden" }} />
    }
    const currentPath=pathOf(c.page,docs)
    const active = tag==="a" && (href===currentPath || p.activePaths?.split(" ").includes(currentPath)) && p.classes?.split(" ").includes("nav-link")
    const styleText = n.styles.desktop && Object.keys(n.styles.desktop).length || n.styles.phone || n.styles.tablet
    const variants = tag==="img" && url ? docs.site.data["variants_"+url.split("/").pop()?.split(".")[0]] : undefined
    const sizes = p.sizes || (n.bind.src==="cover" ? (c.page.kind==="article" ? "100vw" : "(max-width: 768px) 100vw, 260px") : undefined)
    const attrs = {
      // Cover slots keep their accessible name even when the asset fails.
      ...(tag === "img" && n.bind.src === "cover" ? {
        onError: (event: React.SyntheticEvent<HTMLImageElement>) => {
          event.currentTarget.dataset.coverUnavailable = "true"
        },
        onLoad: (event: React.SyntheticEvent<HTMLImageElement>) => {
          delete event.currentTarget.dataset.coverUnavailable
        },
      } : {}),
      decoding:tag==="img" && variants?"async" as const:undefined,
      srcSet:variants && /^([a-z0-9./_-]+ [0-9]+w,?)+$/.test(variants) ? variants : undefined,
      sizes:variants ? sizes : undefined,
      ref:element, className:[p.classes,code,active?"nav-link-active":"",design && (c.selected===id || c.selected===n.id)?"md-picked":""].filter(Boolean).join(" "),
      "data-widget-owner":c.preview && docs[stack.at(-1)!]?.kind==="widget" ? stack.at(-1) : undefined,
      "data-canvas-link":design && href || undefined,
      "data-canvas-source":design && (locked==="header" || locked==="footer") ? n.id : undefined,
      "data-layer":id, "data-source-layer":c.preview && locked ? n.id : undefined, "data-record":record.id, "data-control":control,
      "data-drawer":p.drawer, "data-overlay":p.overlay, "data-submenu":p.submenu,
      "aria-label":p.label, title:p.tooltip, href:tag==="a"?href:undefined,
      src:tag==="img"||tag==="iframe"?url:undefined, alt:tag==="img"?p.alt:undefined,
      width:p.width,height:p.height,
      ...edit,
      ...(!design && (control || href) ? {onClick:(e:React.MouseEvent<HTMLElement>)=>{
        const root = e.currentTarget.closest(".md-site")
        if(control){
          e.preventDefault()
          void activateControl(e.currentTarget,control,new URL(pathOf(c.page,docs),location.href).href)
        } else if(href){
          if(root?.hasAttribute("data-menu-open")) void activateControl(e.currentTarget,"menu","")
          const target=Object.values(docs).find(d=>pathOf(d,docs)===href)
          if(target && c.open){e.preventDefault();c.open(target.id)}
          else if(c.preview && !target && /^(https?:|tel:|mailto:)/.test(href))window.open(href,"_blank","noopener,noreferrer")
        }
      }}:{})
    }
    const children = p.text !== undefined ? p.text : child()
    return <>{styleText && <style>{sheet}</style>}{withTrigger(React.createElement<typeof attrs>(tag,attrs,["img","br","hr"].includes(tag)?undefined:children))}</>
  }
  const hidden = p.when && !props({ ...n, p: {}, bind: { test: p.when } }, record, docs).test
  if (hidden && !design) return null
  if (!design && n.type === "Image" && record.kind === "article" && !safeURL(p.src)) return null
  return (
    <>
      <style>
        {sheet +
          (c.play
            ? layerMotion(
                selector,
                { ...c.defaults?.get(n.id), ...p },
                n.type === "Image",
                String(motion.animation || ""),
                motion.animationPlayState === "paused",
              )
            : "") +
          (c.play || c.sequencing
            ? timelineCSS(code, p, c.scene || (docs[stack[0]] || c.page).data, !!c.sequencing)
            : "")}
      </style>
      {withTrigger(<div
        className={[
          "md-layer",
          record.kind === "article" &&
          n.type === "Grid" &&
          !record.data.cover &&
          n.children.some((child) => child.p.when === "cover") &&
          !design
            ? "md-text-cover"
            : "",
          record.kind === "article" && record.nodes.includes(n) ? "md-story-block" : "",
          "md-" + n.type,
          code,
          design && (c.selected === id || c.selected === n.id) ? "md-picked" : "",
          changed ? "md-changed" : "",
        ].join(" ")}
        ref={element}
        style={motion}
        role={p.navigationLabel?"navigation":undefined}
        aria-label={p.navigationLabel||undefined}
        data-doc-skin={skin || undefined}
        data-doc-kind={skin ? kind : undefined}
        data-safe-area={p.safeArea}
        data-reserve-bottom={p.reserveBottom}
        data-md-persistent={p.persistent==="yes"||undefined}
        data-active-motion={activeLink?p.activeMotion:undefined}
        data-pin={c.play ? p.pin || undefined : undefined}
        data-composition={p.composition || undefined}
        data-hover={!design && !c.sequencing ? p.hover : undefined}
        id={p.anchor || undefined}
        data-record={record.id}
        data-layer={id}
        data-widget-owner={c.preview && docs[stack.at(-1)!]?.kind==="widget" ? stack.at(-1) : undefined}
        data-canvas-link={design && href || undefined}
        data-canvas-source={design && (locked==="header" || locked==="footer") ? n.id : undefined}
        data-source-layer={c.preview && locked ? n.id : undefined}
        onClickCapture={!design&&n.type==="Button"&&p.clickNotice?()=>{const notice=readNotice(p.clickNotice);if(notice)notify(notice)}:undefined}
        data-tracking-id={n.type==="Button" ? p.trackingId || undefined : undefined}
        {...edit}
      >
        {kind === "Header" && !design && (!c.preview || c.open) && (
          <DocsMenu page={c.page} siteId={c.siteId} preview={!!c.preview} />
        )}
        {design && editing ? (
          <CanvasText
            initial={p.text}
            finish={(text) => {
              write(false)
              if (text !== undefined && text !== p.text)
                c.edit?.(id, docs[p.record] || record, text)
            }}
          />
        ) : c.inline &&
          p.text !== undefined &&
          !n.bind.text &&
          (!locked || p.expose) &&
          ["Text", "Quote", "Heading", "Button"].includes(n.type) ? (
          <InlineField
            value={p.text}
            commit={(text) => c.inline!(locked || id, locked ? n.id : "text", text)}
          />
        ) : (
          content()
        )}
        {boxLink&&!design&&link(null)}
        {p.caption && ["Image", "Audio", "Video"].includes(n.type) && (
          <span className="md-caption">{p.caption}</span>
        )}
      </div>)}
    </>
  )
}
function DocsMenu({ page, siteId, preview }: { page: Doc; siteId: string; preview: boolean }) {
  const sidebar = walk(page.nodes).find(b => b.p.component === "GuideNavigation")
  return sidebar ? <GuidePart drawer p={sidebar.p} page={page} siteId={siteId} editing={false} preview={preview} /> : null
}
function Navigation({
  labels,
  editable,
  commit,
}: {
  labels: Dict
  editable: boolean
  commit: (pageId: string, text: string) => void
}) {
  const { docs, design, preview, open } = useContext(Context)
  const [active, editLabel] = useState("")
  const [expanded, set] = useState(false)
  const items = Object.values(docs)
    .filter((d) => d.data.nav === "yes")
    .sort(byOrder)
  function a(d: Doc, label = labels["nav_" + d.id] || d.title) {
    return (
      <a
        key={d.id}
        onClickCapture={e=>{if(!preview&&!design)e.currentTarget.href=withQuery(pathOf(d,docs),docs)}}
        href={pathOf(d, docs)}
        draggable={editable ? false : undefined}
        title={editable ? "Double-click to edit label" : undefined}
        onDoubleClick={
          editable
            ? (e) => {
                e.preventDefault()
                e.stopPropagation()
                editLabel(d.id)
              }
            : undefined
        }
        onClick={(e) => {
          if (design || preview) {
            e.preventDefault()
            if (!design) open?.(d.id)
          }
        }}
      >
        {editable && active === d.id ? (
          <CanvasText
            initial={label}
            finish={(value) => {
              editLabel("")
              const text = value?.replace(/\s+/g, " ").trim()
              if (text && text !== label) commit(d.id, text)
            }}
          />
        ) : (
          label
        )}
      </a>
    )
  }
  return (
    <nav>
      {a(docs.home, labels.text)}
      <button aria-expanded={expanded} aria-label="Menu" onClick={() => set((v) => !v)}>
        ☰
      </button>
      <div className={expanded ? "expanded" : ""}>
        {items
          .filter((d) => d.id !== "home" && !d.data.parent)
          .map((d) => (
            <React.Fragment key={d.id}>
              {a(d)}
              {items.some((i) => i.data.parent === d.id) && (
                <details>
                  <summary>More</summary>
                  {items.filter((i) => i.data.parent === d.id).map((i) => a(i))}
                </details>
              )}
            </React.Fragment>
          ))}
      </div>
    </nav>
  )
}
function Results({ n, p, record, stack, locked }: Render & { n: Block; p: Dict }) {
  const { docs, design, preview } = useContext(Context)
  const StoreChoice = design || preview ? BuilderSelect : "select"
  const [q, set] = useState(""),
    [page, go] = useState(0)
  const size = Math.max(1, Number(p.limit) || 9)
  const [facets, filter] = useState<Dict>({})
  const articles = p.source === "article"
  const records = Object.values(docs).filter(
    (d) =>
      (d.kind === p.source || d.data.collection === p.source) &&
      d.id !== record.id &&
      (!p.filter || d.data[p.filter] === p.equals),
  )
  const items = articles
    ? queryArticles(records, q, facets, p.sort)
    : records
        .filter((d) =>
          [d.title, ...Object.values(d.data)].join(" ").toLowerCase().includes(q.toLowerCase()),
        )
        .sort((a, b) =>
          p.sort === "Title"
            ? a.title.localeCompare(b.title)
            : (b.data.date || "").localeCompare(a.data.date || ""),
        )
  if (p.firstSlugs && !q && !Object.values(facets).some(Boolean)) {
    const order = new Map(p.firstSlugs.split(",").map((slug,i)=>[slug,i]))
    items.sort((a,b)=>(order.get(a.slug)??order.size)-(order.get(b.slug)??order.size))
  }
  const last = Math.max(0, Math.ceil(items.length / size) - 1)
  const current = Math.min(page, last)
  const infinite = p.pagination === "scroll" && !design
  const filtered = !!q || Object.values(facets).some(Boolean)
  return (
    <>
      {articles && p.search === "yes" && (
        <div className="md-post-search">
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles…"
            value={q}
            onChange={(e) => {
              set(e.target.value)
              go(0)
            }}
          />
          {["category", "tags", "author"].map((key, i) => {
            const options = [
              ...new Set(
                records
                  .flatMap((d) =>
                    key === "tags" || key === "category" ? articleTags(d.data[key]) : [d.data[key]],
                  )
                  .filter(Boolean),
              ),
            ].sort()
            const label = ["All categories", "All tags", "All authors"][i]
            return (
              options.length > 0 && (
                <StoreChoice
                  key={key}
                  aria-label={label}
                  value={facets[key] || ""}
                  onChange={(e) => {
                    filter({ ...facets, [key]: e.target.value })
                    go(0)
                  }}
                >
                  <option value="">{label}</option>
                  {options.map((val) => (
                    <option key={val}>{val}</option>
                  ))}
                </StoreChoice>
              )
            )
          })}
          {filtered && (
            <button
              type="button"
              onClick={() => {
                set("")
                filter({})
                go(0)
              }}
            >
              Clear filters
            </button>
          )}
          <small role="status">
            {items.length} {items.length === 1 ? "article" : "articles"}
          </small>
        </div>
      )}
      {!articles && p.search === "yes" && (
        <input
          type="search"
          placeholder="Search…"
          aria-label="Search"
          value={q}
          onChange={(e) => {
            set(e.target.value)
            go(0)
          }}
        />
      )}
      {!articles && p.search === "yes" && (
        <div className="md-tabs">
          {[
            ...new Set(
              Object.values(docs)
                .filter((d) => d.kind === p.source || d.data.collection === p.source)
                .flatMap((d) => [d.data.category, d.data.author])
                .filter(Boolean),
            ),
          ]
            .slice(0, 20)
            .map((label) => (
              <button
                key={label}
                aria-pressed={q === label}
                onClick={() => {
                  set(q === label ? "" : label)
                  go(0)
                }}
              >
                {label}
              </button>
            ))}
        </div>
      )}
      <div className={p.resultClass || "md-results"}>
        {items.slice(infinite ? 0 : current * size, (current + 1) * size).map((d) => (
          <div key={d.id}>
            {stack.includes(n.id) ? null : (
              <Blocks nodes={n.children} record={d} stack={[...stack, n.id]} locked={locked} />
            )}
          </div>
        ))}
        {infinite && current < last && <MoreResults more={()=>go(current+1)} />}
      </div>
      {!items.length &&
        (design ? (
          <Blocks nodes={n.children} record={record} stack={stack} locked={locked} />
        ) : (
          p.empty || "No results"
        ))}
      {!infinite && items.length > size && (
        <div className="md-tabs">
          <button disabled={!current} onClick={() => go(current - 1)}>
            Previous
          </button>
          <span aria-live="polite">
            {current + 1} / {last + 1}
          </span>
          <button disabled={current >= last} onClick={() => go(current + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  )
}
function Inquiry({ id, text, config }: { id: string; text: string; config: Dict }) {
  const { siteId, preview, design } = useContext(Context)
  const [state, set] = useState("")
  return (
    <form
      id="contact" className="md-inquiry" data-tracking-id={config.trackingId||undefined}
      style={{"--form-radius":(config.formRadius||"8")+"px","--form-accent":config.formAccent||"var(--accent)","--form-font":config.formFont||"inherit"} as React.CSSProperties}
      onSubmit={async (e) => {
        e.preventDefault()
        const form = e.currentTarget
        const values=Object.fromEntries(new FormData(form))
        try{validateAnswers(config,values)}catch(e){return set((e as Error).message)}
        if (preview || design || siteId==="export") {
          const notice=readNotice(config.successNotice)
          if(!design&&notice)notify({...notice,target:"Preview only · "+notice.target})
          return set("Preview only · "+(config.success||"Message received."))
        }
        set("Sending…")
        try {
          const res = await fetch("/api/studio/" + siteId, {
            method: "POST",
            body: JSON.stringify({ op: "form", id, ...values }),
          })
          if (!res.ok) throw Error()
          form.dispatchEvent(new Event("prototype:form-success",{bubbles:true}))
          form.reset()
          const notice=readNotice(config.successNotice)
          if(notice)notify(notice)
          set(config.success || "Message received.")
        } catch {
          const notice=readNotice(config.errorNotice)
          if(notice)notify(notice)
          set(config.failure || "Could not send. Please try again.")
        }
      }}
    >
      {formFields(config).map(f=>{
        const common={name:f.id,required:f.required,placeholder:f.placeholder,maxLength:fieldLimit(f)}
        const label=<span>{f.label||f.kind}{f.required&&<b aria-hidden="true"> *</b>}</span>
        return <label key={f.id} className={f.half?"md-half":""} data-kind={f.kind}>
          {f.kind!=="checkbox"&&label}
          {f.kind==="select"?<select name={f.id} required={f.required} defaultValue=""><option value="">{f.placeholder||"Choose…"}</option>{choices(f).map((v,i)=><option key={i}>{v}</option>)}</select>:
          f.kind==="textarea"?<textarea {...common} rows={4} minLength={f.id==="message"?minimum(config):undefined}/>:
          f.kind==="checkbox"?<><input name={f.id} type="checkbox" required={f.required} value="yes"/>{label}</>:
          <input {...common} type={f.kind} step={f.kind==="number"?"any":undefined}/>}
        </label>
      })}
      <input hidden name="company_url" autoComplete="off" />
      <button className="md-button" disabled={state === "Sending…"}>
        {text||"Send message"}
      </button>
      {state&&<output role="status">{state}</output>}
    </form>
  )
}

function withQuery(href:string,docs:Library){
  if(docs.site.data.preserveQuery!=="yes"||!href.startsWith("/")||href.startsWith("//"))return href
  const destination=new URL(href,location.href)
  if(destination.origin!==location.origin)return href
  for(const [key,value] of new URLSearchParams(location.search)){
    if(!destination.searchParams.has(key))destination.searchParams.set(key,value)
  }
  return destination.href
}
