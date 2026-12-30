"use client"
import dynamic from "next/dynamic"
import {cardSection,enablePanels,hasPanels,newPanel,panelKind} from "./panelLayers"
import { VisualEditorGate } from "./VisualEditorGate"
import {uid as canvasTabId} from "./model"
import {CanvasViewport, useCanvasCamera} from "./useCanvasCamera"
import {LayerTest} from "./LayerTest"
import {LiveCanvas} from "./LiveCanvas"
import {CanvasNavigation,type Entry} from "./CanvasNavigation"
import {LayoutTool,Rotation,layoutKey,drawLayout,type Tool} from "./LayoutTool"
import {CanvasSelection,LayerHandles,marquee,targets} from "./CanvasSelection"
import {snapAxis} from "./canvasSnap"
import {CanvasMenu,type CanvasCommand} from "./CanvasMenu"
import {InstalledTemplates} from "./InstalledTemplates"
import {createDocsPage, docsPage} from "./docsTemplate"
import {installedPages} from "./installedPages"
import { StudioNotice } from "./StudioNotice"
import { toast } from "sonner"
import { BuilderSelect } from "./BuilderSelect"
import { matchingLayers, selectionRoots, removeLayers, duplicateLayers } from "./layerSelection"
import { place, pointerPlacement, trackInsertion, treePlacement } from "./trackInsertion"
import { SiteMedia } from "./SiteMedia"
import { AssetShelf } from "./AssetShelf"
import {connectOverlay,overlayEvent,linkedOverlays,editingOverlay} from "./overlayLinks"
import {noticeTarget} from "./notificationTarget"
import { library } from "./BlockLibrary"
import { WorkspaceSelect } from "./WorkspaceSelect"
import { useEditDialog } from "./EditDialog"
import { PrototypeLogo } from "@/builder/PrototypeLogo"
import React, { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Database,
  Eye,
  FileText,
  Frame,
  GripVertical,
  Layers,
  Monitor,
  MousePointer2,
  Palette,
  Plus,
  Redo2,
  ShoppingBag,
  Smartphone,
  SquarePen,
  Tablet,
  Undo2,
  Film,
  X,
  Blocks,
  History,
  Settings2,
  Maximize2,
  Hand,
} from "lucide-react"
import {
  groupWidget,
  widgetLayers,
  byOrder,
  copy,
  devices,
  containers,
  doc,
  effective,
  find,
  layout,
  move,
  node,
  parent,
  pathOf,
  releaseMap,
  types,
  walk,
  type Block,
  type Device,
  type Dict,
  type Doc,
  type Kind,
  type Library,
  type Patch,
  type Type,
  type Workspace,
} from "./model"
import { articleIndex, articleStats } from "./blog"
import { BucketButton, mediaBlock } from "./MediaBucket"
import { WritingSurface, WritingShortcuts } from "./WritingSurface"
import { WriterSidebar } from "./WriterSidebar"
import { ensureBlog, storePages, makeBlock, newDoc } from "./starters"
import WebsiteSetup from "./WebsiteSetup"
import {BuilderTour,StudioGuide} from "./BuilderTour"
import {usePreferences} from "./Preferences"
import { StudioEntrance } from "./BuilderLoader"
import { useDocumentActions } from "./useDocumentActions"
import { Field, Inspector, Settings } from "./controls"
import { Prose } from "./writing"
import {
  Play,
  Focus,
  Type as TypeIcon,
  Triangle,
  Trash2,
  House,
  ArrowUpRight,
  Search,
  Image as ImageIcon,
  PanelTop,
  Minus,
  ZoomIn,
} from "lucide-react"
import { PublishPanel, StudioDialog, VersionPanel } from "./StudioDialog"
import { TeamAccess } from "./TeamAccess"
import { canvasLink, canvasDestination } from "./canvasLink"
import {guideFields} from "./guideLayout"
import {guideTools,insertGuideBlock} from "./guideBlocks"
import { CanvasSheet } from "./CanvasSheet"
import { Sheet, dropZone } from "./view"
import { request, useWorkspace } from "./useWorkspace"
import { WriterTools, writingBlock, shortcutKey } from "./WriterTools"
import { widgetUsage } from "./widgetUsage"
import { hasVisualCanvas, demoDocument, studioPath, studios, type StudioName } from "./studios"
import { useStudioNavigation, changeView } from "./navigation"
import { type WorkspaceAccount } from "./WorkspaceFrame"
import { ArticleBlocks } from "./ArticleBlocks"
import { ArticlePanel } from "./ArticlePanel"
import { initialSelection } from "./showcase"
import {
  PanelRight,
  EllipsisVertical,
  LockKeyhole,
  ListTree,
  GitBranch,
  MessageCircle,
  Moon,
  Sun,
  Box,
  Link2,
  Columns2,
} from "lucide-react"
import "./studio.css"
import "./studio-next.css"
import "./studio-motion.css"
import "./studio-dialog.css"
import "./visual-inspector.css"
import "./writer-sidebar.css"

// Keep optional workspaces and dialogs out of the initial canvas bundle.
const ProjectStudio = dynamic(() => import("./ProjectStudio"))
const SitePreview = dynamic(() => import("./SitePreview"))
const ProjectPanel = dynamic(() => import("./ProjectPanel").then((m) => m.ProjectPanel))
const AgentStudio = dynamic(() => import("./AgentStudio").then((m) => m.AgentStudio))
const AnimationStudio = dynamic(() => import("./AnimationStudio"))
const InsertLibrary = dynamic(() => import("./InsertLibrary").then((m) => m.InsertLibrary))
const MotionCanvas = dynamic(() => import("./MotionPanel").then((m) => m.MotionCanvas))
const MotionPanel = dynamic(() => import("./MotionPanel").then((m) => m.MotionPanel))

export function download(name: string, data: string) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([data]))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const icons = [Monitor, Tablet, Smartphone]
const writeTypes: Type[] = [
  "Text",
  "Heading",
  "Image",
  "Button",
  "Quote",
  "List",
  "Table",
  "Audio",
  "Shortcode",
  "Video",
  "Divider",
]
const panels = ["Pages", "Layers", "Assets"]
type StudioProps = {
  market?: {revision:number; unpublished:boolean}
  siteId: string
  pageId: string
  initial: Workspace | null
  account?: WorkspaceAccount
  title: string
  preferred: string
  website?: string
  members?: { name: string | null; image: string | null }[]
  owner?: boolean
}
export default function Studio(props: StudioProps) {
  const workspace = useWorkspace(props.siteId, props.initial, props.market?.revision)
  const tour = useState<number|null>(null)
  const [tab]=useState(()=>canvasTabId())
  const [following,follow]=useState("")
  const motionMode = useState(false)
  const browsing = useState(false)
  const nav = useStudioNavigation(props.siteId, workspace.beforeLeave)
  const navigation = props.market ? {...nav,returnTo:"/dashboard/marketplace?mine=1",returnLabel:"My templates"} : nav
  const visual = hasVisualCanvas(navigation.studio, navigation.hub)
  useEffect(()=>{if(!visual)follow("")},[visual])
  const editor = (
    <>
      {workspace.w && visual && <StudioEntrance />}
      <EditorView
        key={navigation.path}
        {...props}
        workspace={workspace} {...{tab,following,follow}}
        navigation={navigation}
        tour={tour}
        motionMode={motionMode}
        browsing={browsing}
      />
    </>
  )
  return visual ? (
    <VisualEditorGate back={navigation.returnTo} onBack={() => navigation.visit(navigation.returnTo)}>
      {editor}
    </VisualEditorGate>
  ) : editor
}

function EditorView({
  market,
  siteId,
  pageId: entry,
  title: initialTitle,
  preferred,
  website,
  members: initialMembers = [],
  owner = true,
  account,
  workspace,tab,following,follow,
  navigation,
  tour: [tourStep,setTourStep],
  motionMode: [motionTab, showMotion],
  browsing,
}: StudioProps & {
  tab:string;following:string;follow:(id:string)=>void
  tour: [number|null,(value:number)=>void]
  motionMode: [boolean, (value: boolean) => void]
  browsing: [boolean, (value: boolean) => void]
  workspace: ReturnType<typeof useWorkspace>
  navigation: ReturnType<typeof useStudioNavigation>
}) {
  const {
    url,
    w,
    docs,
    change,
    undo,
    redo,
    travel,
    status,
    issue,
    warn,
    apply,
    save,
    beforeLeave,
  } = workspace
  const { studio, hub, id, visit, followLink, returnTo, returnLabel, query: params } = navigation
  const avatars=useRef<HTMLDivElement>(null)
  const visual = hasVisualCanvas(studio, hub)
  const write = studio === "articles"
  const [fieldEditor, showFields] = useState(false)
  const pageId =
    id && Object.hasOwn(docs, id) ? id : siteId === "try" ? demoDocument(studio) : id ? entry : "home"
  const initialPanel = params.get("panel") || undefined
  const review = useRef(false)
  useEffect(() => {
    if (hub && w && owner && params.get("review") === "1" && !review.current) {
      review.current = true
      changeView({ review: "" }, true)
      const edit = params.get("edit")
      release(edit && Object.hasOwn(docs, edit) ? edit : "")
    }
  }, [hub, owner, params, w])
  const [articleTour,replayArticleTour]=useState(0)
  const {lang:tourLanguage,dark:workspaceDark}=usePreferences()
  const [renamed,renameProject]=useState<string>()
  const title=renamed||initialTitle
  const [activeB,setActiveB]=useState("")
  const [layerTest,setLayerTest]=useState("")
  const [projectPanel,setProjectPanel]=useState("")
  useEffect(()=>{
    function readPanel(){
      setProjectPanel(visual && ["#settings","#analytics"].includes(location.hash)?location.hash.slice(1):"")
    }
    readPanel()
    window.addEventListener("hashchange",readPanel)
    return ()=>window.removeEventListener("hashchange",readPanel)
  },[studio,visual])
  function showPanel(name:string,token=""){
    setLayerTest(token)
    window.history.replaceState(window.history.state,"",location.pathname+location.search+(name?"#"+name:""))
    setProjectPanel(name)
  }
  const local = siteId === "try" || !!market
  const updateLabel = market?.unpublished ? "Save template" : "Update template"
  const back = market ? returnTo : local ? "/prototype" : "/dashboard/" + siteId
  const [members, setMembers] = useState(initialMembers)
  const [timeline, setTimeline] = useState(false)
  const [replayMotion, replay] = useState(0)
  const [noticeEditor, openNoticeEditor] = useState({id:"",version:0})
  const [contentTab, showContent] = useState(false)
  const { confirmation, deleteDocument } = useDocumentActions(docs, w, change)
  const { ask, inputDialog } = useEditDialog()
  const [dim, tone] = useState(false)
  const [solo, isolate] = useState(false),
    [hand, hold] = useState(false)
  const [renaming, renameLayer] = useState("")
  const [hiddenMatches, hideMatches] = useState<string[]>([])
  const [search, searchLayers] = useState("")
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    const close = (e: Event) =>
      document.querySelectorAll<HTMLDetailsElement>("details.fr-menu[open]").forEach((m) => {
        if (e instanceof KeyboardEvent ? e.key === "Escape" : !m.contains(e.target as Node))
          m.open = false
      })
    window.addEventListener("pointerdown", close)
    window.addEventListener("keydown", close)
    return () => {
      window.removeEventListener("pointerdown", close)
      window.removeEventListener("keydown", close)
    }
  }, [])
  const [styles, copyStyles] = useState<Block["styles"]>()
  const [fields, toggleFields] = useState<string[]>([])
  const [writerFocus, focusWriter] = useState<{
    id: string
    slash?: boolean
    edge?: "start" | "end"
  }>()
  React.useLayoutEffect(() => {
    if (!writerFocus) return
    const input = document.querySelector<HTMLElement>(
      '[data-write="' + writerFocus.id + '"] :is([contenteditable=true],textarea,input)',
    )
    input?.focus()
    if (input?.isContentEditable && writerFocus.edge) {
      const range = document.createRange()
      range.selectNodeContents(input)
      range.collapse(writerFocus.edge === "start")
      const s = window.getSelection()
      s?.removeAllRanges()
      s?.addRange(range)
    }
    if (writerFocus.slash) {
      const frame = requestAnimationFrame(() =>
        input?.dispatchEvent(new CustomEvent("writer-slash", { bubbles: true })),
      )
      return () => cancelAnimationFrame(frame)
    }
  }, [writerFocus])
  const [writerPanel, setWriterPanel] = useState<"insert" | "list">("insert")
  function toggleWriter(mode: "insert" | "list") {
    const opening = !outline || writerPanel !== mode
    setOutline(opening)
    setWriterPanel(mode)
    if (opening && innerWidth < 761) setSettings(false)
  }
  const [outline, setOutline] = useState(false),
    [settings, setSettings] = useState(true),
    [post, setPost] = useState(
      () => !write || !docs[pageId]?.nodes.some((x) => x.type === "Widget" || x.type === "Section"),
    )
  useEffect(() => {
    if (innerWidth < 761) setSettings(false)
  }, [])
  const [multi, mark] = useState<string[]>([])
  const [selected, setSelected] = useState(
    () => initialSelection(docs[pageId]?.nodes || docs.home?.nodes || [], write)?.id || "",
  )
  const select = React.useCallback((id: string) => {
    mark(previous => previous.length ? [] : previous)
    setSelected(id)
  }, [])
  const [device, resize] = useState<Device>("desktop"),
    [widths, setWidths] = useState([1200, 900, 390]),
    [pan, setPan] = useState(false)
  const [panel, shelf] = useState(initialPanel || "Layers"),
    [actions, interact] = useState(false),
    [modal, dialog] = useState(""),
    [busy, wait] = useState(false)
  const [returnPublish, restorePublish] = useState(false)
  const [publishTarget, targetRelease] = useState("")
  const [ids, pick] = useState<string[]>([]),
    [live, publicDocs] = useState<Library>({}),
    [preview, display] = useState<Library | null>(() => params.get("preview") === "1" && docs[pageId] ? docs : null),
    [viewId, show] = useState(pageId)
  const [bucketVersion, refreshMedia] = useState(0)
  useEffect(() => {
    const refresh = () => refreshMedia((v) => v + 1)
    window.addEventListener("bucket-changed", refresh)
    return () => window.removeEventListener("bucket-changed", refresh)
  }, [])
  const [history, versions] = useState<
      { id: string; kind: string; label: string; createdAt: string }[]
    >([]),
    [assets, files] = useState<{ id: string; name: string; url?: string; alt?: string }[]>([]),
    [siteMediaOpen, setSiteMediaOpen] = useState(false)
  useEffect(() => {
    if (local || (panel !== "Assets" && !(write && outline && writerPanel === "insert"))) return
    let active = true
    request(url + "?get=assets")
      .then((list) => {
        if (active) files(list)
      })
      .catch((error) => {
        if (active) warn(error.message)
      })
    return () => {
      active = false
    }
  }, [url, panel, local, warn, write, outline, writerPanel, bucketVersion])
  const [fold, collapse] = useState<Dict>({}),
    [query, filter] = useState(""),
    [area, measure] = useState(800)
  const [previewPreset,previewGuide]=useState("")
  const guidePanel = useRef<HTMLDetailsElement>(null)
  const measureLayer = useRef<(() => void) | null>(null)
  const stopPlacement=useRef<(() => void)|undefined>(undefined)
  const [dragPage,setDragPage]=useState<Doc>()
  const insertion=useRef<ReturnType<typeof trackInsertion>|undefined>(undefined)
  const canvas = useRef<HTMLDivElement>(null),
    paper = useRef<HTMLDivElement>(null),
    clip = useRef<Block[] | null>(null)
  const d = docs[pageId] || docs.home
  const usages = React.useMemo(() => d?.kind === "widget" ? widgetUsage(docs,d.id) : [], [docs,d])
  const canvasPage = React.useMemo(()=>activeB && d ? {...d,activeB} : d,[d,activeB])
  useEffect(()=>setActiveB(""),[pageId])
  useEffect(() => {
    if (!hub)
      document.title = [d?.title, write ? "Article Editor" : studio === "widgets" ? "Widget Editor" : "Canvas", title, "Prototype"]
        .filter(Boolean)
        .join(" · ")
  }, [d?.title, hub, studio, title, write])
  const publishedUrl =
    d && w && website && w.live[d.id] && w.live[d.id] === w.draft[d.id] && pathOf(d, docs)
      ? website + pathOf(d, docs)
      : ""
  const all = React.useMemo(() => Object.values(docs).sort(byOrder), [docs])
  useEffect(()=>()=>{stopPlacement.current?.();insertion.current?.cancel();insertion.current=undefined},[d?.id,device])
  const layers = React.useMemo(() => canvasPage ? layout(canvasPage, docs) : [], [canvasPage, docs])
  const n = React.useMemo(() => find(layers, selected), [layers, selected])
  const surface = React.useMemo(() => editingOverlay(layers, selected), [layers, selected])
  const stats = write && d ? articleStats(d) : undefined
  const design = !write,
    viewWidth = widths[devices.indexOf(device)],
    fitZoom = Math.min(1, Math.max(0.12, (area * (area > 500 ? 0.8156 : 0.9)) / viewWidth))
  const camera = useCanvasCamera(fitZoom)
  const previousCanvas = useRef<{page:string;view:ReturnType<typeof camera.target>} | null>(null)
  useEffect(()=>{
    if(surface){
      if(!previousCanvas.current) previousCanvas.current={page:d.id,view:camera.target()}
      camera.aim({...camera.target(),x:0,y:0})
    }else if(previousCanvas.current){
      if(previousCanvas.current.page===d?.id)camera.aim(previousCanvas.current.view)
      previousCanvas.current=null
    }
  },[surface?.id,d?.id])
  function fit(k: Device = device) {
    resize(k)
    const w = widths[devices.indexOf(k)]
    camera.aim({x:0,y:0,zoom:Math.min(1,Math.max(0.12,area*(area>500?0.8156:0.9)/w)),auto:true})
  }
  function magnify(ratio: number, clientX?: number, clientY?: number) {
    const bounds = canvas.current?.getBoundingClientRect()
    if (!bounds) return
    const x = (clientX ?? bounds.left + bounds.width / 2) - bounds.left - bounds.width / 2
    const y = (clientY ?? bounds.top + bounds.height / 2) - bounds.top - 54
    const from = camera.target()
    const target = Math.max(0.08, Math.min(4, from.zoom * ratio))
    if (target === from.zoom) return
    const apply = clientX === undefined ? camera.aim : camera.queue
    apply({ x: x - ((x - from.x) * target) / from.zoom, y: y - ((y - from.y) * target) / from.zoom, zoom:target })
  }
  function open(id: string, created?: Doc) {
    const source = created || docs[id]
    if (!source) return
    visit(
      studioPath(
        siteId,
        market ? "builder" : source.kind === "article"
          ? "articles"
          : source.kind === "widget"
            ? "widgets"
            : source.kind === "template"
              ? "theme"
              : "builder",
        id,
      ),
    )
  }
  const sliderGesture = useRef<symbol | undefined>(undefined)
  const update = (fn: (x: Doc) => void, gesture = sliderGesture.current) =>
    change((next) => fn(next[d.id]), d.id, gesture)
  const editor = { docs, d, update, open, url, warn }
  const scene = d?.kind === "site" ? docs.home : d
  function patch(id: string, delta: Patch) {
    update((x) => {
      const item = find(x.nodes, id)
      const target = item || (x.overrides[id] ??= {})
      for (const k of ["p", "bind"] as const)
        if (delta[k]) target[k] = { ...target[k], ...delta[k] }
      if (delta.styles) {
        const styles = (target.styles ??= {})
        for (const key of devices)
          for (const [k, v] of Object.entries(delta.styles[key] || {})) {
            const s = (styles[key] ??= {})
            if (v) s[k] = v
            else delete s[k]
          }
      }
    })
  }
  async function create(kind: Kind, collection = "") {
    const title = await ask("Name this " + kind)
    if (!title?.trim()) return
    const item = newDoc(kind, title, collection)
    if (kind === "item" && docs[collection]?.data.detail) {
      item.data.template = docs[collection].data.detail
      item.nodes = []
    }
    change((next) => {
      next[item.id] = item
      if (kind === "product") storePages(next)
      if (kind === "article") ensureBlog(next)
    })
    open(item.id, item)
  }
  function selectedLayers() {
    if (!n) return []
    return design && multi.length ? selectionRoots(layers, new Set([selected, ...multi])) : [n]
  }
  function selectBatch(blocks: Block[]) {
    select(blocks[0]?.id || "")
    mark(blocks.slice(1).map(block => block.id))
  }
  function duplicateSelection() {
    const blocks = selectedLayers()
    if (!blocks.length) return
    if (blocks.length === 1) return insert(copy(blocks)[0], blocks[0].id)
    const ids = new Set(blocks.map(block => block.id))
    if (blocks.some(block => !find(d.nodes, block.id))) return warn("Edit shared layers in their template.")
    let clones: Block[] = []
    update(x => { clones = duplicateLayers(x.nodes, ids) })
    selectBatch(clones)
  }
  function remove(id?: string) {
    const blocks = id ? [find(d.nodes, id)] : selectedLayers()
    if (!blocks.length || blocks.some(block => !block || !find(d.nodes, block.id)))
      return warn("Change shared layers in their template.")
    if (design && blocks.some(block => block?.p.locked)) return warn("Unlock selected layers before deleting.")
    const ids = new Set(blocks.map(block => block!.id))
    update(x => removeLayers(x.nodes, ids))
    selectBatch([])
  }
  function revealLayer(id: string) {
    requestAnimationFrame(() => {
      const view = canvas.current?.getBoundingClientRect()
      const el = paper.current
        ?.querySelector<HTMLElement>('[data-layer="' + CSS.escape(id) + '"]')
        ?.getBoundingClientRect()
      if (!view || !el) return
      const x =
        el.right < view.left + 12 || el.left > view.right - 12
          ? view.left + (view.width - Math.min(view.width - 56, el.width)) / 2 - el.left
          : 0
      const y =
        el.top > view.bottom - 90 || el.bottom < view.top + 12
          ? view.top + Math.max(42, (view.height - el.height - 36) / 2) - el.top
          : 0
      const viewState = camera.target()
      if (x || y) camera.aim({ ...viewState, x: viewState.x + x, y: viewState.y + y })
    })
  }
  function addPanel(id:string){
    const owner=find(d.nodes,id)
    if(!owner)return warn("Edit this component in its template.")
    const item=newPanel(panelKind(owner)+" "+(owner.children.length+1))
    update(x=>find(x.nodes,id)!.children.push(item))
    select(item.id)
    revealLayer(item.id)
  }
  function upgradePanels(id:string){
    update(x=>{
      const owner=find(x.nodes,id)
      if(owner)enablePanels(owner)
    })
  }
  function insert(b: Block, at?: string, inside = false, rest: Block[] = []) {
    const target = b.p.globalScope ? "" : at || selected
    update((x) => {
      const dest = find(x.nodes, target)
      const group =
        dest && inside && (containers.includes(dest.type) || overlayEvent(dest))
          ? dest.children
          : parent(x.nodes, target)?.children || x.nodes
      const i = group.findIndex((b) => b.id === target)
      group.splice(i < 0 ? group.length : i + 1, 0, b, ...rest)
    })
    selectBatch([b, ...rest])
    if (design) revealLayer(b.id)
    dialog("")
    shelf("Layers")
  }
  function pasteSelection() {
    if (!clip.current?.length) return
    const [first, ...rest] = copy(clip.current)
    insert(first, undefined, false, rest)
  }
  function shift(id: string, by: number) {
    if (find(d.nodes, id)?.p.locked) return warn("Unlock the layer in Layers to move it.")
    update((x) => {
      const par = parent(x.nodes, id),
        list = par?.children || x.nodes
      const i = list.findIndex((b) => b.id === id)
      if (i + by >= 0 && i + by < list.length)
        move(x.nodes, id, par?.id || "", i + by + (by > 0 ? 1 : 0))
    })
  }
  async function widget(n: Block | undefined = find(layers, selected)) {
    if (!n || !find(d.nodes, n.id)) return warn("Choose layers in this document.")
    const name = await ask("Widget name", n.name)
    if (!name) return
    try {
      change((next) => {
        const main = groupWidget(next[d.id], [...new Set([n.id, ...(design ? multi : [])])], name)
        next[main.id] = main
      })
      select("")
      mark([])
      shelf("Widgets")
    } catch (e) {
      warn((e as Error).message)
    }
  }
  function detach() {
    if (!n || !docs[n.p.widget]) return
    const blocks = copy(widgetLayers(docs[n.p.widget], n))
    update((x) => {
      const layer = find(x.nodes, n.id)
      if (layer) Object.assign(layer, node("Stack", {}, {}, blocks, n.name))
    })
    select("")
  }
  function startPlacement(e: React.PointerEvent, block: Block, fresh=false, fromTree=false) {
    const sheet=paper.current, surface=canvas.current
    if(!sheet || !surface || e.button!==0 || !e.isPrimary || (!fresh && block.p.locked))return
    e.preventDefault()
    stopPlacement.current?.()
    stopPlacement.current=pointerPlacement(e.nativeEvent,()=>{
      camera.stop()
      const session = trackInsertion(surface,sheet,d,block,block.name||block.type,setDragPage)
      return fromTree ? treePlacement(d, block, session) : session
    },slot=>{
      update(x=>place(x,slot))
      if (slot.parentId) collapse(prev => ({ ...prev, [slot.parentId]: "" }))
      mark([])
      select(block.id)
      if(fresh)showContent(block.type==="Buy"||!!overlayEvent(block))
    })
  }
  function drag(e: React.DragEvent, id: string) {
    e.dataTransfer.setData("text/plain", id)
    if (design && id.startsWith("new:") && paper.current && canvas.current) {
      // Release the native modal's inert background without unmounting the drag source.
      const picker=e.currentTarget.closest<HTMLDialogElement>('dialog[aria-label="Insert"]')
      if(picker){
        const frame=requestAnimationFrame(()=>picker.close())
        picker.addEventListener("dragend",()=>{
          cancelAnimationFrame(frame)
          dialog("")
        },{once:true})
      }
      const entry=blocks.find(b=>b.key===id.slice(4))
      insertion.current?.cancel()
      if(entry) insertion.current=trackInsertion(canvas.current,paper.current,d,entry.make(),entry.label,setDragPage)
    }
  }
  function drop(e: React.DragEvent, id: string) {
    e.preventDefault()
    e.stopPropagation()
    const key = e.dataTransfer.getData("text/plain"),
      target = find(d.nodes, id)
    if (
      !design &&
      (!target || !d.nodes.includes(target) || !canMove(d.nodes.find((x) => x.id === key)))
    )
      return
    if (!target && id) return warn("Edit this layout in its template.")
    const zone = target ? dropZone(e, target) : "after"
    const inside = design && zone === "inside"
    const after = zone === "after" || zone === "right"
    const par = inside ? target : parent(d.nodes, id)
    const list = par?.children || d.nodes
    const index = inside || !target ? list.length : list.indexOf(target) + (after ? 1 : 0)
    if (key.startsWith("new:")) {
      const b = blocks.find((block) => block.key === key.slice(4))?.make()
      if (b) {
        connectOverlay(b,layers,target)
        update((x) => (par ? find(x.nodes, par.id)!.children : x.nodes).splice(index, 0, b))
        select(b.id)
        showContent(b.type === "Buy"||!!overlayEvent(b))
      }
      return
    }
    const moving = find(d.nodes, key)
    if (!moving || moving.p.locked || moving.p.abOriginal) return
    if (par && find([moving], par.id)) return warn("A layer cannot be moved inside itself.")
    update((x) => move(x.nodes, key, par?.id || "", index))
    if (par) collapse(prev => ({ ...prev, [par.id]: "" }))
    select(key)
  }
  async function edit(id: string, record: Doc = d, typed?: string) {
    const item = find(layers, id)
    if (!item) return
    const key = item.type === "Image" ? "src" : "text",
      bound = item.bind[key]
    if (bound) {
      const [field, relation] = bound.split(".")
      const source = relation ? docs[record.data[field]] : record
      const k = relation || field
      if (!source || k === "url" || k === "formattedPrice")
        return warn("Open the linked record to change this value.")
      const v =
        typed ??
        (await ask(
          bound,
          k === "title" ? source.title : k === "slug" ? source.slug : source.data[k],
        ))
      if (v !== null)
        change((next) => {
          const x = next[source.id]
          if (k === "title") x.title = v
          else if (k === "slug") x.slug = v
          else x.data[k] = v
        }, source.id)
    } else if (key in item.p) {
      const v = typed ?? (await ask(item.name, item.p[key]))
      if (v !== null) patch(id, { p: { [key]: v } })
    }
  }
  const [tool,setTool]=useState<Tool>()
  function chooseTool(next:Tool){
    setPan(false)
    setTool(next)
  }
  useEffect(()=>setTool(undefined),[pageId,device,preview,modal,motionTab,timeline])
  const [menu, setMenu] = useState<{ x: number; y: number; layer: boolean; title: string; href?: string } | null>(
    null,
  )
  const [snapping, setSnapping] = useState(true)
  const guideX = useRef<HTMLElement>(null)
  const guideY = useRef<HTMLElement>(null)
  function showGuides(x?: number, y?: number) {
    if (guideX.current) {
      guideX.current.hidden = x === undefined
      if (x !== undefined) guideX.current.style.left = x + "px"
    }
    if (guideY.current) {
      guideY.current.hidden = y === undefined
      if (y !== undefined) guideY.current.style.top = y + "px"
    }
  }
  const builderActive =
    design && !hub && !preview && !modal && !timeline && !motionTab && visual
  function toggleSnap() {
    setSnapping(!snapping)
    toast(snapping ? "Snapping off" : "Snapping on", { id: "canvas-snap" })
  }
  function commands(): CanvasCommand[] {
    const actions: CanvasCommand[] = []
    const dest = menu?.href && canvasDestination(menu.href, docs)
    if (dest) actions.push(["Navigate", "", () => {
      if (dest.external) {
        window.open(dest.external, "_blank", "noopener,noreferrer")
        return
      }
      if (dest.page && dest.page !== d.id) open(dest.page)
      else if (dest.hash) paper.current?.querySelector("#" + CSS.escape(dest.hash))?.scrollIntoView({block:"center"})
    }])
    if (menu?.layer && n) {
      if (n.type === "Widget" && docs[n.p.widget]?.kind === "widget")
        actions.push(["Edit widget", "", () => open(n.p.widget)])
      const current=effective(n,device)
      const group=parent(layers,n.id)
      if(group)actions.push(["Select parent","",()=>{select(group.id);mark([])}])
      actions.push(["Select siblings","⌘/Ctrl A",()=>mark((group?.children||layers).filter(b=>b.id!==n.id).map(b=>b.id))])
      if(multi.length){
        const ids=new Set([n.id,...multi])
        actions.push(["Clear selection","Esc",()=>{mark([]);select("")}],
          ["Hide selected ("+ids.size+")","",()=>{
            update(x=>{for(const id of ids){
              const b=find(x.nodes,id)
              if(b)b.styles={...b.styles,[device]:{...b.styles?.[device],visibility:"hidden"}}
            }})
            mark([])
          }])
      }
      actions.push([current.visibility==="hidden"?"Show":"Hide","",()=>patch(n.id,{styles:{[device]:{visibility:current.visibility==="hidden"?"visible":"hidden"}}})],
        [current.overflow==="hidden"?"Show overflow":"Clip overflow","",()=>patch(n.id,{styles:{[device]:{overflow:current.overflow==="hidden"?"visible":"hidden"}}})])

      actions.push(
        [
          "Copy",
          "⌘/Ctrl C",
          () => {
            clip.current = selectedLayers()
          },
        ],
        ["Duplicate", "⌘/Ctrl D", () => duplicateSelection()],
      )
      if (find(d.nodes, n.id))
        actions.push(
          [n.p.locked ? "Unlock position" : "Lock position", "", () => patch(n.id, {p:{locked:n.p.locked ? "" : "yes"}})],
          [
            "Rename",
            "F2",
            () => {
              shelf("Layers")
              searchLayers("")
              renameLayer(n.id)
            },
          ],
          [
            "Cut",
            "⌘/Ctrl X",
            () => {
              clip.current = selectedLayers()
              remove()
            },
          ],
          ["Move up", "[", () => shift(n.id, -1)],
          ["Move down", "]", () => shift(n.id, 1)],
          ["Create widget", "", () => void widget(n)],
          ["Delete", "Del", () => remove()],
        )
    }
    if (clip.current) actions.push(["Paste", "⌘/Ctrl V", () => pasteSelection()])
    if (menu?.title === "Sidebar")
      actions.push(
        ...["Pages", "Layers", "Assets"].map((p): CanvasCommand => [p, "", () => shelf(p)]),
      )
    actions.push(
      ["Insert block", "I", () => dialog("Insert")],
      ["Add stack","",()=>insert(makeBlock("Stack"),selected,true)],
      ["Add section","",()=>insert(makeBlock("Section"),selected,true)],
      ["Fit viewport", "Shift 1", () => fit()],
      [snapping ? "Disable snapping" : "Enable snapping", "⇧S", toggleSnap],
      [
        solo ? "All breakpoints" : "Focus mode",
        "⇧F",
        () => {
          isolate(!solo)
          fit()
        },
      ],
      ["Preview", "⌘/Ctrl P", () => previewSite(docs)],
      ["Save draft", "⌘/Ctrl S", () => void saveDraft().catch(() => {})],
    )
    return actions
  }
  function pointer(e: React.PointerEvent, kind: "move" | "resize" | "pan") {
    if (e.button === 2 || (kind !== "pan" && n?.p.locked)) return
    e.preventDefault()
    const startX = e.clientX,
      startY = e.clientY
    camera.stop()
    const start = camera.target()
    const factor = start.zoom
    const el = kind === "pan" ? null : paper.current?.querySelector<HTMLElement>('[data-layer="' + selected + '"]')
    const orig = el && { w: el.offsetWidth, h: el.offsetHeight, x: el.offsetLeft, y: el.offsetTop }
    const rect = el?.getBoundingClientRect(),
      sheet = paper.current?.getBoundingClientRect()
    const frame = canvas.current?.getBoundingClientRect()
    const lines=sheet&&el&&paper.current&&kind!=="pan"?targets(paper.current,el,sheet):undefined
    const initial = el?.style.cssText
    let changed = false
    const px = (value: number) => Math.round(value * 100) / 100 + "px"
    let pending: PointerEvent | undefined
    let frameId: number | undefined
    function track(ev: PointerEvent) {
      if (ev.pointerId !== e.pointerId) return
      if (kind === "pan") return apply(ev)
      pending = ev
      if (frameId === undefined) frameId = requestAnimationFrame(flush)
    }
    function flush() {
      frameId = undefined
      if (pending) apply(pending)
      pending = undefined
    }
    function apply(ev: PointerEvent) {
      let dx = ev.clientX - startX,
        dy = ev.clientY - startY
      if (!changed && Math.hypot(dx, dy) < 3) return
      changed = true
      if (kind === "pan") {
        camera.queue({ ...start, x: start.x + dx, y: start.y + dy })
        return
      }
      if (!orig || !el || !sheet || !rect || !frame) return
      if (!el.hasAttribute("data-live-drag")) el.setAttribute("data-live-drag","")
      const resize = kind === "resize",
        lock = ev.shiftKey && !resize
      const fixedX = lock && Math.abs(dx) < Math.abs(dy),
        fixedY = lock && !fixedX
      if (fixedX) dx = 0
      if (fixedY) dy = 0
      const enabled = snapping && !ev.altKey
      const x = snapAxis(
        rect.left - sheet.left + dx,
        rect.width,
        sheet.width,
        resize,
        enabled && !fixedX,lines?.x,
      )
      const y = snapAxis(
        rect.top - sheet.top + dy,
        rect.height,
        sheet.height,
        resize,
        enabled && !fixedY,lines?.y,
      )
      showGuides(
        x.guide === undefined ? undefined : sheet.left - frame.left + x.guide,
        y.guide === undefined ? undefined : sheet.top - frame.top + y.guide,
      )
      const tx = (dx + x.delta) / factor,
        ty = (dy + y.delta) / factor
      if (resize)
        Object.assign(el.style, {
          width: px(Math.max(20, orig.w + tx)),
          height: px(Math.max(20, orig.h + ty)),
        })
      else {
        Object.assign(el.style, {
          position: n && effective(n, device).position === "fixed" ? "fixed" : "absolute",
          left: px(orig.x + tx),
          top: px(orig.y + ty),
        })
        const actual = el.getBoundingClientRect()
        el.style.left = px(orig.x + tx + (rect.left + dx + x.delta - actual.left) / factor)
        el.style.top = px(orig.y + ty + (rect.top + dy + y.delta - actual.top) / factor)
      }
      measureLayer.current?.()
    }
    function done(ev: Event) {
      if (ev instanceof PointerEvent && ev.pointerId !== e.pointerId) return
      if (frameId !== undefined) cancelAnimationFrame(frameId)
      if (ev.type === "pointerup") flush()
      window.removeEventListener("pointermove", track)
      window.removeEventListener("pointerup", done)
      window.removeEventListener("pointercancel", done)
      window.removeEventListener("blur", done)
      window.removeEventListener("keydown", cancel, true)
      showGuides()
      if (!changed || kind === "pan" || !el) return
      el.removeAttribute("data-live-drag")
      const { width, height, left, top, position } = el.style
      const released=el.getBoundingClientRect()
      el.style.cssText = initial || ""
      if(ev.type!=="pointerup" && rect && !matchMedia("(prefers-reduced-motion: reduce)").matches){
        el.animate([{translate:(released.left-rect.left)/factor+"px "+(released.top-rect.top)/factor+"px"},{translate:"0px 0px"}],{duration:225,easing:"cubic-bezier(.2,.8,.2,1)",composite:"add"})
      }
      if (ev.type === "pointerup") {
        patch(selected, {
          styles: { [device]: kind === "move" ? { position, left, top } : { width, height } },
        })
        if(builderActive)void save().catch(()=>{})
      } else {
        measureLayer.current?.()
      }
    }
    function cancel(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        done(e)
      } else if (e.key.length === 1 || ["Delete", "Backspace", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.stopPropagation()
      }
    }
    window.addEventListener("keydown", cancel, true)
    window.addEventListener("blur", done)
    window.addEventListener("pointermove", track)
    window.addEventListener("pointerup", done)
    window.addEventListener("pointercancel", done)
  }
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const observer = new ResizeObserver(() => measure(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [design, !!preview, !!d, hub])
  function zoomShortcut(e: KeyboardEvent) {
    return (e.ctrlKey || e.metaKey) && ["+", "=", "-", "_", "0"].includes(e.key)
  }
  // Browser zoom must be cancelled before panels, portals or widgets consume the event.
  React.useLayoutEffect(() => {
    if (!design || hub) return
    const preventZoom = (e: WheelEvent | KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      if ("key" in e && !zoomShortcut(e)) return
      e.preventDefault()
    }
    const preventPinch = (e: Event) => e.preventDefault()
    const capture = { capture: true, passive: false }
    window.addEventListener("wheel", preventZoom, capture)
    window.addEventListener("keydown", preventZoom, capture)
    window.addEventListener("gesturestart", preventPinch, capture)
    window.addEventListener("gesturechange", preventPinch, capture)
    return () => {
      window.removeEventListener("wheel", preventZoom, true)
      window.removeEventListener("keydown", preventZoom, true)
      window.removeEventListener("gesturestart", preventPinch, true)
      window.removeEventListener("gesturechange", preventPinch, true)
    }
  }, [design, hub])
  React.useLayoutEffect(() => {
    const el = canvas.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      if (motionTab) return
      e.preventDefault()
      if (following) camera.stop()
      if (e.ctrlKey || e.metaKey) magnify(Math.exp(-e.deltaY * 0.008), e.clientX, e.clientY)
      else {
        const p = camera.target()
        camera.queue({ ...p,
          x: p.x - (e.shiftKey ? e.deltaY : e.deltaX),
          y: p.y - (e.shiftKey ? 0 : e.deltaY),
        })
      }
    }
    function space(e: KeyboardEvent) {
      if (
        e.code === "Space" &&
        !(e.target as HTMLElement).closest("input,textarea,select,button,[contenteditable]")
      ) {
        e.preventDefault()
        hold(e.type === "keydown")
      }
    }
    const release = () => hold(false)
    const zoomWheel = (e: WheelEvent) => { if (e.ctrlKey || e.metaKey) wheel(e) }
    const panWheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) wheel(e) }
    el.addEventListener("wheel", zoomWheel, { capture: true, passive: false })
    el.addEventListener("wheel", panWheel, { passive: false })
    window.addEventListener("keydown", space)
    window.addEventListener("keyup", space)
    window.addEventListener("blur", release)
    return () => {
      el.removeEventListener("wheel", zoomWheel, true)
      el.removeEventListener("wheel", panWheel)
      window.removeEventListener("keydown", space)
      window.removeEventListener("keyup", space)
      window.removeEventListener("blur", release)
    }
  }, [design, !!preview, !!d, hub, following, motionTab])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (projectPanel) return
      if (
        (e.defaultPrevented && !zoomShortcut(e)) ||
        e.isComposing ||
        menu ||
        (builderActive && document.querySelector(".bt-card")) ||
        document.querySelector("dialog[open], .agent-editor") ||
        (e.target as Element)?.closest?.(".bt-card")
      )
        return
      if (e.key === "Escape") {
        if(tool){setTool(undefined);return}
        if (preview) {
          closePreview()
          return
        }
        dialog("")
        mark([])
        select("")
        return
      }
      if (!d || preview || modal) return
      const mod = e.metaKey || e.ctrlKey,
        k = shortcutKey(e)
      const target = e.target as HTMLElement
      if (
        !(mod && (k === "s" || (k === "z" && target.closest(".fx-panel")))) &&
        target.closest("input,textarea,select,[contenteditable]") &&
        !(target.closest(".ms-rich") && mod && k === "z")
      )
        return
      if (mod && k === "s") {
        e.preventDefault()
        void saveDraft().catch(() => {})
        return
      }
      if (mod && k === "z") {
        e.preventDefault()
        travel(!e.shiftKey)
        return
      }
      if (!design || hub || timeline || motionTab) return
      if (builderActive && !e.altKey) {
        const nextTool=!mod&&layoutKey(k,e.shiftKey)
        if(nextTool){e.preventDefault();chooseTool(nextTool);return}
        if(!mod&&["v","h","i","t"].includes(k))setTool(undefined)
        if (e.key === "F5" || (mod && ["r", "o", "u", "b", "j"].includes(k))) {
          e.preventDefault()
          return
        }
        if (e.key === "?") {
          e.preventDefault()
          setMenu({ x: 12, y: 48, title: "Canvas shortcuts", layer: !!n })
          return
        }
        if (mod && ["=", "+", "-", "0", "p", "y", "x", "c", "v", "d", "f", "a"].includes(k)) {
          e.preventDefault()
          if (k === "p") return previewSite(docs)
          if (k === "0") return fit()
          if (["=", "+", "-"].includes(k)) return magnify(k === "-" ? 0.8 : 1.25)
          if (k === "y") return travel(false)
          if (k === "f") {
            shelf("Layers")
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLInputElement>(
                  ".ms-left input[type=search],.ms-left input[placeholder*='Search']",
                )
                ?.focus(),
            )
            return
          }
          if (k === "a") {
            const list = parent(d.nodes, selected)?.children || d.nodes
            if (list.length) {
              select(list[0].id)
              mark(list.slice(1).map((b) => b.id))
            }
            return
          }
          if (k === "x" && n && find(d.nodes, n.id)) {
            clip.current = selectedLayers()
            remove()
            return
          }
        }
        if (
          !mod &&
          (["s", "i", "f", "v", "h", "t", "f2", "[", "]"].includes(k) ||
            (e.shiftKey && e.code === "Digit1"))
        ) {
          e.preventDefault()
          if (e.repeat) return
          if (e.code === "Digit1") return fit()
          if (k === "s") return toggleSnap()
          if (k === "i") return dialog("Insert")
          if (k === "v" || k === "h") return setPan(k === "h")
          if (k === "t") return insert(makeBlock("Text"), selected, true)
          if (k === "f") {
            isolate(!solo)
            fit()
            return
          }
          if (n && find(d.nodes, n.id)) {
            if (k === "f2") {
              shelf("Layers")
              searchLayers("")
              renameLayer(n.id)
            } else shift(n.id, k === "[" ? -1 : 1)
          }
          return
        }
      }
      if (mod && k === "v" && clip.current) {
        e.preventDefault()
        pasteSelection()
        return
      }
      if (!n) return
      if (mod && k === "c") clip.current = selectedLayers()
      if (mod && k === "d") {
        e.preventDefault()
        duplicateSelection()
      }
      if (k === "delete" || k === "backspace") {
        e.preventDefault()
        remove()
      }
      if (k.startsWith("arrow")) {
        e.preventDefault()
        if (n.p.locked) return warn("Unlock the layer in Layers to move it.")
        const delta = ["arrowdown", "arrowright"].includes(k) ? 1 : -1
        if (
          (builderActive ? e.altKey : e.shiftKey) ||
          ["absolute", "fixed"].includes(effective(n, device).position)
        ) {
          const resizeLayer = builderActive ? e.altKey : e.shiftKey
          const axis = ["arrowleft", "arrowright"].includes(k),
            el = paper.current?.querySelector<HTMLElement>('[data-layer="' + n.id + '"]')
          if (el)
            patch(n.id, {
              styles: {
                [device]: {
                  [resizeLayer ? (axis ? "width" : "height") : axis ? "left" : "top"]:
                    Math.max(
                      resizeLayer ? 20 : -Infinity,
                      (resizeLayer
                        ? axis
                          ? el.offsetWidth
                          : el.offsetHeight
                        : axis
                          ? el.offsetLeft
                          : el.offsetTop) +
                        delta * (builderActive ? (e.shiftKey ? 10 : 1) : 4),
                    ) + "px",
                },
              },
            })
        } else shift(n.id, delta)
      }
    }
    window.addEventListener("keydown", keys)
    return () => window.removeEventListener("keydown", keys)
  })
  async function saveDraft() {
    await save()
    toast.success(local && !market ? "Draft saved in this browser" : "Draft saved", { id: "studio-save" })
  }
  async function run(fn: () => Promise<unknown>) {
    wait(true)
    try {
      await fn()
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait(false)
    }
  }
  function resetExample() {
    if (!confirm("Επαναφορά της τοπικής δοκιμής;")) return
    localStorage.removeItem("prototype:try:1")
    location.reload()
  }
  function historyDialog() {
    if (market) return dialog("Template draft")
    if (local) {
      dialog("Local draft")
      return
    }
    void run(async () => {
      versions(await request(url + "?get=history"))
      dialog("History")
    })
  }
  function release(target = d.id) {
    if (market) return dialog(updateLabel)
    if (local) {
      dialog("Local draft")
      return
    }
    void run(async () => {
      await save()
      const published = await request(url + "?get=live")
      publicDocs(published)
      targetRelease(target)
      const blog =
        docs[target]?.kind === "article" && !articleIndex(published)
          ? articleIndex(docs)
          : undefined
      pick(target ? [target, ...(blog && !published[blog.id] ? [blog.id] : [])] : [])
      dialog("Publish")
    })
  }
  const candidate =
    w && modal === "Publish" ? (ids.length ? releaseMap(docs, w.draft, w.live, ids) : w.live) : {}
  const releaseIds =
    modal === "Publish"
      ? [...new Set([publishTarget, ...Object.keys(docs), ...Object.keys(live)])].filter(Boolean)
      : []
  const required = (id: string) => !ids.includes(id) && candidate[id] !== w?.live[id]
  const result: Library = {}
  if (w)
    for (const [id, rev] of Object.entries(candidate))
      result[id] = (ids.includes(id) || required(id)) && rev === w.draft[id] ? docs[id] : live[id]
  function closePreview() {
    display(null)
    if (returnPublish) dialog("Publish")
  }
  function previewSite(map: Library, id = d.id) {
    restorePublish(modal === "Publish")
    show(map[id] && map[id].kind !== "site" ? id : "home")
    display(map)
    dialog("")
  }
  const [retrying, setRetrying] = useState(false)
  const genericError = /^(internal server error|request failed|failed to fetch)$/i.test(issue)
  const banner = issue && (
    <StudioNotice
      title={workspace.failedSave ? "Changes not saved" : "Action failed"}
      message={!genericError ? issue : workspace.failedSave
        ? "Keep this tab open. Retry saving or download a copy of your draft."
        : "The request failed. Please try again."}
      dismiss={() => warn("")}
      busy={busy}
      retrying={retrying}
      retry={workspace.failedSave ? async () => {
        setRetrying(true)
        try { await run(saveDraft) } finally { setRetrying(false) }
      } : undefined}
      download={() => download("draft.json", JSON.stringify(docs))}
    />
  )
  if (!w || !d)
    return (
      <div className="setup-existing ms-start" data-mode={workspaceDark ? "dark" : "light"} data-ready={ready}>
        {owner ? (
          <WebsiteSetup
            close={() => visit(back)}
            existing={{
              title,
              preferred,
              website,
              start: (starter, style) => apply({ op: "start", starter, ...style }),
            }}
          />
        ) : (
          <section>
            <p>The owner needs to set up this website first.</p>
            <a href={back}>Back to overview</a>
          </section>
        )}
        {banner}
      </div>
    )
  function switchEditor(next: string) {
    document.querySelectorAll<HTMLDetailsElement>(".fr-menu").forEach((m) => {
      m.open = false
    })
    visit(studioPath(siteId, next === "Write" ? "articles" : "builder", d.id))
  }
  if (preview)
    return (
      <SitePreview
        docs={preview}
        start={viewId}
        siteId={siteId}
        width={viewWidth}
        invite={!local&&!returnPublish?()=>{display(null);dialog("Team")}:undefined}
        publish={owner&&!returnPublish?()=>{display(null);release()}:undefined}
        release={returnPublish}
        close={closePreview}
        exportPage={() => {
          const body = document.querySelector(".md-site")?.outerHTML || ""
          const css = Array.from(document.styleSheets)
            .flatMap((s) => {
              try {
                return Array.from(s.cssRules)
                  .filter(
                    (r) => r.cssText.includes(".md-") || /^@keyframes (md-|pt-)/.test(r.cssText),
                  )
                  .map((r) => r.cssText)
              } catch {
                return []
              }
            })
            .join("\n")
          download(
            "page.html",
            '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>' +
              css +
              "</style>" +
              body,
          )
        }}
      />
    )
  const matching = matchingLayers(design ? layers : d?.nodes || [], search)
  function tree(list: Block[], depth = 0): React.ReactNode {
    return list
      .filter(b => !matching || matching.has(b.id))
      .map((b) => {
        const expanded = (matching ? !hiddenMatches.includes(b.id) : fold[b.id] === "") || !!(renaming && find(b.children, renaming))
        return (
        <React.Fragment key={b.id}>
          <div
            data-tree-layer={b.id}
            className={"ms-row " + (selected === b.id || multi.includes(b.id) ? "active" : "")}
            style={{ paddingLeft: "min(" + (22 + depth * 16) + "px, 45%)" }}
            draggable={!design && !b.p.locked && !renaming}
            onPointerDown={e => {
              if (!design || renaming || e.shiftKey || b.p.abOriginal || (e.target as Element).closest("button,input")) return
              const source = find(d.nodes, b.id)
              if (source && !source.p.locked) {
                e.currentTarget.focus({preventScroll: true})
                startPlacement(e, source, false, true)
              }
            }}
            tabIndex={0}
            aria-label={b.name}
            title="Click to select · Double-click to rename · Drag to move"
            onKeyDown={e => {
              if (e.target !== e.currentTarget) return
              if (e.key === "Enter" || e.key === " " || e.key === "F2") {
                e.preventDefault()
                e.stopPropagation()
                select(b.id)
                revealLayer(b.id)
                if (e.key === "F2") renameLayer(b.id)
              }
            }}
            onDragStart={(e) => drag(e, b.id)}
            onDragOver={e => {
              e.preventDefault()
              e.currentTarget.dataset.dropZone = dropZone(e, b)
            }}
            onDragLeave={e => {
              if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) delete e.currentTarget.dataset.dropZone
            }}
            onDrop={e => {
              delete e.currentTarget.dataset.dropZone
              drop(e, b.id)
            }}
            onClick={(e) => {
              if (e.shiftKey && selected)
                mark(multi.includes(b.id) ? multi.filter((x) => x !== b.id) : [...multi, b.id])
              else {
                mark([])
                select(b.id)
                revealLayer(b.id)
              }
            }}
            onDoubleClick={() => renameLayer(b.id)}
          >
            <button
              aria-expanded={b.children.length ? expanded : undefined}
              aria-label={b.children.length ? (expanded ? "Collapse " : "Expand ") + b.name : undefined}
              aria-hidden={!b.children.length}
              tabIndex={b.children.length ? 0 : -1}
              onClick={(e) => {
                e.stopPropagation()
                if (matching) hideMatches(prev => expanded ? [...prev, b.id] : prev.filter(id => id !== b.id))
                else collapse({ ...fold, [b.id]: expanded ? "1" : "" })
              }}
            >
              {b.children.length ? expanded ? <ChevronDown /> : <ChevronRight /> : null}
            </button>
            {b.name === "Logo" ? (
              <Box />
            ) : b.name === "Navigation" ? (
              <Columns2 />
            ) : b.type === "Image" ? (
              <ImageIcon />
            ) : ["Text", "Heading"].includes(b.type) ? (
              <TypeIcon />
            ) : b.type === "Widget" ? (
              <Blocks />
            ) : (containers.includes(b.type) || overlayEvent(b)) ? (
              <PanelTop />
            ) : (
              <FileText />
            )}
            {renaming === b.id ? (
              <input
                className="fr-rename"
                aria-label="Layer name"
                autoFocus
                defaultValue={b.name}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  e.stopPropagation()
                  if (e.nativeEvent.isComposing) return
                  if (e.key === "Escape") e.currentTarget.value = b.name
                  if (e.key === "Escape" || e.key === "Enter") e.currentTarget.blur()
                }}
                onBlur={(e) => {
                  const name = e.currentTarget.value.trim()
                  renameLayer("")
                  if (name && name !== b.name)
                    update((x) => {
                      const layer = find(x.nodes, b.id)
                      if (layer) layer.name = name
                    })
                }}
              />
            ) : (
              <span title={b.name}>{b.name}</span>
            )}
            {design && b.p.locked && find(d.nodes, b.id) ? (
              <button type="button" aria-label={"Unlock position of " + b.name} title="Unlock position"
                onClick={e => { e.stopPropagation(); patch(b.id, {p:{locked:""}}) }}>
                <LockKeyhole />
              </button>
            ) : b.p.href ? (
              <Link2 />
            ) : selected === b.id && (containers.includes(b.type) || overlayEvent(b)) ? (
              <Frame />
            ) : (
              Object.keys(b.bind).length > 0 && <Database />
            )}
          </div>
          {design && expanded && (
            <div className={selected === b.id ? "fr-family" : ""}>
              {tree(b.children, depth + 1)}
            </div>
          )}
        </React.Fragment>
        )
      })
  }
  const docIcon = (id: string) => {
    const Icon = id === "home" ? House : ({
      product: ShoppingBag, article: SquarePen, template: Layers,
      widget: Blocks, collection: Database, item: Database,
    } as Partial<Record<Kind, typeof House>>)[docs[id]?.kind] || FileText
    return <Icon />
  }
  const row = (x: Doc) => (
    <button className={"ms-row " + (x === d ? "active" : "")} key={x.id} onClick={() => open(x.id)}>
      {docIcon(x.id)}
      <span title={x.title}>{x.title}</span>
      {w.live[x.id] !== w.draft[x.id] && <i title={w.live[x.id] ? "Unpublished changes" : "Draft"} />}
    </button>
  )
  const add = (kind: Kind, label: string, collection?: string) => (
    <button className="ms-row" onClick={() => create(kind, collection)}>
      <Plus /> {label}
    </button>
  )
  const blocks = library(usages.length ? all.filter(x => x.kind !== "widget" || !usages.includes(x)) : all, d, design, writeTypes)
  const filtered = blocks.filter((b) =>
    (b.group + " " + b.label).toLowerCase().includes(query.trim().toLowerCase()),
  )
  const notice = modal==="Insert" && design ? noticeTarget(n) : undefined
  function insertEntry({ key, make }: (typeof blocks)[number]) {
    const block = make()
    if(key==="mobileNavigation")fit("phone")
    connectOverlay(block,layers,n)
    // Click inserts full store blocks after the current section. A drop uses its exact target.
    const storefront = key.startsWith("ui:") || key === "Cart" || key === "products" || key.startsWith("product:")
    const inPanel=walk(layers).some(b=>hasPanels(b)&&find(b.children,selected))
    let section = storefront && !inPanel ? find(d.nodes, selected) : undefined
    while (section && section.type !== "Section") section = parent(d.nodes, section.id)
    insert(block, surface ? selected : section?.id || selected, design && (!section || !!surface) && !overlayEvent(block))
    showContent(key==="svgIcon" || block.type === "Buy" || key.startsWith("shadcn:"))
    interact(false)
    filter("")
  }
  function canMove(b?: Block) {
    return (
      !!b &&
      !b.p.locked &&
      (writeTypes.includes(b.type) || ["Gallery", "Archives"].includes(b.type))
    )
  }
  function insertWriting(blocks: Block[]) {
    const index = d.nodes.findIndex((b) => b.id === selected)
    const b = d.nodes[index]
    const replace = b?.type === "Text" && !b.p.text && !b.bind.text && canMove(b)
    update((x) =>
      x.nodes.splice(
        index < 0 ? x.nodes.length : index + (replace ? 0 : 1),
        replace ? 1 : 0,
        ...blocks,
      ),
    )
    setPost(false)
    select(blocks[0].id)
    focusWriter({ id: blocks[0].id })
    if (innerWidth < 761) setOutline(false)
    requestAnimationFrame(() =>
      document
        .querySelector('[data-write="' + blocks[0].id + '"]')
        ?.scrollIntoView({ block: "nearest" }),
    )
  }
  function appendParagraph(slash = false) {
    const last = d.nodes.at(-1)
    const reuse = last?.type === "Text" && !last.p.text && !last.bind.text && !last.p.locked
    const next = reuse ? last : writingBlock("Text")
    if (!reuse) insert(next, last?.id)
    select(next.id)
    focusWriter({ id: next.id, slash })
  }
  const linkOptions = design
    ? []
    : all.map((x) => ({ title: x.title, path: pathOf(x, docs) })).filter((x) => x.path)
  function writeBlock(b: Block, index: number) {
    const locked = !canMove(b)
    function addBlock(block: Block, how = "after") {
      update((x) => {
        const replace =
          how === "replace" && b.type === "Text" && !b.p.text && !b.bind.text && !locked
        x.nodes.splice(index + (how === "before" || replace ? 0 : 1), replace ? 1 : 0, block)
      })
      select(block.id)
      focusWriter({ id: block.id })
    }
    async function action(s: string) {
      const mutate = (f: (item: Block) => void) => update((x) => f(x.nodes[index]))
      switch (s) {
        case "Copy block":
          clip.current = [structuredClone(b)]
          void navigator.clipboard?.writeText(b.p.text || b.p.src || b.name).catch(() => {})
          return
        case "Copy styles":
          copyStyles(structuredClone(b.styles))
          return
        case "Insert before":
        case "Insert after":
          return addBlock(writingBlock("Text"), s.endsWith("before") ? "before" : "after")
        case "Unlock":
          return patch(b.id, { p: { locked: "" } })
      }
      if (locked) return
      switch (s) {
        case "Lock":
          return patch(b.id, { p: { locked: "yes" } })
        case "Paste styles":
          if (styles)
            mutate((item) => {
              const keys = [
                "fontFamily",
                "fontSize",
                "fontWeight",
                "lineHeight",
                "letterSpacing",
                "textAlign",
                "textTransform",
                "textDecoration",
                "color",
                "background",
                "border",
                "borderRadius",
                "boxShadow",
                "opacity",
              ]
              for (const device of devices) {
                const from = styles[device],
                  to = item.styles[device]
                if (!from && !to) continue
                const merged = { ...to }
                for (const k of keys) {
                  if (from?.[k]) merged[k] = from[k]
                  else delete merged[k]
                }
                item.styles[device] = merged
              }
            })
          return
        case "Duplicate":
          return addBlock(copy([b])[0])
        case "Up":
        case "Down":
          return shift(b.id, s === "Up" ? -1 : 1)
        case "Move to": {
          const to = Number(await ask("Block number (1–" + d.nodes.length + ")", String(index + 1)))
          if (Number.isInteger(to) && to >= 1 && to <= d.nodes.length) shift(b.id, to - index - 1)
          return
        }
        case "Group":
          return update((x) =>
            x.nodes.splice(index, 1, node("Stack", {}, {}, [x.nodes[index]], "Group")),
          )
        case "Create Reusable block":
          return widget(b)
        case "Paragraph":
        case "List":
        case "Heading":
        case "Quote":
          return mutate((item) => {
            item.name = s
            item.type = s === "Paragraph" ? "Text" : s
            if (s === "Heading") item.p.level ||= "2"
          })
        case "Edit as HTML": {
          const p = document.createElement("p")
          p.textContent = b.p.text
          const html = await ask("Paragraph HTML · bold, italic and links", p.outerHTML)
          if (html === null) return
          function convert(n: Node): string {
            if (n.nodeType === 3) return n.textContent || ""
            const inner = Array.from(n.childNodes).map(convert).join("")
            switch (n.nodeName) {
              case "STRONG":
              case "B":
                return "**" + inner + "**"
              case "I":
              case "EM":
                return "_" + inner + "_"
              case "BR":
                return "\n"
              case "A":
                return "[" + inner + "](" + ((n as Element).getAttribute("href") || "") + ")"
              default:
                return inner
            }
          }
          return patch(b.id, {
            p: { text: convert(new DOMParser().parseFromString(html, "text/html").body) },
          })
        }
        default:
          if (s.startsWith("Remove ")) remove(b.id)
      }
    }
    const simple = writeTypes.includes(b.type)
    const content = (item: Block) => {
      const k = ["Image", "Video", "Audio"].includes(item.type) ? "src" : "text"
      const bind = item.bind[k]
      const v = bind ? (bind === "title" ? d.title : d.data[bind]) : item.p[k]
      const set = (v: string) => {
        if (bind)
          update((x) => {
            if (bind === "title") x.title = v
            else x.data[bind] = v
          })
        else patch(item.id, { p: { [k]: v } })
      }
      return (
        <div key={item.id}>
          {k === "src" ? (
            <div className="wp-media-item">
              {item.type === "Image" && v && <img alt={item.p.alt || ""} src={v} />}
              {item.type === "Audio" && v && <audio controls src={v} />}
              {item.type === "Video" && v && <video controls src={v} />}
              <div>
                <Field label={item.type + " URL"} v={v} set={set} placeholder="https://" />
                <BucketButton
                  url={url}
                  kind={item.type === "Video" ? "video" : item.type === "Audio" ? "audio" : "image"}
                  choose={([a]) => {
                    if (bind) set(a.src)
                    else patch(item.id, { p: { src: a.src, alt: a.alt, caption: a.caption } })
                  }}
                />
                <Field
                  label="Caption"
                  v={item.p.caption}
                  set={(caption) => patch(item.id, { p: { caption } })}
                />
                {b.type === "Gallery" && (
                  <>
                    <Field
                      label="Alternative text"
                      v={item.p.alt}
                      set={(alt) => patch(item.id, { p: { alt } })}
                    />
                    <button
                      disabled={locked || b.children.length < 2}
                      onClick={() =>
                        update((x) => {
                          x.nodes[index].children = x.nodes[index].children.filter(
                            (c) => c.id !== item.id,
                          )
                        })
                      }
                    >
                      <Trash2 />
                      Remove image
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <Prose
              item={item}
              v={v}
              set={set}
              links={linkOptions}
              split={
                simple && !locked
                  ? (left, right) => {
                      const next = node(
                        "Text",
                        { text: right },
                        b.type === "Text" ? b.styles.desktop : {},
                      )
                      update((x) => {
                        if (bind === "title") x.title = left
                        else if (bind) x.data[bind] = left
                        else x.nodes[index].p.text = left
                        x.nodes.splice(index + 1, 0, next)
                      })
                      select(next.id)
                      focusWriter({ id: next.id })
                    }
                  : undefined
              }
            />
          )}
          {item.type === "Button" && (
            <Field label="Link" v={item.p.href} set={(v) => patch(item.id, { p: { href: v } })} />
          )}
        </div>
      )
    }
    return (
      <div
        key={b.id}
        onFocus={(e) => {
          if (!(e.target as HTMLElement).closest(".wp-bar")) select(b.id)
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          const key = shortcutKey(e),
            mod = e.metaKey || e.ctrlKey
          if (
            e.key === "Backspace" &&
            index > 0 &&
            !locked &&
            b.type === "Text" &&
            !b.p.text &&
            !b.bind.text &&
            (e.target as HTMLElement).isContentEditable
          ) {
            const prev = d.nodes[index - 1]
            if (!canMove(prev)) return
            e.preventDefault()
            e.stopPropagation()
            update((x) => x.nodes.splice(index, 1))
            select(prev.id)
            focusWriter({ id: prev.id })
            return
          }
          const cmd =
            mod && e.shiftKey && key === "d"
              ? "Duplicate"
              : mod && e.altKey && key === "t"
                ? "Insert before"
                : mod && e.altKey && key === "y"
                  ? "Insert after"
                  : e.shiftKey && e.altKey && key === "z"
                    ? "Remove block"
                    : ""
          if (cmd) {
            e.preventDefault()
            e.stopPropagation()
            action(cmd)
            return
          }
          if (!locked && e.altKey && ["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault()
            e.stopPropagation()
            shift(b.id, e.key === "ArrowDown" ? 1 : -1)
          }
        }}
        className={"ms-written " + (b.id === selected ? "focused" : "")}
        style={{
          textAlign: b.styles.desktop?.textAlign as React.CSSProperties["textAlign"],
          color: b.styles.desktop?.color,
          background: b.styles.desktop?.background,
          fontSize: b.styles.desktop?.fontSize?.replace(/^(\d+(?:\.\d+)?)$/, "$1px"),
          lineHeight: b.styles.desktop?.lineHeight,
        }}
        data-write={b.id}
        data-kind={b.type}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest(".wp-bar,.wp-between,.ms-marks,button")) {
            select(b.id)
            setPost(false)
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => drop(e, b.id)}
      >
        <button
          className="wp-between"
          title="Insert a block here"
          aria-label={"Insert block after " + b.name}
          onClick={(e) => {
            e.stopPropagation()
            const next = writingBlock("Text")
            addBlock(next)
            focusWriter({ id: next.id, slash: true })
          }}
        >
          <Plus />
        </button>
        {(!locked || b.p.locked) && (
          <WriterTools
            b={b}
            locked={locked}
            canMove={!locked}
            canPaste={!!styles}
            action={action}
            drag={(e) => drag(e, b.id)}
            insert={(item) => addBlock(item, "replace")}
            align={(textAlign) => patch(b.id, { styles: { desktop: { textAlign } } })}
            widgets={all.filter((x) => x.kind === "widget")}
          />
        )}
        {b.type === "Gallery" ? (
          <div className="wp-gallery">
            {b.children.map(content)}
            <button
              disabled={locked}
              onClick={() => update((x) => x.nodes[index].children.push(writingBlock("Image")))}
            >
              Add image
            </button>
          </div>
        ) : b.type === "Archives" ? (
          <ul>
            {all
              .filter((x) => x.kind === "article")
              .map((x) => (
                <li key={x.id}>{x.title}</li>
              ))}
          </ul>
        ) : simple ? (
          b.type === "Divider" ? (
            <hr />
          ) : (
            content(b)
          )
        ) : (
          <div
            className={
              fields.includes(b.id) && b.type === "Widget"
                ? "ms-protected writer-fields"
                : "ms-protected"
            }
          >
            <button
              className="wp-lock"
              onClick={() => {
                select(b.id)
                setPost(false)
                setSettings(true)
              }}
            >
              {fields.includes(b.id) && b.type === "Widget" ? (
                <>
                  <Layers aria-hidden="true" />
                  <strong>{b.name}</strong>
                  <span><LockKeyhole aria-hidden="true" /> Κλειδωμένη διάταξη</span>
                  <Settings2 aria-hidden="true" />
                </>
              ) : (
                <>
                  <LockKeyhole />
                  {b.name}
                  <span>Κλειδωμένη διάταξη</span>
                </>
              )}
            </button>
            {!fields.includes(b.id) && b.type !== "HTML" && (
              <Sheet
                siteId={siteId}
                docs={docs}
                page={{ ...d, kind: "widget", data: { ...d.data, template: "" }, nodes: [b] }}
                preview
                inline={(id, key, v) => patch(id, { p: { [key]: v } })}
              />
            )}
            {b.type === "HTML" && (
              <>
                <div dangerouslySetInnerHTML={{ __html: b.p.html }} />
                <button
                  onClick={() => {
                    const body = new DOMParser().parseFromString(b.p.html, "text/html").body
                    const blocks: Block[] = []
                    function convert(el: Element) {
                      if (
                        ["DIV", "ARTICLE", "SECTION", "FIGURE"].includes(el.tagName) &&
                        el.children.length
                      ) {
                        Array.from(el.children).forEach(convert)
                        return
                      }
                      const text = el.textContent?.trim() || ""
                      if (text) {
                        const heading = /^H[1-6]$/.test(el.tagName)
                        blocks.push(
                          node(
                            heading ? "Heading" : el.tagName === "BLOCKQUOTE" ? "Quote" : "Text",
                            { text, level: heading ? el.tagName.slice(1) : "2" },
                            b.styles.desktop,
                          ),
                        )
                      }
                      for (const image of el.tagName === "IMG"
                        ? [el]
                        : Array.from(el.querySelectorAll("img")))
                        blocks.push(
                          node("Image", {
                            src: image.getAttribute("src") || "",
                            alt: image.getAttribute("alt") || "",
                          }),
                        )
                    }
                    Array.from(body.children).forEach(convert)
                    if (!blocks.length) return warn("This article has no convertible blocks.")
                    if (
                      confirm(
                        "Convert to editable text and images? Inline formatting will be removed. The original is archived.",
                      )
                    )
                      update((x) => x.nodes.splice(index, 1, ...blocks))
                  }}
                >
                  Convert to editable blocks
                </button>
              </>
            )}
            {!fields.includes(b.id)
              ? null
              : b.type === "Widget"
                ? walk(docs[b.p.widget]?.nodes || [])
                    .filter((a) => a.p.expose)
                    .map((a) => (
                      <Field
                        key={a.id}
                        label={a.p.expose}
                        multi={a.type === "Text"}
                        v={b.p[a.id] ?? a.p.text ?? a.p.src}
                        set={(v) => patch(b.id, { p: { [a.id]: v } })}
                      />
                    ))
                : walk([b])
                    .filter((a) => a.p.text !== undefined || a.p.src !== undefined)
                    .map(content)}
          </div>
        )}
      </div>
    )
  }
  return (
    <div
      className={
        "ms " +
        (hub ? "ms-hub" : design ? "fr" : "wp") +
        (outline ? " wp-outline" : "") +
        (settings ? "" : " wp-wide")
      }
      inert={!!projectPanel && !hub && !write}
      data-ready={ready}
      data-loading={navigation.pending}
      onContextMenu={e=>{
        const target=e.target as HTMLElement
        if(!builderActive||target.closest("input,textarea,[contenteditable=true],dialog"))return
        e.preventDefault()
        const link = canvasLink(target)
        const id=link?.id || target.closest<HTMLElement>("[data-tree-layer]")?.dataset.treeLayer||
          target.closest<HTMLElement>(".fr-current [data-layer]")?.dataset.layer||
          (target.closest(".ms-right,.ms-resize,.ms-move")?selected:"")
        const layer=id?find(layers,id):undefined
        if(layer){if(layer.id!==selected&&!multi.includes(layer.id)){select(layer.id);mark([])}}
        else if(link?.id) select(link.id)
        else if(target.closest(".ms-canvas")){select("");mark([])}
        setMenu({x:e.clientX,y:e.clientY,href:link?.href,layer:!!layer,title:layer?.name||(target.closest(".ms-left")?"Sidebar":"Canvas")})
      }}
      onClick={followLink}
    >
      {menu&&builderActive&&<CanvasMenu {...menu} commands={commands()} close={()=>setMenu(null)}/>}
      {inputDialog}
      {confirmation}
      {banner}
      {hub ? (
        <ProjectStudio
          account={account!}
          title={title}
          beforeLeave={beforeLeave}
          initialPanel={initialPanel}
          busy={busy}
          importContent={() => run(() => apply({ op: "import" }))}
          studio={studio}
          siteId={siteId}
          w={w}
          docs={docs}
          change={change}
          warn={warn}
          open={open}
          openAgent={owner && !local && studio==="widgets" ? id=>visit(studioPath(siteId,"widgets",id)+"?agent=1") : undefined}
          release={release}
          status={status}
          save={saveDraft}
          owner={owner}
        />
      ) : write && !fieldEditor ? (
        <>
        <StudioGuide area="article" local={local} owner={owner} paused={!!modal || busy} replay={articleTour}/>
        <ArticleBlocks
          owner={owner}
          siteId={siteId}
          doc={d}
          docs={docs}
          update={update}
          warn={warn}
          url={url}
          status={status}
          live={!!w.live[d.id]}
          canUndo={!!undo.length}
          canRedo={!!redo.length}
          travel={travel}
          save={() => void saveDraft().catch(() => {})}
          preview={() => previewSite(docs)}
          publish={owner && !busy && !local ? () => release() : undefined}
          exit={() => visit(returnTo)}
          sync={owner ? (id) => void widget(find(d.nodes, id)) : undefined}
          layout={(id) => {
            select(id)
            toggleFields([id])
            setPost(false)
            setSettings(true)
            showFields(true)
          }}
          actions={{
            [tourLanguage==="el"?"Ξενάγηση άρθρου":"Article tour"]:()=>replayArticleTour(n=>n+1),
            Design: () => switchEditor("Design"),
            ...Object.fromEntries(
              all
                .filter((x) => x.kind === "widget")
                .map((x) => [
                  "Insert synced pattern · " + x.title,
                  () =>
                    update((post) => {
                      post.nodes.push(node("Widget", { widget: x.id }, {}, [], x.title))
                    }),
                ]),
            ),
            "Layout fields and reusable widgets": () => showFields(true),
            "Version history": historyDialog,
            ...(publishedUrl
              ? { "View published": () => window.open(publishedUrl, "_blank", "noopener") }
              : {}),
            ...(local
              ? { "Reset example": resetExample }
              : {
                  "Project team": () => dialog("Team"),
                  "CMS Studio": () => visit(studioPath(siteId, "cms")),
                }),
          }}
        >
          <div className="post-meta article-summary">
            <strong>{d.title || "No title"}</strong>
            <span>
              {w.live[d.id] ? "Published" : "Draft"} · {stats?.words} words · {stats?.minutes} min
              read
            </span>
            <code>{pathOf(d, docs)}</code>
            {local && <small>Saved in this browser only</small>}
          </div>
          <Settings {...editor} owner={owner} writer articleStatus={w.live[d.id] ? "Published" : "Draft"} />
          {owner && (
            <button className="ins-delete" onClick={() => deleteDocument(d, () => open("home"))}>
              Delete article
            </button>
          )}
        </ArticleBlocks></>
      ) : (
        <>
          {projectPanel && <ProjectPanel layerTest={layerTest} renameProject={renameProject} panel={projectPanel} key={siteId} {...{siteId,docs,change,showPanel,status,owner,back}} live={w.live} historyDialog={()=>{showPanel("");historyDialog()}} preview={()=>{showPanel("");previewSite(docs)}} publish={()=>{showPanel("");release()}}/>}
          {timeline && design && (
            <AnimationStudio
              {...{siteId,docs,selected,travel}}
              page={scene}
              initial={device}
              undo={!!undo.length}
              redo={!!redo.length}
              close={() => setTimeline(false)}
              patchTimelines={(key,changes,gesture,splits)=> change(next=>{
                for(const [id,splitText] of splits || []){
                  const doc=next[scene.id]
                  const target=find(doc.nodes,id) || (doc.overrides[id] ??= {})
                  target.p={...target.p,splitText}
                }
                const doc=next[scene.id]
                for(const [id,raw] of changes){
                  const target=find(doc.nodes,id) || (doc.overrides[id] ??= {})
                  target.p={...target.p,[key]:raw}
                }
              },scene.id,gesture)}
              patch={(id,fields,gesture) => change(next=>{
                const doc=next[scene.id]
                const target=find(doc.nodes,id) || (doc.overrides[id] ??= {})
                target.p={...target.p,...fields}
              },scene.id,gesture)}
              settings={(values, gesture) => change(next => Object.assign(next[scene.id].data,values),scene.id,gesture)}
            />
          )}
          {visual && <BuilderTour step={tourStep} setStep={setTourStep}
            local={local} owner={owner}
            device={device}
            phone={() => fit(device==="phone" ? "desktop" : "phone")}
            preview={() => previewSite(docs)}
            panel={shelf} paused={!!projectPanel || !!modal || timeline || motionTab || !ready || busy}/> }
          <header
            className="ms-top"
            onClick={(e) => {
              const menu = (e.target as HTMLElement).closest<HTMLDetailsElement>("details.fr-menu")
              if (menu && (e.target as HTMLElement).closest("nav")) menu.open = false
            }}
          >
            <div>
              {!design ? (
                <>
                  <a
                    className="wp-mark"
                    title={"Back to " + returnLabel}
                    aria-label={"Back to " + returnLabel}
                    href={returnTo}
                  >
                    <PrototypeLogo compact />
                  </a>
                  <button
                    className="ms-blue"
                    title="Block inserter"
                    aria-expanded={outline && writerPanel === "insert"}
                    onClick={() => toggleWriter("insert")}
                  >
                    <Plus />
                  </button>
                </>
              ) : (
                <>
                  {(!local || market) && (
                    <a
                      className="editor-exit"
                      href={returnTo}
                      title={"Back to " + returnLabel}
                      aria-label={"Back to " + returnLabel}
                    >
                      <ArrowLeft />
                    </a>
                  )}
                  <CanvasNavigation back={back} links={market ? [] : [
                    ...(!local?[["CMS",studioPath(siteId,"cms")] as Entry]:[]),
                    ["Write",()=>switchEditor("Write")],
                    ["Settings",()=>showPanel("settings")],
                    ["Analytics",()=>showPanel("analytics")],
                    ...(!local&&owner?[["Store Manager",studioPath(siteId,"store")] as Entry]:[])
                  ]} groups={{
                    File:[
                      ["Save",()=>void saveDraft().catch(()=>{}),"⌘ S"],
                      ["Version history",historyDialog],
                      ["Preview",()=>previewSite(docs),"⌘ P"],
                      ...(publishedUrl?[["View published",publishedUrl] as Entry]:[]),
                      ...(local&&!market?[["Reset example",resetExample] as Entry]:[])
                    ],
                    Edit:[["Undo",()=>travel(true),"⌘ Z"],["Redo",()=>travel(false),"⇧⌘ Z"],
                      ...(n?[["Duplicate",()=>duplicateSelection(),"⌘ D"],["Delete",()=>remove(),"Del"]] as Entry[]:[])],
                    View:[["Fit canvas",()=>fit(),"⇧1"],[solo?"All breakpoints":"Focus mode",()=>{isolate(!solo);fit()},"⇧F"],["Layers",()=>shelf("Layers")],["Pages",()=>shelf("Pages")]],
                    Tool:[["Insert library",()=>dialog("Insert"),"I"],["Select",()=>{setTool(undefined);setPan(false)},"V"],["Hand",()=>{setTool(undefined);setPan(true)},"H"]],
                    ...(visual?{Layout:(["Frame","Stack","Grid","Masonry","Image","Video"] as Tool[]).map((tool,i):Entry=>[tool,()=>chooseTool(tool),["F","S","⇧G","⇧M","⇧I","⇧V"][i]])}:{}),
                    Text:[["Add text",()=>insert(makeBlock("Text"),selected,true),"T"],["Add heading",()=>insert(makeBlock("Heading"),selected,true)]],
                    Component:[["Reusable blocks",()=>shelf("Widgets")],...(n?[["Create widget",()=>void widget(n)] as Entry]:[])],
                    Studios:market?[]:local?[["Article Editor","/prototype/try/articles/milos"]]:Object.entries(studios).slice(1).filter(([k])=>owner||k!=="store").map(([k,label]):Entry=>[label,studioPath(siteId,k as StudioName)]),
                    Preferences:[[snapping?"Disable snapping":"Enable snapping",toggleSnap,"⇧S"],...(!local?[["Website settings",back+"/projects/settings"] as Entry]:[])],
                    Help:[...(visual?[[tourLanguage==="el"?"Ξενάγηση":"Website tour",()=>setTourStep(0)] as Entry]:[]),["Canvas shortcuts",()=>setMenu({x:12,y:48,title:"Canvas shortcuts",layer:!!n}),"?"]]
                  }}/>
                  {owner && (!local || market) && visual && (
                    <AgentStudio siteId={siteId} workspace={workspace} current={d.id}
                      selected={selected} release={release} rename={renameProject} />
                  )}
                  <button
                    title="Insert blocks"
                    onClick={() => {
                      shelf("Assets")
                      filter("")
                    }}
                  >
                    <Plus />
                  </button>
                  {builderActive?<LayoutTool tool={tool} choose={chooseTool}/>:<button title="Add frame" onClick={()=>insert(makeBlock("Stack"))}><Frame/></button>}
                  <button
                    title="Add text"
                    onClick={() => insert(makeBlock("Text"), selected, true)}
                  >
                    <TypeIcon />
                  </button>
                  {!local && (
                    <a
                      className="fr-cms"
                      href={studioPath(siteId, "cms")}
                      title="CMS Studio"
                      aria-label="CMS Studio"
                    >
                      <Database />
                    </a>
                  )}
                  {!local && owner && (
                    <a
                      className="fr-cms"
                      href={studioPath(siteId, "store")}
                      title="Store Manager"
                      aria-label="Store Manager"
                    >
                      <ShoppingBag />
                    </a>
                  )}
                  <button
                    title="Insert library"
                    aria-label="Insert library"
                    onClick={() => {
                      filter("")
                      dialog("Insert")
                    }}
                  >
                    <Triangle />
                  </button>
                </>
              )}
              {design && (
                <button aria-label="Open Animation Studio" title="Animation Studio" onClick={() => setTimeline(true)}>
                  <Film />
                </button>
              )}
              <button aria-label="Undo" disabled={!undo.length} onClick={() => travel(true)}>
                <Undo2 />
              </button>
              <button aria-label="Redo" disabled={!redo.length} onClick={() => travel(false)}>
                <Redo2 />
              </button>
              {!design && (
                <button
                  title="List view"
                  aria-expanded={outline && writerPanel === "list"}
                  onClick={() => toggleWriter("list")}
                >
                  <ListTree />
                </button>
              )}
              {!design && (
                <BucketButton
                  url={url}
                  multiple
                  choose={(list) => insertWriting(list.map(mediaBlock))}
                  onGallery={(block) => insertWriting([block])}
                >
                  <span>Media Bucket</span>
                </BucketButton>
              )}
            </div>
            {design ? (
              <div className="fr-name">
                {local ? (
                  <b>{title}</b>
                ) : (
                  <a href={back} title="Project overview">
                    {title}
                  </a>
                )}
                <button title={market ? "Template draft" : "Version history"} onClick={historyDialog}>
                  <GitBranch />
                  <span
                    key={status}
                    className="studio-save"
                    data-saving={status.startsWith("Saving")}
                  >
                    {status || "main"}
                  </span>
                </button>
              </div>
            ) : local ? (
              <b className="wp-post-name">{d.title} · Άρθρο</b>
            ) : (
              <a className="wp-post-name" href={returnTo} title={"Back to " + returnLabel}>
                <ArrowLeft />
                <strong>{returnLabel === "Overview" ? title : returnLabel}</strong>
                <ChevronRight />
                <span>{d.title}</span>
              </a>
            )}
            <div>
              {design ? (
                <>
                  {builderActive ? <div className="live-avatars" ref={avatars}/> : <button
                    title={local ? "Local draft" : "Project team"}
                    className="fr-user"
                    onClick={() => dialog("Team")}
                  >
                    {members.length ? (
                      members.slice(0, 3).map((person, i) =>
                        person.image ? (
                          <img
                            key={i}
                            alt={person.name || "Member"}
                            referrerPolicy="no-referrer"
                            src={person.image}
                          />
                        ) : (
                          <span key={i} title={person.name || "Member"}>
                            {(person.name || "?").slice(0, 1).toUpperCase()}
                          </span>
                        ),
                      )
                    ) : (
                      <span>{title.slice(0, 1).toUpperCase()}</span>
                    )}
                    {members.length > 3 && <small>+{members.length - 3}</small>}
                  </button>}
                </>
              ) : (
                <button onClick={() => showFields(false)}>Block editor</button>
              )}
              {!design && (
                <button className="wp-save" onClick={() => void saveDraft().catch(() => {})}>
                  {status || "Αποθήκευση προσχεδίου"}
                </button>
              )}
              <button
                className="studio-preview"
                aria-label="Preview"
                title="Preview"
                onClick={() => previewSite(docs)}
              >
                {design ? <Play /> : <Monitor />}
              </button>
              {!design ? (
                <button
                  className="wp-settings"
                  aria-pressed={settings}
                  title="Settings"
                  onClick={() => {
                    if (!settings && innerWidth < 761) setOutline(false)
                    setSettings(!settings)
                  }}
                >
                  <PanelRight />
                </button>
              ) : (
                <button className="fr-invite" onClick={() => dialog("Team")}>
                  {local ? "Draft" : "Team"}
                </button>
              )}
              <button
                className="ms-blue"
                aria-label={market ? updateLabel : "Publish"}
                title={market ? updateLabel : owner ? "Publish" : "Only the owner can publish"}
                disabled={busy || !owner}
                onClick={() => release()}
              >
                {market ? updateLabel : design ? "Publish" : "Δημοσίευση"}
              </button>
              {!design && (
                <details className="fr-menu wp-menu">
                  <summary aria-label="More actions">
                    <EllipsisVertical />
                  </summary>
                  <nav>
                    <button onClick={() => switchEditor("Design")}>Design</button>
                    {publishedUrl && (
                      <a href={publishedUrl} target="_blank" rel="noopener">
                        View published ↗
                      </a>
                    )}
                    <button onClick={historyDialog}>Version history</button>
                    <button onClick={() => dialog("Keyboard shortcuts")}>Keyboard shortcuts</button>
                    {!local && <button onClick={() => dialog("Team")}>Project team</button>}
                    <button
                      onClick={() => {
                        toggleFields(
                          fields.length ? [] : d.nodes.filter((b) => !canMove(b)).map((b) => b.id),
                        )
                      }}
                    >
                      {fields.length ? "Μέσα στο σχέδιο" : "Με πεδία"}
                    </button>
                    <a href={studioPath(siteId, "builder")}>Page Builder ↗</a>
                    {!local && (
                      <>
                        <a href={studioPath(siteId, "cms")}>CMS Studio ↗</a>
                      </>
                    )}
                  </nav>
                </details>
              )}
            </div>
          </header>
          <main className="ms-work" data-breakpoint={device}>
            {!design ? (
              outline ? (
                <WriterSidebar
                  key={writerPanel}
                  mode={writerPanel}
                  close={() => setOutline(false)}
                  {...{ docs, d, selected, assets, url, drag, drop, canMove, shift }}
                  insert={insertWriting}
                  select={(id) => {
                    select(id)
                    setPost(false)
                    if (innerWidth < 761) setOutline(false)
                  }}
                />
              ) : (
                <aside className="ms-left" aria-hidden />
              )
            ) : (
              <aside className="ms-left">
                <div className="ms-tabs">
                  {panels.map((s) => (
                    <button
                      className={s === panel ? "active" : ""}
                      key={s}
                      onClick={() => {
                        shelf(s)
                        if (s === "Assets") filter("")
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="ms-scroll" data-panel={panel} key={panel}>
                  {panel === "Layers" ? (
                    <WorkspaceSelect label={d.kind==="widget"?"Current widget":"Current page"} value={d.id} change={open} icon={docIcon}
                      options={Object.fromEntries(all.filter(x => x.kind !== "site").map(x => [x.id, x.title]))}
                    />
                  ) : panel !== "Pages" && (
                    <div className="ms-label">
                      {panel}
                      <button aria-label="Insert" onClick={() => { filter(""); dialog("Insert") }}>
                        <Plus />
                      </button>
                    </div>
                  )}
                  {panel === "Layers" ? (
                    <>
                      {d.data.apiDocs==="yes"&&<div className="ms-guide-tools">
                        <WorkspaceSelect label="Insert documentation" value="choose" options={{choose:"+ Documentation block",...Object.fromEntries(guideTools.map(k=>[k,k]))}} change={choice=>{
                          const tool=guideTools.find(t=>t===choice)
                          if(!tool)return
                          let target=""
                          update(x=>{target=insertGuideBlock(x,selected,tool)})
                          if(target){select(target);revealLayer(target);showContent(true);showMotion(false)}
                        }}/>
                        {d.data.guideLayout!=="blocks"&&<details ref={guidePanel}><summary>Documentation layout</summary>
                          {Object.entries(guideFields).map(([field,[label,placeholder]])=>
                            <Field key={field} label={label} placeholder={placeholder} v={d.data[field]||""} set={value=>update(x=>{x.data[field]=value})}/>
                          )}
                        </details>}
                      </div>}
                      {d.kind === "widget" && (
                        <details className="widget-usage">
                          <summary>Used in <span>{usages.length}</span></summary>
                          {!usages.length && <p>Add this widget from Assets → Reusable blocks.</p>}
                          {usages.map(doc => <div key={doc.id}>
                            <button onClick={()=>open(doc.id)} title={"Edit " + doc.title}>{docIcon(doc.id)}<span>{doc.title}</span></button>
                            <button aria-label={"Preview " + doc.title} title="Preview" onClick={()=>previewSite(docs,doc.id)}><Play /></button>
                          </div>)}
                        </details>
                      )}
                      <label className="fr-search">
                        <Search />
                        <input
                          type="search"
                          aria-label="Search layers"
                          placeholder="Search layers or text…"
                          onKeyDown={e => { if (e.key === "Escape") { e.stopPropagation(); searchLayers("") } }}
                          value={search}
                          onChange={(e) => { hideMatches([]); searchLayers(e.target.value) }}
                        />
                      </label>
                      {matching?.size === 0 && <p className="layer-empty" role="status">No matching layers. Try a name, type or text.</p>}
                      {devices.map((k, i) => {
                        const Icon = icons[i]
                        return (
                          <React.Fragment key={k}>
                            <button className="ms-row fr-device" onClick={() => fit(k)}>
                              {device === k ? <ChevronDown /> : <ChevronRight />}
                              <Icon />
                              {["Desktop", "Tablet", "Phone"][i]}
                              <small>{["Primary", "1199 – 810", "809 – 0"][i]}</small>
                            </button>
                            {device === k && (
                              <>
                                {d.kind !== "widget" &&
                                  d.data.apiDocs !== "yes" && !!docs.header?.nodes.length &&
                                  row(docs.header)}
                                {design && d.data.template && (
                                  <button className="ms-row" onClick={() => open(d.data.template)}>
                                    <Layers />
                                    Shared template ↗
                                  </button>
                                )}
                                {design && multi.length > 0 && (
                                  <button onClick={() => widget()}>Group as widget</button>
                                )}
                                {tree(design ? layers : d.nodes)}
                                {d.kind !== "widget" &&
                                  d.data.apiDocs !== "yes" && !!docs.footer?.nodes.length &&
                                  row(docs.footer)}
                              </>
                            )}
                          </React.Fragment>
                        )
                      })}
                    </>
                  ) : panel === "Pages" ? (
                    <div className="fr-pages">
                      {(["page", "widget", "article", "product", "template"] as const).map(kind => {
                        const store = kind === "product"
                        if (store && (!owner || local)) return null
                        const items = all.filter(x => x.kind === kind)
                        const label = {page:"Pages", widget:"Widgets", article:"Articles", product:"Store", template:"Templates"}[kind]
                        return (
                          <section key={kind}>
                            <header>
                              <strong>{label}</strong>
                              <small>{items.length}</small>
                              {store ? (
                                <a href={studioPath(siteId, "store")} aria-label="Manage products"><ArrowUpRight /></a>
                              ) : (
                                <button aria-label={"New " + kind} onClick={() => create(kind)}><Plus /></button>
                              )}
                            </header>
                            {items.map(row)}
                          </section>
                        )
                      })}
                      {!local && <button className="ms-row" onClick={()=>{
                        const existing=docsPage(docs)
                        if(existing) return open(existing.id)
                        const page=createDocsPage(docs)
                        change(next=>{next[page.id]=page})
                        open(page.id,page)
                      }}><Blocks/>{docsPage(docs) ? "Edit API docs" : "Add API docs page"}</button>}
                      {!local&&<InstalledTemplates add={(name,template)=>{
                        const bundle=installedPages(name,docs,template)
                        change(next=>{Object.assign(next,bundle.docs)})
                        open(bundle.home.id,bundle.home)
                      }}/>}
                      <a className="fr-catalog-link" href="/dashboard/marketplace" target="_blank" rel="noopener"><Blocks/> Marketplace <ArrowUpRight/></a>
                      <a className="fr-catalog-link" href="/dashboard?new=1&templates=1" target="_blank" rel="noopener">
                        <Blocks /> Template Store <ArrowUpRight />
                      </a>
                    </div>
                  ) : panel === "Assets" ? (
                    <>
                      <label className="fr-search">
                        <Search />
                        <input
                          type="search"
                          aria-label="Search blocks and images"
                          placeholder="Search assets…"
                          value={query}
                          onChange={(e) => filter(e.target.value)}
                        />
                      </label>
                      {!local && (
                        <div className="fr-media-tools">
                          <BucketButton
                            url={url}
                            choose={([a]) => {
                              insert(mediaBlock(a))
                              shelf("Layers")
                            }}
                          />
                          <button type="button" aria-haspopup="dialog" onClick={() => setSiteMediaOpen(true)}>
                            <ImageIcon />
                            Site media
                          </button>
                          {siteMediaOpen && (
                            <SiteMedia
                              key={siteId}
                              siteId={siteId}
                              docs={docs}
                              close={() => setSiteMediaOpen(false)}
                              choose={({ src, alt, name }) => {
                                insert(node("Image", { src, alt: alt || name }))
                                setSiteMediaOpen(false)
                                shelf("Layers")
                              }}
                            />
                          )}
                        </div>
                      )}
                      {assets.length > 0 && (
                        <div className="fr-media">
                          {assets
                            .filter((a) =>
                              a.name.toLowerCase().includes(query.trim().toLowerCase()),
                            )
                            .map((a) => {
                              const src = a.url || "/api/studio/" + siteId + "/images/" + a.id
                              return (
                                <button
                                  key={a.id}
                                  title={a.name}
                                  onClick={() => {
                                    insert(node("Image", { src, alt: a.alt || a.name }))
                                    shelf("Layers")
                                  }}
                                >
                                  <img loading="lazy" src={src} alt="" />
                                  <span>{a.name}</span>
                                </button>
                              )
                            })}
                        </div>
                      )}
                      <AssetShelf start={(e,item)=>startPlacement(e,item.make(),true)} site={{siteId,docs,page:d,width:viewWidth}} items={filtered} add={insertEntry} drag={drag} />
                    </>
                  ) : panel === "Widgets" ? (
                    <>
                      {add("widget", "New widget")}
                      {all.filter((x) => x.kind === "widget").map(row)}
                    </>
                  ) : (
                    <>
                      <button
                        className="ms-row"
                        disabled={busy}
                        onClick={() => run(() => apply({ op: "import" }))}
                      >
                        Import new CMS entries
                      </button>
                      {add("article", "New article")}
                      {all.filter((x) => x.kind === "article").map(row)}
                      {add("collection", "New collection")}
                      {all
                        .filter((x) => x.kind === "collection")
                        .map((c) => (
                          <React.Fragment key={c.id}>
                            {row(c)}
                            {add("item", "Add record", c.id)}
                            {all.filter((x) => x.data.collection === c.id).map(row)}
                          </React.Fragment>
                        ))}
                      {add("product", "New product")}
                      {all.filter((x) => x.kind === "product").map(row)}
                    </>
                  )}
                </div>
              </aside>
            )}
            <div className="ms-center">
              {design ? (
                <CanvasViewport camera={camera} preview={view => {
                  const root = canvas.current
                  if (!root || motionTab || following || root.querySelector(".live-ui")?.querySelector(".live-pin, .live-cursor, .live-place")) return false
                  const sheets: HTMLElement[] = []
                  for (const board of root.children) {
                    if (!(board instanceof HTMLElement) || !board.classList.contains("fr-board")) continue
                    const sheet = board.lastElementChild
                    if (!(sheet instanceof HTMLElement) || !sheet.classList.contains("ms-sheet")) return false
                    sheets.push(sheet)
                    sheet.style.willChange = "transform"
                    board.style.width = parseFloat(sheet.style.width) * view.zoom + "px"
                    board.style.transform = "translate3d(" + (view.x + Number(board.dataset.origin) * view.zoom + Number(board.dataset.gap)) + "px," + view.y + "px,0)"
                    sheet.style.transform = "scale(" + view.zoom + ")"
                  }
                  measureLayer.current?.()
                  return () => { for (const sheet of sheets) sheet.style.willChange = "" }
                }}>{offset => {
                  const factor = offset.zoom
                  const zoom = !offset.auto
                  return <>
                  <div className="ms-tools">
                    <button
                      title="Select"
                      className={!pan ? "active" : ""}
                      onClick={() => {setTool(undefined);setPan(false)}}
                    >
                      <MousePointer2 />
                    </button>
                    <button
                      title="Pan · Space"
                      className={pan ? "active" : ""}
                      onClick={() => {setTool(undefined);setPan(!pan)}}
                    >
                      <Hand />
                    </button>
                    <button
                      title="Focus mode"
                      aria-pressed={solo}
                      className={solo ? "active" : ""}
                      onClick={() => {
                        isolate(!solo)
                        fit()
                      }}
                    >
                      <Focus />
                    </button>
                    <button
                      title="Switch canvas background"
                      aria-pressed={dim}
                      onClick={() => tone(!dim)}
                    >
                      {dim ? <Sun /> : <Moon />}
                    </button>
                    <BuilderSelect
                      aria-label="Canvas zoom"
                      value={zoom ? String(Math.round(factor * 100) / 100) : "fit"}
                      onChange={(e) => {
                        if (e.target.value === "fit") fit()
                        else magnify(Number(e.target.value) / camera.target().zoom)
                      }}
                    >
                      <option value="fit">Fit · {Math.round(fitZoom * 100)}%</option>
                      {[
                        ...new Set([
                          0.1,
                          0.25,
                          0.5,
                          0.75,
                          1,
                          1.5,
                          2,
                          3,
                          4,
                          ...(zoom ? [Math.round(factor * 100) / 100] : []),
                        ]),
                      ]
                        .sort((a, b) => a - b)
                        .map((f) => (
                          <option key={f} value={String(f)}>
                            {Math.round(f * 100)}%
                          </option>
                        ))}
                    </BuilderSelect>
                  </div>
                  <div
                    className="ms-canvas" data-drawing={tool}
                    ref={canvas}
                    onAuxClickCapture={(e) => {
                      if (e.button !== 1) return
                      e.preventDefault()
                      e.stopPropagation()
                    }}
                    style={{
                      cursor: !motionTab && (pan || hand) ? "grab" : "default",
                      background: dim ? "#e8e8ea" : undefined,
                    }}
                    onPointerDownCapture={(e) => {
                      if (e.button === 1) e.preventDefault()
                      if(e.button===2||(e.target as Element).closest(".live-ui"))return
                      if(tool&&builderActive&&!hand&&e.button===0&&paper.current?.contains(e.target as Node)){
                        drawLayout(e,tool,paper.current,d.nodes,factor,(b,id)=>{
                          setTool(undefined)
                          if(!b)return
                          update(x=>{
                            const host=id?find(x.nodes,id):undefined
                            if(host)host.children.push(b)
                            else x.nodes.push(b)
                          })
                          mark([]);select(b.id);shelf("Layers");searchLayers("")
                          const opened:Dict={}
                          for(let key=id;key;key=parent(d.nodes,key)?.id)opened[key]=""
                          collapse(prev=>({...prev,...opened}))
                        })
                        return
                      }
                      if(builderActive&&!hand&&!pan&&e.button===0&&paper.current&&
                        (e.target===e.currentTarget||e.target===paper.current||e.shiftKey&&paper.current.contains(e.target as Node))){
                        e.preventDefault()
                        marquee(e,paper.current,ids=>{
                          const valid=ids.filter(id=>find(layers,id))
                          const list=e.shiftKey?[...new Set([selected,...multi,...valid].filter(Boolean))]:valid
                          select(list[0]||"");mark(list.slice(1))
                        })
                        return
                      }
                      if(builderActive&&!hand&&!pan&&e.button===0&&n&&
                        (effective(n,device).position==="absolute"||effective(n,device).position==="fixed")&&
                        (e.target as HTMLElement).closest<HTMLElement>("[data-layer]")?.dataset.layer===selected&&
                        !(e.target as HTMLElement).closest("input,textarea,[contenteditable=true]")){
                        e.stopPropagation()
                        pointer(e,"move")
                        return
                      }
                      if(builderActive&&!motionTab&&!hand&&!pan&&!tool&&e.button===0&&paper.current?.contains(e.target as Node)){
                        const target=e.target as HTMLElement
                        const id=target.closest<HTMLElement>("[data-layer]")?.dataset.layer
                        const block=id&&find(d.nodes,id)
                        if(block&&!overlayEvent(block)&&!target.closest(".md-panel-strip, .md-card-tools, button[data-panel-target], input,textarea,[contenteditable=true]")&&!["absolute","fixed"].includes(effective(block,device).position)){
                          startPlacement(e,block)
                          return
                        }
                      }
                      if (
                        !motionTab &&
                        (pan || hand || e.button === 1 || e.target === e.currentTarget)
                      ) {
                        e.stopPropagation()
                        pointer(e, "pan")
                      }
                    }}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) {select("");mark([])}
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDropCapture={(e)=>{
                      if(!insertion.current || !e.dataTransfer.getData("text/plain").startsWith("new:"))return
                      const slot=insertion.current.take()
                      insertion.current=undefined
                      if(!slot)return
                      e.preventDefault()
                      e.stopPropagation()
                      update(x=>place(x,slot))
                      if (slot.parentId) collapse(prev => ({ ...prev, [slot.parentId]: "" }))
                      select(slot.block.id)
                      showContent(slot.block.type==="Buy"||!!overlayEvent(slot.block))
                    }}
                    onDrop={(e) => drop(e, "")}
                  >
                    {builderActive&&<LiveCanvas key={"room-"+d.id} {...{url,local,paper,device,factor,tab,following,follow,avatars,solo,viewWidth}} stopMotion={camera.stop} selection={selected?[...new Set([selected,...multi])].slice(0,100):[]} pan={offset} page={d.id} sync={workspace.sync}
                      mirror={(peer)=>{
                        const v=peer.view
                        if(!v||!canvas.current)return
                        if(peer.page!==d.id){
                          if(Object.hasOwn(docs,peer.page)&&/^[a-zA-Z0-9_-]+$/.test(peer.page))
                            open(peer.page)
                          return
                        }
                        resize(peer.device);setWidths(prev => prev.map((w, i) => devices[i] === peer.device ? v.width : w));isolate(v.solo)
                        camera.aim({zoom:v.zoom,x:v.x*v.zoom,y:v.y*v.zoom+canvas.current.clientHeight/2})
                      }}/>}
                    <i ref={guideX} hidden className="snap-guide" style={{width:1}}/>
                    <i ref={guideY} hidden className="snap-guide" style={{height:1}}/>
                    {motionTab ? (
                      <MotionCanvas
                        {...{ docs, siteId, open, area, selected, select, browsing }}
                        page={d.kind === "site" ? docs.home : d}
                        width={viewWidth}
                        replay={replayMotion}
                      />
                    ) : (
                      devices.map((k, i) => {
                        const active = k === device
                        if (solo && !active) return null
                        const dims = widths
                        const current = devices.indexOf(device)
                        const start = (idx: number) => dims.slice(0, idx).reduce((a, b) => a + b, 0)
                        const origin = start(i) - start(current) - viewWidth / 2
                        const gap = (i - current) * 92
                        const x = offset.x + origin * factor + gap
                        const title = ["Desktop", "Tablet", "Phone"][i]
                        return (
                          <div
                            key={k}
                            data-origin={origin}
                            data-gap={gap}
                            className={"fr-board " + (active ? "fr-current" : "")}
                            style={{
                              width: dims[i] * factor,
                              transform: "translate3d(" + x + "px," + offset.y + "px,0)",
                            }}
                            onClick={() => {
                              if (!active) fit(k)
                            }}
                          >
                            <div className="ms-ruler">
                              <button
                                title="Preview page"
                                onClick={() => {
                                  resize(k)
                                  previewSite(docs)
                                }}
                              >
                                <Play />
                              </button>
                              <button onClick={() => fit(k)}>{title}</button>
                              <input
                                aria-label={title + " viewport width"}
                                type="number"
                                min={[1200, 810, 280][i]}
                                max={[3840, 1199, 809][i]}
                                key={dims[i]}
                                defaultValue={dims[i]}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") e.currentTarget.blur()
                                }}
                                onBlur={(e) => {
                                  if (active) {
                                    const val = Math.max(
                                      Number(e.target.min),
                                      Math.min(Number(e.target.max), Number(e.target.value)),
                                    )
                                    e.target.value = String(val)
                                    setWidths(prev => prev.map((w, index) => index === i ? val : w))
                                  }
                                }}
                              />
                              <button title="Insert" onClick={() => dialog("Insert")}>
                                <Plus />
                              </button>
                            </div>
                            <div
                              ref={active ? paper : undefined}
                              onClickCapture={e => {
                                if (!active || !builderActive || (e.target as Element).closest("[contenteditable=true]")) return
                                const link = canvasLink(e.target as Element)
                                if (!link) return
                                e.preventDefault()
                                e.stopPropagation()
                                select(link.id)
                              }}
                              className={"ms-sheet" + (!active ? " fr-secondary" : "")}
                              style={{
                                width: dims[i],
                                transform: "scale(" + factor + ")",
                                transformOrigin: "top left",
                              }}
                            >
                              <CanvasSheet
                                guidePreview={previewPreset && contentTab ? {id:selected, name:previewPreset} : undefined}
                                onLayout={field => {
                                  mark([])
                                  select("")
                                  shelf("Layers")
                                  requestAnimationFrame(() => {
                                    const panel = guidePanel.current
                                    if (!panel) return
                                    panel.open = true
                                    const input = panel.querySelectorAll("input")[Object.keys(guideFields).indexOf(field)]
                                    input?.focus({preventScroll:true})
                                    input?.scrollIntoView({block:"nearest"})
                                  })
                                }}
                                siteId={siteId}
                                docs={docs}
                                page={d.kind === "site" ? docs.home : active && dragPage ? dragPage : canvasPage}
                                design={active && d.kind !== "site"}
                                preview={!active || d.kind === "site"}
                                selected={active ? selected : ""}
                                editOverlay={active ? surface?.id : undefined}
                                actions={{
                                  addPanel, open, edit, drag, drop,
                                  restoreCard: (id, slot) => {
                                    const section = cardSection(slot)
                                    update(x => find(x.nodes, id)?.children.push(section))
                                    select(section.id)
                                  },
                                  openInsertAt: id => { select(id); dialog("Insert") },
                                  labelLink: (id, pageId, text) => patch(id, { p: { ["nav_" + pageId]: text } }),
                                  select: id => {
                                    if (["header", "footer"].includes(id)) open(id)
                                    else {
                                      mark([])
                                      select(id)
                                      if(d.data.apiDocs==="yes" && id) {
                                        revealLayer(id)
                                        const ancestors: Dict = {}
                                        for(let owner=parent(d.nodes,id);owner;owner=parent(d.nodes,owner.id)) ancestors[owner.id]=""
                                        collapse(previous=>({...previous,...ancestors}))
                                        if(d.data.guideLayout==="blocks"||find(d.nodes,id)?.type==="Component"){ showContent(true); showMotion(false) }
                                      }
                                    }
                                  },
                                }}
                              />
                              {!layers.length && d.kind !== "site" && (
                                <button className="ms-empty" onClick={() => dialog("Insert")}>
                                  <Plus />
                                  Add your first block
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })
                    )}
                    {builderActive && !motionTab && (
                      <CanvasSelection key={d.id + device} {...{ paper, selected, multi, factor, docs }} page={dragPage || canvasPage} />
                    )}
                  </div>
                  {!dragPage && !tool && !motionTab && !preview && n && !n.p.locked && (
                    <LayerHandles {...{ paper, canvas, selected }} refresh={measureLayer}>
                      {box => box.bottom > 0 && box.right > 0 && box.left < area && (
                        <>
                          {builderActive&&box.el.closest(".ms-canvas")&&<Rotation el={box.el} angle={parseFloat(effective(n,device).rotate)||0} commit={rotate=>patch(n.id,{styles:{[device]:{rotate}}})}/>}
                          <button
                            className={
                              "ms-move" + (box.width >= viewWidth * factor - 2 ? " fr-wide-move" : "")
                            }
                            title={"Move " + n.name}
                            aria-label={"Move " + n.name}
                            style={{
                              left: Math.max(0, Math.min(box.left, area - 160)),
                              top: Math.max(0, box.top - 22),
                            }}
                            onPointerDown={(e) => builderActive && !["absolute","fixed"].includes(effective(n,device).position) ? startPlacement(e,n) : pointer(e, "move")}
                          >
                            <GripVertical />
                            <span>{n.name}</span>
                          </button>
                          <button
                            className="ms-resize"
                            title="Resize"
                            style={{ left: box.right - 5, top: box.bottom - 5 }}
                            onPointerDown={(e) => pointer(e, "resize")}
                          />
                        </>
                      )}
                    </LayerHandles>
                  )}
                  </>
                }}</CanvasViewport>
              ) : (
                <WritingSurface
                  {...{ d, selected, select, update, canMove }}
                  focus={focusWriter}
                  undo={travel}
                  help={() => dialog("Keyboard shortcuts")}
                >
                  <article>
                    <textarea
                      rows={1}
                      className="ms-title"
                      aria-label="Title"
                      onFocus={() => setPost(true)}
                      placeholder="Προσθήκη τίτλου"
                      onKeyDown={(e) => {
                        if (e.key !== "Enter" || e.nativeEvent.isComposing) return
                        e.preventDefault()
                        let first = d.nodes[0]
                        if (
                          !first ||
                          !["Heading", "Text"].includes(first.type) ||
                          !canMove(first)
                        ) {
                          first = writingBlock("Text")
                          update((x) => x.nodes.unshift(first))
                        }
                        select(first.id)
                        focusWriter({ id: first.id })
                      }}
                      value={d.title}
                      onChange={(e) => update((x) => (x.title = e.target.value))}
                    />
                    {ready && d.nodes.map(writeBlock)}
                    <div
                      className={
                        "wp-append" +
                        (d.nodes.at(-1)?.type === "Text" &&
                        !d.nodes.at(-1)?.p.text &&
                        !d.nodes.at(-1)?.bind.text
                          ? " wp-has-empty"
                          : "")
                      }
                    >
                      <button onClick={() => appendParagraph()}>
                        Πληκτρολόγησε / για εισαγωγή block
                      </button>
                      <button aria-label="Add block" onClick={() => appendParagraph(true)}>
                        <Plus />
                      </button>
                    </div>
                  </article>
                </WritingSurface>
              )}
            </div>
            <aside className="ms-right">
              {!design ? (
                <div className="ms-tabs">
                  <button className={post ? "active" : ""} onClick={() => setPost(true)}>
                    Άρθρο
                  </button>
                  <button className={!post ? "active" : ""} onClick={() => setPost(false)}>
                    Block
                  </button>
                  <button aria-label="Close settings" onClick={() => setSettings(false)}>
                    <X />
                  </button>
                </div>
              ) : (
                <div className="ms-tabs">
                  <button
                    aria-pressed={!motionTab && contentTab}
                    className={!motionTab && contentTab ? "active" : ""}
                    onClick={() => {
                      showMotion(false)
                      showContent(true)
                      interact(false)
                    }}
                  >
                    Content
                  </button>
                  <button
                    aria-pressed={!motionTab && !contentTab && !actions}
                    className={!motionTab && !contentTab && !actions ? "active" : ""}
                    onClick={() => {
                      showMotion(false)
                      showContent(false)
                      interact(false)
                    }}
                  >
                    Style
                  </button>
                  <button
                    aria-pressed={motionTab}
                    className={motionTab ? "active" : ""}
                    onClick={() => {
                      showContent(false)
                      interact(false)
                      browsing[1](false)
                      showMotion(true)
                    }}
                  >
                    Motion
                  </button>
                  <button
                    className={"fr-sub " + (actions ? "active" : "")}
                    title="Interactions"
                    aria-label="Interactions"
                    aria-pressed={actions}
                    onClick={() => {
                      showContent(false)
                      showMotion(false)
                      interact(!actions)
                    }}
                  >
                    <Settings2 />
                  </button>
                </div>
              )}
              <div
                className="ms-scroll"
                onPointerDownCapture={(e) => {
                  if ((e.target as Element).matches(".fx-slider input")) {
                    sliderGesture.current = Symbol()
                    ;(e.target as Element).setPointerCapture(e.pointerId)
                  }
                }}
                onLostPointerCapture={() => {
                  sliderGesture.current = undefined
                }}
                key={
                  (motionTab ? "motion" : contentTab ? "content" : actions ? "action" : "style") +
                  selected
                }
              >
                {!design && !post ? (
                  n ? (
                    <ArticlePanel
                      block={n}
                      docs={docs}
                      patch={patch}
                      locked={!canMove(n)}
                      design={() => switchEditor("Design")}
                    />
                  ) : (
                    <section className="ms-section">Επίλεξε block</section>
                  )
                ) : motionTab && design ? (
                  <MotionPanel
                    launch={() => setTimeline(true)}
                    {...{ docs, selected, select }}
                    page={d}
                    patch={(values) => n && patch(n.id, { p: values })}
                    update={(target, values) =>
                      change(
                        (next) => Object.assign(next[target].data, values),
                        target,
                        sliderGesture.current,
                      )
                    }
                    replay={() => replay((i) => i + 1)}
                  />
                ) : n && design ? (
                  <>
                  {builderActive && <LayerTest page={d} widget={docs[n.p.widget]} layer={n} update={update}
                    choose={(id,b)=>{setActiveB(b);select(id);mark([])}}
                    setup={token=>showPanel("analytics",token)} />}
                  {linkedOverlays(layers).get(n.id)?.map(o=><button type="button" className="ms-row" key={o.id} onClick={()=>{select(o.id);revealLayer(o.id);showContent(true);showMotion(false)}}>Edit {o.name} · {overlayEvent(o)}</button>)}
                  <Inspector
                    previewGuide={previewGuide}
                    {...editor}
                    {...{ n, device, actions, contentTab, detach }}
                    addPanel={addPanel}
                    upgradePanels={upgradePanels}
                    editPanel={id=>{select(id);revealLayer(id)}}
                    noticeVersion={noticeEditor.id===n.id?noticeEditor.version:0}
                    widget={() => void widget()}
                    remove={() => remove()}
                    duplicate={() => duplicateSelection()}
                    editable={!!find(d.nodes, n.id)}
                    selectionCount={multi.length ? selectedLayers().length : 1}
                    patch={(delta) => patch(n.id, delta)}
                  /></>
                ) : (
                  <>
                    {!design && (
                      <section className="wp-document-status">
                        <span
                          className="ws-status"
                          data-status={w.live[d.id] ? "Published" : "Draft"}
                        >
                          {w.live[d.id] ? "Δημοσιευμένο" : "Προσχέδιο"}
                        </span>
                        <small>
                          {stats?.words} λέξεις · {stats?.minutes}{" "}
                          {stats?.minutes === 1 ? "λεπτό" : "λεπτά"} ανάγνωσης
                        </small>
                        <code>{pathOf(d, docs)}</code>
                      </section>
                    )}
                    <Settings {...editor} owner={owner} writer={!design} />
                    {owner && d.kind !== "site" && (
                      <div className="ins-actions ins-document">
                        <button
                          className="ins-delete"
                          onClick={() => deleteDocument(d, () => open("home"))}
                        >
                          <Trash2 />
                          Delete {d.kind}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </aside>
          </main>
          {!design && (
            <>
              <footer className="wp-crumb">
                Άρθρο <ChevronRight />
                {n?.type === "Text" ? "Paragraph" : n?.name || d.title}
              </footer>
              <footer className="wp-demo">
                <b>{local ? "Δοκιμή" : "Προβολή"}</b>
                <button aria-pressed={!fields.length} onClick={() => toggleFields([])}>
                  Μέσα στο σχέδιο
                </button>
                <button
                  aria-pressed={!!fields.length}
                  onClick={() => toggleFields(d.nodes.filter((b) => !canMove(b)).map((b) => b.id))}
                >
                  Με πεδία
                </button>
                {local && <button onClick={() => appendParagraph(true)}>Δοκιμή /</button>}
                <button onClick={local ? resetExample : historyDialog}>
                  {local ? "Επαναφορά" : "Ιστορικό"}
                </button>
                <span>
                  {local ? (
                    "Οι αλλαγές αποθηκεύονται τοπικά."
                  ) : (
                    <a href={studioPath(siteId, "cms")}>{title} · CMS ↗</a>
                  )}
                </span>
              </footer>
            </>
          )}
        </>
      )}
      {modal && (
        <StudioDialog
          name={modal}
          title={title}
          busy={busy}
          dark={hub ? workspaceDark : design}
          close={() => dialog("")}
        >
          {market && (modal === updateLabel || modal === "Template draft" || modal === "Local draft") ? (
            <div className="fr-notice">
              <p>{modal !== updateLabel ? "Changes are saved privately until you confirm the template update." :
                market.unpublished ? "Save this design to the existing template? It will stay unpublished." :
                "Replace the Marketplace preview and design for new installs? Existing websites, views and installs will stay unchanged."}</p>
              {issue && <p role="alert">{issue}</p>}
              {modal === updateLabel && <button className="ms-blue" disabled={busy} onClick={() => void run(async()=>{
                await save()
                const snapshot = workspace.snapshot()
                if (!snapshot) throw Error("Draft unavailable")
                await request(url,{op:"update",approved:true,revision:market.revision,generation:snapshot.generation,docs:snapshot.docs})
                window.location.assign(back)
              })}>{updateLabel}</button>}
            </div>
          ) : modal === "Team" || modal === "Local draft" ? (
            <div className={local ? "fr-notice" : ""}>
              {local ? (
                <>
                  <p>
                    Οι αλλαγές της δοκιμής αποθηκεύονται σε αυτόν τον browser. Για δημοσίευση ή
                    συνεργασία, δημιούργησε project με το πρότυπο Studio.
                  </p>
                  <a href="/dashboard?new=1">Δημιουργία project ↗</a>
                </>
              ) : (
                <TeamAccess siteId={siteId} onChange={setMembers} />
              )}
            </div>
          ) : modal === "Insert" ? (
            <InsertLibrary triggerLabel={n&&!overlayEvent(n)?n.name:undefined} notification={notice&&n?{label:n.name,event:notice.event,exists:notice.exists,apply:()=>{
              if(!notice.exists) patch(n.id,{p:notice.patch})
              openNoticeEditor(prev=>({id:n.id,version:prev.version+1}))
              dialog("")
              showMotion(false)
              showContent(true)
              interact(false)
            }}:undefined} items={blocks} add={insertEntry} drag={design ? drag : undefined}>
                {design && !local && (
                  <button
                    disabled={busy}
                    onClick={async () => {
                      const prompt = await ask("Describe a section to generate")
                      if (prompt?.trim())
                        void run(async () => {
                          const result = await request("/api/generate/component", { prompt })
                          if (!result?.tree) throw Error("No section returned")
                          insert(result.tree)
                        })
                    }}
                  >
                    Generate section
                  </button>
                )}
            </InsertLibrary>
          ) : modal === "Keyboard shortcuts" ? (
            <WritingShortcuts />
          ) : modal === "History" ? (
            <VersionPanel
              items={history}
              {...{ owner, busy, issue }}
              checkpoint={(label) =>
                run(async () => {
                  await save(label)
                  versions(await request(url + "?get=history"))
                })
              }
              restore={(op, version) => run(() => apply({ op, version }))}
            />
          ) : modal === "Publish" ? (
            <PublishPanel
              {...{
                w,
                docs,
                live,
                result,
                ids,
                pick,
                required,
                releaseIds,
                publishTarget,
                website,
                busy,
                issue,
                preview: previewSite,
              }}
              update={(id, key, value) =>
                change((next) => {
                  if (value) next[id].data[key] = value
                  else delete next[id].data[key]
                }, id)
              }
              unpublish={() =>
                run(async () => {
                  if (await apply({ op: "unpublishArticle", id: publishTarget })) {
                    dialog("")
                    toast.success("Article unpublished")
                  }
                })
              }
              publish={() =>
                run(async () => {
                  if (await apply({ op: "publish", ids })) {
                    dialog("")
                    toast.success("Changes published")
                  }
                })
              }
            />
          ) : null}
        </StudioDialog>
      )}
    </div>
  )
}
