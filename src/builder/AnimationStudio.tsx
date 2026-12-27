"use client"
import {
  Fragment,
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type MouseEvent,
} from "react"
import { splitLane } from "./splitKeys"
import { useCallback } from "react"
import { keyId, type KeyLane } from "./keyGroups"
import { useKeySelection } from "./useKeySelection"
import { SplitRows } from "./SplitRows"
import { parseSplit } from "./SplitText"
import { SplitPanel } from "./SplitPanel"
import { CurveEditor } from "./CurveEditor"
import { TimelineSurface } from "./TimelineSurface"
import * as Area from "@radix-ui/react-scroll-area"
import { createPortal } from "react-dom"
import {
  Spline,
  PanelRight,
  PanelBottom,
  Maximize2,
  Minimize2,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Diamond,
  Eye,
  Flag,
  Film,
  Magnet,
  Monitor,
  Mouse,
  Pin,
  Clock,
  Pause,
  Play,
  Plus,
  Redo2,
  Repeat,
  RotateCcw,
  Scaling,
  SkipBack,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  X,
} from "lucide-react"
import { layout, walk, devices, type Device, type Dict, type Doc, type Library } from "./model"
import {
  layerClip,
  layerTick,
  sectionTick,
  trimClip,
  fullClip,
  type LayerClip,
  properties,
  propertyChannels,
  type Property,
  encodeProperties,
  readProperties,
  durationOf,
  easings,
  limits,
  putKey,
  rest,
  sample,
  trackFor,
  trackKeys,
  type Frame,
} from "./timeline"
import {
  connectScroll,
  dragRange,
  masterRange,
  scrollSettings,
  readScenes,
  type Progress,
  type ScrollState,
} from "./scrollSequence"
import { PreviewCart } from "./Shop"
import { Sheet } from "./view"
import "./animation-studio.css"

const propertyNames = {
  position: "Position",
  scale: "Scale",
  rotation: "Rotation",
  opacity: "Opacity",
  blur: "Blur",
}
const examples: Record<Property, Partial<Frame>> = {
  position: { y: 80 },
  scale: { scale: 60 },
  rotation: { rotate: -45 },
  opacity: { opacity: 0 },
  blur: { blur: 16 },
}
const widths = { desktop: 1200, tablet: 900, phone: 390 }
const presets = [
  { name: "Rise", icon: ArrowUp, from: { y: 90, opacity: 0 } },
  { name: "Focus", icon: Eye, from: { blur: 22, opacity: 0 } },
  { name: "Zoom", icon: Scaling, from: { scale: 60, opacity: 0 } },
  { name: "Turn", icon: RotateCcw, from: { rotate: -50, scale: 70, opacity: 0 } },
]
const clock = (ms: number) => (ms / 1000).toFixed(2) + "s"
const Preview = memo(function Preview({
  docs,
  page,
  siteId,
}: {
  docs: Library
  page: Doc
  siteId: string
}) {
  return (
    <PreviewCart>
      <Sheet {...{ docs, page, siteId }} preview sequencing />
    </PreviewCart>
  )
})

type Props = {
  docs: Library
  page: Doc
  siteId: string
  initial: Device
  selected: string
  patchTimelines: (
    key: string,
    changes: Map<string, string>,
    gesture?: symbol,
    splits?: Map<string, string>,
  ) => void
  patch: (id: string, fields: Dict, gesture?: symbol) => void
  settings: (data: Dict, gesture?: symbol) => void
  close: () => void
  travel: (undo: boolean) => void
  undo: boolean
  redo: boolean
}
export default function AnimationStudio({
  docs,
  page,
  siteId,
  initial,
  selected,
  patch,
  patchTimelines,
  settings,
  close,
  travel,
  undo,
  redo,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const lanes = useRef<HTMLDivElement>(null)
  const gesture = useRef<symbol | undefined>(undefined)
  const [easy, setEasy] = useState(() => localStorage.getItem("motion:mode") !== "advanced")
  const [side, setSide] = useState(true)
  const [timeline, setTimeline] = useState(true)
  const [full, setFull] = useState(false)
  const [height, setHeight] = useState(0)
  function changeMode(simple: boolean) {
    batch.clear()
    batch.closeLibrary()
    showGraph(false)
    showDetail(false)
    setEasy(simple)
    setSide(true)
    setTimeline(true)
    localStorage.setItem("motion:mode", simple ? "easy" : "advanced")
  }
  const [available, measure] = useState(0)
  const [device, resize] = useState(initial)
  const [manual, setPosition] = useState(0)
  const {
    scrollFrom,
    scrollTo,
    pinStart,
    pinDistance,
    scrollPin,
    timelineMs,
    scrollScenes,
    masterFrom,
    masterTo,
  } = page.data
  // Keep the scroll binding alive while keyframes are edited in place.
  const scrollConfig = useMemo(
    () => ({
      scrollFrom,
      scrollTo,
      pinStart,
      pinDistance,
      scrollPin,
      timelineMs,
      scrollScenes,
      masterFrom,
      masterTo,
    }),
    [
      scrollFrom,
      scrollTo,
      pinStart,
      pinDistance,
      scrollPin,
      timelineMs,
      scrollScenes,
      masterFrom,
      masterTo,
    ],
  )
  const scrolling = page.data.timelineDriver === "scroll"
  const binding = useRef<ReturnType<typeof connectScroll> | null>(null)

  const roots = useMemo(() => layout(page, docs), [page, docs])
  const scenes = useMemo(() => {
    const current = scrolling ? readScenes(scrollConfig) : new Map<string, Dict>()
    const ids = new Set(roots.map((b) => b.id))
    for (const id of current.keys()) if (!ids.has(id)) current.delete(id)
    return current
  }, [scrollConfig, scrolling, roots])
  const [graph, showGraph] = useState(false)
  const [detail, showDetail] = useState(false)
  const master = scrolling && !detail
  const [collapsed, collapse] = useState<Set<string>>(new Set())
  const [progress, report] = useState<Progress>(new Map())
  const [id, pick] = useState(selected)
  const [unfolded, unfold] = useState<Set<string>>(new Set())
  const [pickedProperty, selectProperty] = useState<{ id: string; prop: Property }>()
  const allTracks = useMemo(
    () =>
      roots.flatMap((root) =>
        walk([root]).map((block) => {
          const parts = readProperties(trackFor(block.p, device))
          return {
            parts,
            block,
            root,
            scope: scenes.has(root.id) ? root.id : "",
            range: layerClip(block.p, device),
            frames: Array.from(
              new Map(properties.flatMap((p) => parts[p]).map((f) => [f.at, f])).values(),
            ).sort((a, b) => a.at - b.at),
          }
        }),
      ),
    [roots, scenes, device],
  )
  const active =
    allTracks.find((t) => t.block.id === id) ||
    allTracks.find((t) => t.frames.length) ||
    allTracks[0]
  const scope = active?.scope || ""
  const groups = useMemo(() => {
    const result = new Map<string, typeof allTracks>()
    if (allTracks.some((t) => !t.scope)) result.set("", [])
    for (const t of allTracks) {
      if (!result.has(t.scope)) result.set(t.scope, [])
      result.get(t.scope)!.push(t)
    }
    return result
  }, [allTracks])
  const tracks = groups.get(scope) || []
  const overview = useMemo(
    () =>
      Array.from(groups, ([sid, group]) => ({
        sid,
        title: sid ? roots.indexOf(group[0].root) + 1 + " · " + group[0].root.name : "Page",
        keys: Array.from(
          new Set(group.flatMap((t) => t.frames.map((f) => sectionTick(t.range, f.at)))),
        ),
      })),
    [groups, roots],
  )
  const local = scenes.get(scope)
  const config = local || page.data
  const scrollState = progress.get(scope) ?? {
    tick: 0,
    percent: 0,
    available: false,
    from: 0,
    to: 100,
  }
  const position = scrolling ? scrollState.tick : manual
  const structure = JSON.stringify(roots.map((b) => b.id))
  function saveScenes(next: Map<string, Dict>, group?: symbol) {
    play(false)
    settings(
      {
        scrollPin: "",
        ...(scrollPin ? { masterFrom: "", masterTo: "" } : {}),
        scrollScenes: JSON.stringify(
          roots.filter((b) => next.has(b.id)).map((b) => next.get(b.id)),
        ),
      },
      group,
    )
  }
  function configure(fields: Dict, group?: symbol) {
    if (!local) return settings(fields, group)
    saveScenes(new Map(scenes).set(scope, { ...local, ...fields }), group)
  }
  function addScene(target: string) {
    const next = new Map(scenes)
    if (!scenes.size && scrollPin && roots.some((b) => b.id === scrollPin)) {
      next.set(scrollPin, {
        id: scrollPin,
        scrollPin,
        pinStart,
        pinDistance,
        timelineMs,
        pausePoints: page.data.pausePoints,
        masterFrom,
        masterTo,
      })
    }
    if (!next.has(target)) next.set(target, { id: target, scrollPin: target, timelineMs })
    showDetail(false)
    saveScenes(next)
    pick(target)
  }
  function focusScene(target: string) {
    play(false)
    const group = groups.get(target) || []
    const row = group.find((t) => t.frames.length) || group[0]
    if (row) pick(row.block.id)
  }
  function seek(tick: number) {
    binding.current?.seek(tick, scope)
    if (scrolling) report((previous) => new Map(previous).set(scope, { ...scrollState, tick }))
    setPosition(tick)
  }
  const [playing, play] = useState(false)
  const [speed, rate] = useState(1)
  const [snap, magnet] = useState(true)
  const [zoom, magnify] = useState(1)
  const [clipboard, copy] = useState<Partial<Record<Property, Frame>>>({})
  const duration = durationOf(config)
  const loop = !scrolling && page.data.timelineLoop === "yes"
  const marks = useMemo(
    () =>
      (config.pausePoints || "")
        .split(",")
        .map(Number)
        .filter((x) => Number.isFinite(x) && x > 0 && x < 1000)
        .sort((a, b) => a - b),
    [config.pausePoints],
  )
  function mark() {
    if (!position || position === 1000) return
    play(false)
    configure({
      pausePoints: (marks.includes(position)
        ? marks.filter((x) => x !== position)
        : [...marks, position]
      ).join(","),
    })
  }
  const block = active?.block
  const property: Property =
    pickedProperty && pickedProperty.id === block?.id
      ? pickedProperty.prop
      : (properties.find((p) => active?.parts[p].length) ?? "position")
  const frames = active?.parts[property] || []
  const range = active?.range ?? fullClip
  const localAt = layerTick(range, position)
  const exact = frames.find((f) => f.at === localAt)
  const pose = sample(frames, localAt)
  const clip = clipboard[property]
  function copyKey() {
    batch.clearClipboard()
    copy((previous) => ({ ...previous, [property]: pose }))
  }
  const key = trackKeys[device]
  const inherited = device !== "desktop" && !block?.p[key]
  const width = widths[device]
  const scale = Math.min(1, Math.max(0.05, (available - 32) / width))

  useLayoutEffect(() => {
    const modal = dialog.current!,
      view = stage.current!
    modal.showModal()
    const observer = new ResizeObserver(() => measure(view.clientWidth))
    measure(view.clientWidth)
    observer.observe(view)
    return () => {
      observer.disconnect()
      modal.close()
    }
  }, [])
  useLayoutEffect(() => {
    stage.current!.style.setProperty("--seq-delay", -((position * duration) / 1000) + "ms")
  }, [position, duration, playing])
  useLayoutEffect(() => {
    if (!block || !available) return
    const view = stage.current!
    const el = view.querySelector<HTMLElement>('[data-layer="' + CSS.escape(block.id) + '"]')
    if (!el) return
    el.dataset.seqSelected = "true"
    const box = el.getBoundingClientRect(),
      bounds = view.getBoundingClientRect()
    if (!master && (box.bottom < bounds.top || box.top > bounds.bottom))
      view.scrollTop += box.top - bounds.top - Math.max(20, (bounds.height - box.height) / 2)
    return () => {
      delete el.dataset.seqSelected
    }
  }, [block?.id, available, device])
  useLayoutEffect(() => {
    const site = stage.current?.querySelector<HTMLElement>(".md-site")
    if (!scrolling || !site || !available) return
    const controller = connectScroll(site, scrollConfig, report)
    binding.current = controller
    return () => {
      controller.destroy()
      binding.current = null
    }
  }, [scrolling, scrollConfig, device, available, structure])
  const pagePercent = progress.get("")?.percent ?? 0
  function pageKeys(breakpoints = false) {
    return overview
      .flatMap(({ sid, keys }) => {
        const r = progress.get(sid)
        if (!r) return []
        const points = breakpoints
          ? ((scenes.get(sid) || page.data).pausePoints || "")
              .split(",")
              .map(Number)
              .filter((x) => x > 0 && x < 1000)
          : keys
        return points.map((at) => r.from + ((r.to - r.from) * at) / 1000)
      })
      .sort((a, b) => a - b)
  }
  const current = useRef(0)
  useLayoutEffect(() => {
    current.current = master ? pagePercent * 10 : position
  }, [position, master, pagePercent])
  useEffect(() => {
    if (!playing) return
    const start = performance.now(),
      base = current.current
    const stop = master
      ? (pageKeys(true).find((x) => x > base / 10 + 0.05) ?? 100)
      : (marks.find((x) => x > base) ?? (loop && marks.length ? 1000 + marks[0] : Infinity))
    let raf = 0
    function tick(now: number) {
      if (master) {
        const value = base / 10 + ((now - start) * speed * 100) / (4000 * Math.max(scenes.size, 1))
        binding.current?.scrub(Math.min(stop, value))
        if (value >= stop) play(false)
        else raf = requestAnimationFrame(tick)
        return
      }
      const next = base + (Math.max(0, now - start) * 1000 * speed) / duration
      if (next >= stop) {
        seek(stop % 1000)
        play(false)
        return
      }
      if (next >= 1000 && !loop) {
        seek(1000)
        play(false)
        return
      }
      seek(Math.floor(next % 1000))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, speed, duration, loop, marks, scope, master, scenes.size])

  function go(at: number) {
    play(false)
    seek(Math.min(1000, Math.max(0, at)))
  }
  function toggle() {
    if (!playing && master && pagePercent >= 99.99) current.current = 0
    if (!master && !playing && position === 1000) seek(0)
    play(!playing)
  }
  function write(next: Frame[], group?: symbol) {
    if (active) writePart(active, property, next, group)
  }
  type Track = (typeof allTracks)[number]
  function writePart(track: Track, prop: Property, next: Frame[], group?: symbol) {
    patch(track.block.id, { [key]: encodeProperties({ ...track.parts, [prop]: next }) }, group)
  }
  function focusPart(track: Track, prop: Property) {
    setUnit({ id: "", index: -1, graph: false })
    play(false)
    pick(track.block.id)
    selectProperty({ id: track.block.id, prop })
  }
  function jump(track: Track, at: number) {
    const tick = sectionTick(track.range, at)
    if (master) binding.current?.seek(tick, track.scope)
    else go(tick)
  }
  function toggleLayer(track: Track) {
    play(false)
    const id = track.block.id
    pick(id)
    const next = new Set(unfolded)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    unfold(next)
  }
  function addPreset(from: Partial<Frame>) {
    if (!active) return
    const auto =
      !active.frames.length && range.start === 0 && range.end === 1000 && !block.p[key + "Clip"]
    const start = auto && !easy ? Math.min(990, Math.round(position)) : range.start
    const end = auto ? Math.min(1000, start + Math.round(1000000 / duration)) : range.end
    const next = { ...active.parts }
    const affected = properties.filter((prop) =>
      propertyChannels[prop].some((c) => from[c] !== undefined),
    )
    for (const prop of affected) {
      const first = !easy && next[prop].length ? Math.min(990, localAt) : 0
      const last =
        !easy && next[prop].length
          ? Math.min(1000, first + Math.round(1000000000 / (duration * (end - start))))
          : 1000
      next[prop] = putKey(putKey(next[prop], { ...rest, ...from, at: first }), {
        ...rest,
        at: last,
      })
    }
    focusPart(active, affected[0])
    patch(block.id, {
      [key]: encodeProperties(next),
      ...(auto ? { [key + "Clip"]: start + "," + end } : {}),
    })
    go(
      auto || easy
        ? start
        : sectionTick(range, active.parts[affected[0]].length ? Math.min(990, localAt) : 0),
    )
  }
  function edit(values: Partial<Frame>, group?: symbol) {
    play(false)
    if (position < range.start || position > range.end) go(sectionTick(range, localAt))
    write(putKey(frames, { ...pose, ...values }), group)
  }
  function remove() {
    if (exact) write(frames.filter((f) => f.at !== localAt))
  }
  function pointerTime(e: MouseEvent<HTMLElement>) {
    return pointerTimeOnStrip(e.clientX, e.currentTarget)
  }
  function pointerTimeOnStrip(clientX: number, el: HTMLElement) {
    const rect = el.getBoundingClientRect()
    const grid = snap ? 10 : 1
    return Math.max(
      0,
      Math.min(1000, Math.round(((clientX - rect.left) * 1000) / rect.width / grid) * grid),
    )
  }
  function setLayerRange(id: string, next: LayerClip, group?: symbol) {
    patch(id, { [key + "Clip"]: next.start + "," + next.end }, group)
  }
  function dragLayerRange(
    e: PointerEvent<HTMLElement>,
    id: string,
    initial: LayerClip,
    part: "start" | "end" | "move",
    percent: number,
  ) {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    play(false)
    pick(id)
    const width =
      (e.currentTarget.closest(".seq-strip")!.getBoundingClientRect().width * percent) / 100
    if (width <= 0) return
    const x = e.clientX,
      group = Symbol()
    let last = 0
    watchDrag((event) => {
      const step = snap && !event.altKey ? 10 : 1
      const delta = step * Math.round((1000 * (event.clientX - x)) / width / step)
      if (delta === last) return
      last = delta
      setLayerRange(id, trimClip(initial, part, delta), group)
    })
  }
  function dragProperty(e: PointerEvent<HTMLElement>, track: Track, prop: Property, frame?: Frame) {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    focusPart(track, prop)
    const keys = track.parts[prop]
    const lane = e.currentTarget.parentElement!
    const rect = lane.getBoundingClientRect()
    if (!rect.width) return
    const anchor = frame?.at ?? pointerTimeOnStrip(e.clientX, lane)
    jump(track, anchor)
    const start = e.clientX,
      gesture = Symbol()
    const index = frame ? keys.indexOf(frame) : 0
    const left = (keys[index - 1]?.at ?? -1) + 1
    const right = (keys[index + 1]?.at ?? 1001) - 1
    watchDrag((event) => {
      const step = snap && !event.altKey ? 10 : 1
      const delta = Math.round(((event.clientX - start) * 1000) / rect.width / step) * step
      if (frame) {
        const at = Math.min(right, Math.max(left, frame.at + delta))
        batch.select(new Set([keyId(track.block.id, prop, at)]))
        writePart(track, prop, putKey(keys, { ...frame, at }, frame.at), gesture)
        jump(track, at)
      } else {
        const dt = Math.max(-keys[0].at, Math.min(1000 - keys[keys.length - 1].at, delta))
        writePart(
          track,
          prop,
          keys.map((f) => ({ ...f, at: f.at + dt })),
          gesture,
        )
        jump(track, anchor + dt)
      }
    })
  }
  function moveLayer(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    const target = (e.target as Element).closest<HTMLElement>("[data-layer]")
    const track = allTracks.find((t) => t.block.id === target?.dataset.layer)
    if (!track) return
    play(false)
    pick(track.block.id)
    if (easy || e.pointerType === "touch") return
    e.preventDefault()
    const { clientX, clientY } = e,
      group = Symbol()
    const initialPose = sample(
      track.parts.position,
      layerTick(track.range, scrolling ? (progress.get(track.scope)?.tick ?? position) : position),
    )
    let moving = false
    watchDrag((event) => {
      const dx = event.clientX - clientX,
        dy = event.clientY - clientY
      if (!moving && Math.hypot(dx, dy) < 3) return
      moving = true
      const x = Math.max(-2400, Math.min(2400, Math.round(initialPose.x + dx / scale)))
      const y = Math.max(-2400, Math.min(2400, Math.round(initialPose.y + dy / scale)))
      focusPart(track, "position")
      writePart(track, "position", putKey(track.parts.position, { ...initialPose, x, y }), group)
    })
  }
  function watchDrag(
    move: (event: globalThis.PointerEvent) => void,
    finish?: (commit: boolean) => void,
  ) {
    const modal = dialog.current!
    function done(event: Event) {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", done)
      window.removeEventListener("pointercancel", done)
      modal.removeEventListener("close", done)
      finish?.(event.type === "pointerup")
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", done)
    window.addEventListener("pointercancel", done)
    modal.addEventListener("close", done)
  }

  function scrub(percent: number) {
    play(false)
    binding.current?.scrub(percent)
  }
  function ruler(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const move = (x: number) => scrub((100 * (x - rect.left)) / rect.width)
    move(e.clientX)
    watchDrag((event) => move(event.clientX))
  }
  function setRange(sid: string, fields: Dict, gesture: symbol) {
    if (!sid) return settings(fields, gesture)
    saveScenes(new Map(scenes).set(sid, { ...scenes.get(sid)!, ...fields }), gesture)
  }
  function moveRange(e: PointerEvent<HTMLElement>, sid: string, part: "from" | "move" | "to") {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const initial = progress.get(sid)
    if (!initial) return
    const strip = e.currentTarget.closest(".seq-strip")!.getBoundingClientRect()
    const x = e.clientX
    const gesture = Symbol()
    focusScene(sid)
    let draft: ReturnType<typeof dragRange> | undefined
    watchDrag(
      (event) => {
        draft = dragRange(
          initial,
          part,
          (100 * (event.clientX - x)) / strip.width,
          snap && !event.altKey,
        )
        binding.current?.previewRange(sid, draft)
      },
      (commit) => {
        if (!draft) return
        if (!commit) return binding.current?.previewRange(sid)
        setRange(sid, { masterFrom: String(draft.from), masterTo: String(draft.to) }, gesture)
      },
    )
  }
  const isText = (type: string) => ["Text", "Heading", "Quote"].includes(type)
  const [unit, setUnit] = useState({ id: "", index: -1, graph: false })
  const [counts, setCounts] = useState<Record<string, number>>({})
  const reportCount = useCallback(
    (id: string, n: number) => setCounts((old) => (old[id] === n ? old : { ...old, [id]: n })),
    [],
  )
  const keyLanes = useMemo<KeyLane[]>(
    () =>
      (master ? allTracks : tracks).flatMap((track) => {
        const r = master ? progress.get(track.scope) : undefined
        const start = (r?.from ?? 0) * 10
        const length = ((r?.to ?? 100) * 10 - start) / 1000
        const parent = {
          id: track.block.id,
          parts: track.parts,
          start: start + length * track.range.start,
          end: start + length * track.range.end,
        }
        const c = parseSplit(track.block.p.splitText, counts[parent.id])
        const n = counts[parent.id] ?? 0
        const ms =
          (durationOf(scenes.get(track.scope) || page.data) *
            (track.range.end - track.range.start)) /
          1000
        return c && n
          ? [parent, ...Array.from({ length: n }, (_, i) => splitLane(parent, c, i, n, ms))]
          : [parent]
      }),
    [master, allTracks, tracks, progress, counts, scenes, page.data],
  )

  const batch = useKeySelection({
    split: (ids, raw) => {
      const t = allTracks.find((t) => ids.includes(t.block.id) && isText(t.block.type))
      if (!t) return false
      unfold((prev) => new Set(prev).add(t.block.id))
      setUnit({ id: t.block.id, index: -1, graph: false })
      patch(t.block.id, { splitText: raw })
      pick(t.block.id)
      play(false)
      return true
    },
    scrolling,
    siteId,
    presets: docs.site.data.motionPresets,
    area: lanes,
    scope: JSON.stringify([device, master, master ? "" : scope, scrolling]),
    master,
    duration,
    snap,
    playhead: master ? pagePercent * 10 : position,
    lanes: keyLanes,
    pause: () => play(false),
    watch: watchDrag,
    seek: (at) => (master ? scrub(at / 10) : go(at)),
    apply: (changes, gesture) => {
      const configs = new Map<string, NonNullable<ReturnType<typeof parseSplit>>>()
      for (const lane of keyLanes) {
        const u = lane.unit
        if (!u || !changes.has(lane.id)) continue
        const config = configs.get(u.parent) ?? { ...u.config, units: { ...u.config.units } }
        config.units[u.index] = JSON.parse(changes.get(lane.id)!)
        configs.set(u.parent, config)
        changes.delete(lane.id)
      }
      patchTimelines(
        key,
        changes,
        gesture,
        new Map([...configs].map(([id, c]) => [id, JSON.stringify(c)])),
      )
    },
  })
  useEffect(() => {
    if (batch.storeVisible || batch.library) setSide(true)
  }, [batch.storeVisible, batch.library])
  function layerRows(track: Track, from: number, width: number) {
    const { block: b, range: r, frames: keys } = track
    const expanded = unfolded.has(b.id)
    const split = expanded && parseSplit(b.p.splitText, counts[b.id])
    const cursor = master ? pagePercent : position / 10
    const start = from + (width * r.start) / 1000
    const size = (width * (r.end - r.start)) / 1000
    const here = layerTick(r, master ? (progress.get(track.scope)?.tick ?? 0) : position)
    function scrubRow(e: PointerEvent<HTMLDivElement>) {
      pick(b.id)
      if (master) ruler(e)
      else go(pointerTime(e))
    }
    return (
      <Fragment key={b.id}>
        <div
          {...batch.target(b.id, [b.id])}
          className="seq-track seq-child"
          data-track={b.id}
          data-current={b.id === block?.id}
        >
          <button
            aria-expanded={expanded}
            aria-label={b.name + " property tracks"}
            title={b.name + " · Property tracks"}
            onClick={() => toggleLayer(track)}
          >
            <ChevronRight />
            <span>{b.name}</span>
            <small>{keys.length || ""}</small>
          </button>
          <div className="seq-strip" onPointerDown={scrubRow}>
            {!master &&
              marks.map((at) => (
                <span key={at} className="seq-guide" style={{ left: at / 10 + "%" }} />
              ))}
            <div
              className="seq-subrange"
              data-empty={!keys.length}
              title={
                b.name + " · " + r.start / 10 + "% – " + r.end / 10 + "% · Double-click for graph"
              }
              style={{
                left: from + (width * r.start) / 1000 + "%",
                width: (width * (r.end - r.start)) / 1000 + "%",
              }}
              onDoubleClick={() => {
                pick(b.id)
                showGraph(true)
              }}
              onPointerDown={(e) => dragLayerRange(e, b.id, r, "move", width)}
            >
              <span>
                {r.start / 10}% – {r.end / 10}%
              </span>
              {(["start", "end"] as const).map((part) => (
                <button
                  key={part}
                  className={"seq-layer-grip " + part}
                  aria-label={b.name + " clip " + part}
                  onPointerDown={(e) => dragLayerRange(e, b.id, r, part, width)}
                  onKeyDown={(e) => {
                    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return
                    e.preventDefault()
                    e.stopPropagation()
                    setLayerRange(
                      b.id,
                      trimClip(r, part, (e.key === "ArrowLeft" ? -1 : 1) * (e.altKey ? 1 : 10)),
                    )
                  }}
                />
              ))}

              {keys.map((f) => (
                <button
                  key={f.at}
                  className="seq-key"
                  style={{ left: f.at / 10 + "%" }}
                  data-keyids={JSON.stringify(
                    properties
                      .filter((p) => track.parts[p].some((k) => k.at === f.at))
                      .map((p) => keyId(b.id, p, f.at)),
                  )}
                  data-chosen={properties.some((p) => batch.selected.has(keyId(b.id, p, f.at)))}
                  aria-label={b.name + " at " + f.at / 10 + "%"}
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    const prop = properties.find((p) => track.parts[p].some((k) => k.at === f.at))!
                    focusPart(track, prop)
                    jump(track, f.at)
                    unfold((prev) => new Set(prev).add(b.id))
                  }}
                >
                  <Diamond />
                </button>
              ))}
            </div>
            <i style={{ left: cursor + "%" }} />
          </div>
        </div>
        {split && (
          <SplitRows
            chosen={batch.selected}
            reportCount={reportCount}
            id={b.id}
            raw={b.p.splitText}
            c={split}
            stage={stage}
            ms={(durationOf(scenes.get(track.scope) || page.data) * (r.end - r.start)) / 1000}
            left={start}
            size={size}
            cursor={cursor}
            selected={unit.id === b.id && block?.id === b.id ? unit.index : -1}
            focus={(index, curve) => {
              play(false)
              pick(b.id)
              showGraph(false)
              setUnit({ id: b.id, index, graph: curve ?? unit.graph })
            }}
            update={(config, g) => patch(b.id, { splitText: JSON.stringify(config) }, g)}
            jump={(t) => jump(track, t)}
            watch={watchDrag}
          />
        )}
        {expanded &&
          properties.map((prop) => {
            const values = track.parts[prop],
              label = propertyNames[prop]
            const selected = b.id === block?.id && property === prop
            const hasKey = values.some((f) => f.at === here)
            const value = sample(values, here)
            return (
              <div
                key={prop}
                className="seq-track seq-prop-row"
                data-property={prop}
                data-current={selected}
              >
                <span>
                  <button
                    title={label + " · Double-click for graph"}
                    onClick={() => focusPart(track, prop)}
                    onDoubleClick={() => showGraph(true)}
                  >
                    {label}
                  </button>
                  <output>
                    {propertyChannels[prop].map((c) => Math.round(value[c] * 10) / 10).join(", ")}
                  </output>
                  <button
                    aria-label={(hasKey ? "Remove " : "Add ") + label + " keyframe"}
                    aria-pressed={hasKey}
                    onClick={() => {
                      focusPart(track, prop)
                      writePart(
                        track,
                        prop,
                        hasKey ? values.filter((f) => f.at !== here) : putKey(values, value),
                      )
                      jump(track, here)
                    }}
                  >
                    <Diamond />
                  </button>
                </span>
                <div
                  className="seq-strip"
                  onPointerDown={(e) => {
                    focusPart(track, prop)
                    scrubRow(e)
                  }}
                >
                  <div
                    className="seq-property-span"
                    style={{ left: start + "%", width: size + "%" }}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      focusPart(track, prop)
                      const at = pointerTime(e)
                      if (!values.some((f) => f.at === at))
                        writePart(track, prop, putKey(values, sample(values, at)))
                      jump(track, at)
                    }}
                  >
                    {values.length > 1 && (
                      <div
                        className="seq-clip"
                        onPointerDown={(e) => dragProperty(e, track, prop)}
                        style={{
                          left: values[0].at / 10 + "%",
                          width: (values[values.length - 1].at - values[0].at) / 10 + "%",
                        }}
                      />
                    )}
                    {values.map((f) => (
                      <button
                        className="seq-key"
                        key={f.at}
                        data-grouped={!!f.group}
                        data-keyids={JSON.stringify([keyId(b.id, prop, f.at)])}
                        data-chosen={batch.selected.has(keyId(b.id, prop, f.at))}
                        aria-label={label + " keyframe " + f.at / 10 + "%"}
                        aria-pressed={selected && here === f.at}
                        title={label + " · " + f.at / 10 + "% · " + (f.curve ? "Custom" : f.ease)}
                        style={{ left: f.at / 10 + "%" }}
                        onPointerDown={(e) => dragProperty(e, track, prop, f)}
                        onClick={(e) => {
                          if (!e.detail) {
                            focusPart(track, prop)
                            jump(track, f.at)
                          }
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation()
                          showGraph(true)
                        }}
                      >
                        <Diamond />
                      </button>
                    ))}
                  </div>
                  <i style={{ left: cursor + "%" }} />
                </div>
              </div>
            )
          })}
      </Fragment>
    )
  }
  const masterRows =
    master &&
    overview.map(({ sid, title, keys }) => {
      const item = scenes.get(sid) || page.data
      const { from, to, tick } = progress.get(sid) ?? { from: 0, to: 100, tick: 0 }
      const width = to - from
      const span = { left: from + "%", width: width + "%" }
      const label = from.toFixed(1) + " – " + to.toFixed(1) + "%"
      const open = !collapsed.has(sid)
      const group = groups.get(sid)!
      return (
        <div key={sid} className="seq-group" data-current={sid === scope}>
          <div
            {...batch.target(
              "section" + sid,
              group.map((t) => t.block.id),
            )}
            className="seq-track seq-section"
            data-current={sid === scope}
          >
            <button
              title={title}
              aria-expanded={open}
              onClick={() => {
                focusScene(sid)
                const next = new Set(collapsed)
                if (open) next.add(sid)
                else next.delete(sid)
                collapse(next)
              }}
            >
              <ChevronRight />
              <span>{title}</span>
              {item.scrollPin ? <Pin /> : <Mouse />}
            </button>
            <div className="seq-strip" onPointerDown={ruler}>
              <div
                className="seq-range"
                style={span}
                title={title + " · " + label + " · Drag to move, Alt for fine control"}
                onPointerDown={(e) => moveRange(e, sid, "move")}
              >
                <div className="seq-fill" style={{ width: tick / 10 + "%" }} />
                {sid &&
                  width > 0 &&
                  Array.from(progress, ([other, r]) => {
                    const start = Math.max(from, r.from),
                      end = Math.min(to, r.to)
                    return other && other !== sid && end > start ? (
                      <div
                        key={other}
                        className="seq-overlap"
                        style={{
                          left: ((start - from) * 100) / width + "%",
                          width: ((end - start) * 100) / width + "%",
                        }}
                      />
                    ) : null
                  })}
                <b>{label}</b>
                {keys.map((at) => (
                  <em key={at} style={{ left: at / 10 + "%" }} />
                ))}
                {(["from", "to"] as const).map((part) => (
                  <button
                    key={part}
                    className={"seq-grip seq-" + part}
                    aria-label={(part === "from" ? "Start " : "End ") + title}
                    onPointerDown={(e) => moveRange(e, sid, part)}
                    onKeyDown={(e) => {
                      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return
                      e.stopPropagation()
                      e.preventDefault()
                      const next = dragRange(
                        { from, to },
                        part,
                        (e.key === "ArrowLeft" ? -1 : 1) * (e.altKey ? 0.1 : 1),
                        false,
                      )
                      setRange(
                        sid,
                        { masterFrom: String(next.from), masterTo: String(next.to) },
                        Symbol(),
                      )
                    }}
                  />
                ))}
              </div>
              <i style={{ left: pagePercent + "%" }} />
            </div>
          </div>
          {open && group.map((track) => layerRows(track, from, width))}
        </div>
      )
    })
  const deviceControls = (
    <>
      {" "}
      <div className="seq-devices">
        {devices.map((d, i) => {
          const Icon = [Monitor, Tablet, Smartphone][i]
          return (
            <button
              key={d}
              title={d}
              aria-label={d + " breakpoint"}
              aria-pressed={device === d}
              onClick={() => resize(d)}
            >
              <Icon />
              {device === d && width + "px"}
            </button>
          )
        })}
      </div>
      <button
        title="Undo"
        disabled={!undo}
        onClick={() => {
          batch.clear()
          travel(true)
        }}
      >
        <Undo2 />
      </button>
      <button
        title="Redo"
        disabled={!redo}
        onClick={() => {
          batch.clear()
          travel(false)
        }}
      >
        <Redo2 />
      </button>
    </>
  )
  return createPortal(
    <dialog
      className="seq-editor"
      data-simple={easy}
      data-full={full}
      data-side={side}
      data-mini={easy || !timeline}
      style={{ "--timeline-size": height ? height + "px" : "30dvh" } as React.CSSProperties}
      ref={dialog}
      aria-label="Animation Studio"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
          e.preventDefault()
          play(false)
          batch.clear()
          travel(!e.shiftKey)
          return
        }
        if ((e.target as HTMLElement).closest("input,select")) return
        if (easy) {
          if (e.code === "Space" && !(e.target as HTMLElement).closest("button")) {
            e.preventDefault()
            toggle()
          }
          return
        }
        if (batch.shortcuts(e)) return
        if (
          unit.id === block?.id &&
          unit.index >= 0 &&
          (e.key === "Delete" || e.key === "Backspace") &&
          dialog.current?.querySelector(".seq-split")
        ) {
          e.preventDefault()
          dialog.current.querySelector<HTMLButtonElement>("[data-unit-delete]")?.click()
          return
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c") {
          e.preventDefault()
          copyKey()
          return
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v" && clip) {
          e.preventDefault()
          edit({ ...clip, at: localAt })
          return
        }
        if (e.code === "KeyM" && !e.metaKey && !e.ctrlKey) {
          e.preventDefault()
          mark()
        }
        if (e.code === "Space") {
          e.preventDefault()
          toggle()
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault()
          if (master) scrub(pagePercent + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 1 : 0.1))
          else go(position + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 10 : 1))
        }
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault()
          remove()
        }
      }}
    >
      <Area.Root className="seq-header" type="auto">
        <Area.Viewport>
          <header className="seq-bar">
            <strong>
              <Film /> Animation Studio
            </strong>
            <div className="seq-driver mode-switch">
              <button aria-pressed={easy} onClick={() => changeMode(true)}>
                Easy
              </button>
              <button aria-pressed={!easy} onClick={() => changeMode(false)}>
                Advanced
              </button>
            </div>
            <div className="seq-driver">
              <button
                aria-pressed={!scrolling}
                onClick={() => {
                  play(false)
                  settings({ timelineDriver: "time" })
                }}
              >
                <Clock /> Time
              </button>
              <button
                aria-pressed={scrolling}
                onClick={() => {
                  play(false)
                  settings({ timelineDriver: "scroll" })
                }}
              >
                <Mouse /> Scroll
              </button>
            </div>
            {deviceControls}
            {!easy && (
              <button
                title="Toggle timeline"
                aria-label="Toggle timeline"
                aria-pressed={timeline}
                onClick={() => setTimeline(!timeline)}
              >
                <PanelBottom />
              </button>
            )}
            <button
              title="Toggle inspector"
              aria-label="Toggle inspector"
              aria-pressed={side}
              onClick={() => setSide(!side)}
            >
              <PanelRight />
            </button>
            <button
              title={full ? "Restore window" : "Full screen"}
              aria-label={full ? "Restore window" : "Full screen"}
              onClick={() => setFull(!full)}
            >
              {full ? <Minimize2 /> : <Maximize2 />}
            </button>
            <button className="seq-accent" onClick={close}>
              Done <X />
            </button>
          </header>
        </Area.Viewport>
        <Bars horizontal />
      </Area.Root>
      <Area.Root className="seq-area" type="always">
        <Area.Viewport
          className="seq-stage"
          ref={stage}
          data-playing={playing}
          onWheel={() => {
            if (scrolling) play(false)
          }}
          onTouchStart={() => {
            if (scrolling) play(false)
          }}
          onPointerDownCapture={moveLayer}
          onClickCapture={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
        >
          <div style={{ width, zoom: scale, margin: "0 auto" }}>
            <Preview docs={docs} page={page} siteId={siteId} />
          </div>
        </Area.Viewport>
        <Bars />
      </Area.Root>
      <Area.Root className="seq-area seq-sidebar" type="always">
        <Area.Viewport
          className="seq-inspector"
          key={batch.storeVisible ? "store" : batch.library ? "library" : graph ? "graph" : "props"}
        >
          <div className="seq-mobile-tools">{deviceControls}</div>
          {batch.panel}
          {easy && !batch.panel && (
            <section className="seq-simple">
              <strong>Animate a layer</strong>
              <select
                aria-label="Animation layer"
                value={block?.id || ""}
                onChange={(e) => {
                  play(false)
                  pick(e.target.value)
                }}
              >
                {allTracks.map((t) => (
                  <option key={t.block.id} value={t.block.id}>
                    {t.block.name}
                  </option>
                ))}
              </select>
              <p>Select a layer on the canvas, then choose an effect.</p>
              <div className="seq-presets">
                {presets.map(({ name, icon: Icon, from }) => (
                  <button
                    key={name}
                    disabled={!block}
                    onClick={() => {
                      addPreset(from)
                      if (master && active) jump(active, 0)
                      play(true)
                    }}
                  >
                    <Icon />
                    {name}
                  </button>
                ))}
              </div>
              <button className="seq-accent" onClick={batch.openStore}>
                Motion Store
              </button>
              {block && (
                <>
                  <strong>Timing</strong>
                  {(["start", "end"] as const).map((edge) => (
                    <label key={edge}>
                      {edge === "start" ? "Start" : "End"} ·{" "}
                      {scrolling
                        ? (range[edge] / 10).toFixed(1) + "%"
                        : clock((range[edge] * duration) / 1000)}
                      <input
                        aria-label={"Clip " + edge}
                        type="range"
                        min={edge === "start" ? 0 : range.start + 10}
                        max={edge === "start" ? range.end - 10 : 1000}
                        value={range[edge]}
                        onPointerDown={() => (gesture.current = Symbol())}
                        onPointerUp={() => (gesture.current = undefined)}
                        onChange={(e) => {
                          const at = e.target.valueAsNumber
                          setLayerRange(block.id, { ...range, [edge]: at }, gesture.current)
                          if (master) binding.current?.seek(at, scope)
                          else go(at)
                        }}
                      />
                    </label>
                  ))}
                  {!scrolling && (
                    <label>
                      Timeline duration (seconds)
                      <input
                        key={duration}
                        type="number"
                        min=".5"
                        max="60"
                        step=".1"
                        defaultValue={duration / 1000}
                        onBlur={(e) => {
                          const ms = Math.round(e.target.valueAsNumber * 1000)
                          if (ms >= 500 && ms <= 60000) configure({ timelineMs: String(ms) })
                          else e.target.value = String(duration / 1000)
                        }}
                      />
                    </label>
                  )}
                  <button onClick={() => setLayerRange(block.id, fullClip)}>Reset timing</button>
                </>
              )}
              <p>Use Advanced for keyframes, easing, split text and scroll pinning.</p>
            </section>
          )}
          {!easy && !batch.panel && (
            <>
              {block && isText(block.type) && !batch.storeVisible && !batch.library && !graph && (
                <SplitPanel
                  savePreset={batch.saveSplit}
                  index={unit.id === block.id ? unit.index : -1}
                  choose={(index) => setUnit({ ...unit, id: block.id, index })}
                  graph={unit.id === block.id && unit.graph}
                  show={(graph) =>
                    setUnit({ id: block.id, index: unit.id === block.id ? unit.index : -1, graph })
                  }
                  key={block.id}
                  id={block.id}
                  stage={stage}
                  raw={block.p.splitText}
                  duration={duration}
                  range={range}
                  at={((position - range.start) * 1000) / (range.end - range.start)}
                  seek={go}
                  update={(raw, g) => {
                    play(false)
                    if (raw && !block.p.splitText) unfold((prev) => new Set(prev).add(block.id))
                    patch(block.id, { splitText: raw }, g)
                  }}
                />
              )}
              {block && (
                <>
                  <section className="seq-layer-panel">
                    <div className="seq-row">
                      <strong title={block.name}>{block.name}</strong>
                      <button
                        title="Reset layer clip"
                        onClick={() => setLayerRange(block.id, fullClip)}
                      >
                        <RotateCcw />
                      </button>
                    </div>
                    <div className="seq-part-switch">
                      {properties.map((p) => (
                        <button
                          key={p}
                          data-property={p}
                          aria-pressed={property === p}
                          onClick={() => {
                            focusPart(active, p)
                            unfold((prev) => new Set(prev).add(block.id))
                          }}
                        >
                          {propertyNames[p]}
                        </button>
                      ))}
                    </div>
                    {propertyChannels[property].map((k) => {
                      const [min, max] = limits[k]
                      return (
                        <label key={k} className="seq-property">
                          <span>{k}</span>
                          <input
                            aria-label={k + " slider"}
                            type="range"
                            min={min}
                            max={max}
                            value={pose[k]}
                            onPointerDown={(e) => {
                              gesture.current = Symbol()
                              e.currentTarget.setPointerCapture(e.pointerId)
                            }}
                            onLostPointerCapture={() => {
                              gesture.current = undefined
                            }}
                            onChange={(e) => edit({ [k]: e.target.valueAsNumber }, gesture.current)}
                          />
                          <input
                            aria-label={k + " value"}
                            title={
                              k === "opacity" || k === "scale"
                                ? "Percent"
                                : k === "rotate"
                                  ? "Degrees"
                                  : "Pixels"
                            }
                            type="number"
                            min={min}
                            max={max}
                            step="any"
                            key={k + ":" + block.id + ":" + device + ":" + position + ":" + pose[k]}
                            defaultValue={pose[k]}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") e.currentTarget.blur()
                            }}
                            onBlur={(e) => {
                              const v = e.target.valueAsNumber
                              if (Number.isFinite(v) && v !== pose[k])
                                edit({ [k]: Math.max(min, Math.min(max, v)) })
                              else e.target.value = String(pose[k])
                            }}
                          />
                        </label>
                      )
                    })}
                    {!graph && (
                      <div className="seq-clip-fields">
                        {(["start", "end"] as const).map((part) => (
                          <label key={part}>
                            Clip {part} %
                            <input
                              aria-label={"Layer clip " + part}
                              key={block.id + range[part]}
                              type="number"
                              step=".1"
                              min={part === "start" ? 0 : range.start / 10 + 1}
                              max={part === "end" ? 100 : range.end / 10 - 1}
                              defaultValue={range[part] / 10}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur()
                              }}
                              onBlur={(e) => {
                                const n = e.currentTarget.valueAsNumber
                                if (Number.isFinite(n) && n * 10 !== range[part])
                                  setLayerRange(
                                    block.id,
                                    trimClip(range, part, n * 10 - range[part]),
                                  )
                                e.currentTarget.value = String(range[part] / 10)
                              }}
                            />
                          </label>
                        ))}
                      </div>
                    )}
                    {device !== "desktop" && block.p[key + "Clip"] && (
                      <button onClick={() => patch(block.id, { [key + "Clip"]: "" })}>
                        Inherit clip timing
                      </button>
                    )}
                  </section>
                  {graph && (
                    <CurveEditor
                      key={block.id + property}
                      name={propertyNames[property]}
                      frames={frames}
                      at={localAt}
                      seek={(at) => go(sectionTick(range, at))}
                      change={(index, values, gesture) => {
                        play(false)
                        write(
                          frames.map((f, i) => (i === index ? { ...f, ...values } : f)),
                          gesture,
                        )
                      }}
                      create={() => {
                        const base = frames[0] ?? rest
                        const next = frames.length
                          ? putKey(frames, {
                              ...base,
                              ...(propertyChannels[property].every((c) => base[c] === rest[c])
                                ? examples[property]
                                : rest),
                              at: base.at < 500 ? 1000 : 0,
                            })
                          : [
                              { ...base, at: 0, ...examples[property] },
                              { ...base, at: 1000, opacity: 100 },
                            ]
                        write(next)
                        go(sectionTick(range, (next[0].at + next[1].at) / 2))
                      }}
                    />
                  )}
                </>
              )}
              {scrolling && !graph && (
                <>
                  <section className="seq-scenes">
                    <div className="seq-row">
                      <strong>Section timelines</strong>
                      <small>
                        {scenes.size} / {roots.length}
                      </small>
                    </div>
                    {roots.some((b) => !scenes.has(b.id)) && (
                      <select
                        aria-label="Add section timeline"
                        value=""
                        onChange={(e) => addScene(e.target.value)}
                      >
                        <option value="" disabled>
                          ＋ Add section timeline…
                        </option>
                        {roots.map(
                          (b, i) =>
                            !scenes.has(b.id) && (
                              <option key={b.id} value={b.id}>
                                {i + 1} · {b.name}
                              </option>
                            ),
                        )}
                      </select>
                    )}
                    {local ? (
                      <div className="seq-row">
                        <strong>{active.root.name}</strong>
                        <button
                          title="Remove timeline and keep layer keys on Page"
                          aria-label="Remove section timeline"
                          onClick={() => {
                            const next = new Map(scenes)
                            next.delete(scope)
                            saveScenes(next)
                          }}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    ) : (
                      <p>Layers without a section timeline follow Page.</p>
                    )}
                  </section>
                  <ScrollPanel
                    key={scope}
                    {...{ page, docs, go, position, config }}
                    settings={configure}
                    section={scope}
                    multiple={!!scenes.size}
                    stats={scrollState}
                    selected={block?.id}
                  />
                </>
              )}
              {block ? (
                <>
                  <section>
                    <strong title={block.name}>{block.name}</strong>
                    <p>
                      {inherited
                        ? "Inherited from " +
                          (device === "phone" && block.p.timelineTablet ? "tablet" : "desktop")
                        : device + " track"}
                    </p>
                    {device !== "desktop" && !inherited && (
                      <button onClick={() => patch(block.id, { [key]: "" })}>
                        <RotateCcw /> Inherit again
                      </button>
                    )}
                    <div className="seq-presets">
                      {presets.map(({ name, icon: Icon, from }) => (
                        <button
                          key={name}
                          title={"Add " + name + " animation"}
                          onClick={() => addPreset(from)}
                        >
                          <Icon />
                          {name}
                        </button>
                      ))}
                    </div>
                  </section>
                  <section>
                    <div className="seq-row">
                      <strong>
                        {propertyNames[property]} · {exact ? "Keyframe" : "Pose"} ·{" "}
                        {clock((position * duration) / 1000)}
                      </strong>
                      <button
                        title={"Copy " + propertyNames[property] + " keyframe"}
                        aria-label="Copy pose"
                        onClick={() => copyKey()}
                      >
                        <Copy />
                      </button>
                      <button
                        title="Delete keyframe"
                        aria-label="Delete keyframe"
                        disabled={!exact}
                        onClick={remove}
                      >
                        <Trash2 />
                      </button>
                    </div>
                    <label className="seq-row">
                      Easing
                      <select
                        aria-label="Keyframe easing"
                        value={pose.curve ? "Custom" : pose.ease}
                        onChange={(e) =>
                          edit({ ease: e.target.value as Frame["ease"], curve: undefined })
                        }
                      >
                        {pose.curve && <option disabled>Custom</option>}
                        {easings.map((e) => (
                          <option key={e}>{e}</option>
                        ))}
                      </select>
                    </label>
                    <p>
                      {master
                        ? "Drag a clip to move it or pull its handles to resize. Double-click a clip to edit its curve."
                        : "Drag a diamond to retime it or the purple bar to move the keys together."}
                    </p>
                    {clip && (
                      <button onClick={() => edit({ ...clip, at: localAt })}>
                        Paste {propertyNames[property]} keyframe
                      </button>
                    )}
                    <button disabled={!frames.length} onClick={() => write([])}>
                      Clear {propertyNames[property]} track
                    </button>
                  </section>
                </>
              ) : (
                <p>Add a layer on the canvas to start animating.</p>
              )}
            </>
          )}
        </Area.Viewport>
        <Bars />
      </Area.Root>
      <div className="seq-bottom">
        {easy || !timeline ? (
          <div className="seq-mini-player">
            <button aria-label="Restart" onClick={() => (master ? scrub(0) : go(0))}>
              <SkipBack />
            </button>
            <button
              className="seq-accent"
              aria-label={playing ? "Pause animation" : "Play animation"}
              onClick={toggle}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <input
              type="range"
              aria-label="Scrub animation"
              min="0"
              max="1000"
              value={master ? pagePercent * 10 : position}
              onChange={(e) =>
                master ? scrub(e.target.valueAsNumber / 10) : go(e.target.valueAsNumber)
              }
            />
            <output>
              {master ? pagePercent.toFixed(1) + "%" : clock((position * duration) / 1000)}
            </output>
          </div>
        ) : (
          <button
            className="seq-resizer"
            aria-label="Resize timeline"
            title="Drag to resize · Double click to reset"
            onDoubleClick={() => setHeight(0)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.stopPropagation()
                e.preventDefault()
                setHeight(
                  e.currentTarget.parentElement!.clientHeight + (e.key === "ArrowUp" ? 20 : -20),
                )
              }
            }}
            onPointerDown={(e) => {
              e.preventDefault()
              const bottom = dialog.current!.getBoundingClientRect().bottom
              watchDrag((ev) =>
                setHeight(Math.max(150, Math.min(window.innerHeight * 0.55, bottom - ev.clientY))),
              )
            }}
          />
        )}

        <Area.Root className="seq-controls" type="auto">
          <Area.Viewport>
            <div className="seq-transport">
              {scrolling && (
                <div className="seq-driver">
                  <button
                    aria-pressed={master}
                    onClick={() => {
                      play(false)
                      showDetail(false)
                    }}
                  >
                    All sections
                  </button>
                  <button
                    aria-pressed={!master}
                    onClick={() => {
                      play(false)
                      showDetail(true)
                    }}
                  >
                    Keyframes
                  </button>
                </div>
              )}
              <button
                aria-pressed={graph}
                aria-label="Graph editor"
                onClick={() => {
                  play(false)
                  showGraph(!graph)
                }}
              >
                <Spline /> Graph
              </button>
              <button title="Start" onClick={() => (master ? scrub(0) : go(0))}>
                <SkipBack />
              </button>
              <button
                aria-label="Previous keyframe"
                onClick={() =>
                  master
                    ? scrub(
                        pageKeys()
                          .filter((x) => x < pagePercent - 0.05)
                          .at(-1) ?? 0,
                      )
                    : go(sectionTick(range, frames.filter((f) => f.at < localAt).at(-1)?.at ?? 0))
                }
              >
                <ChevronLeft />
              </button>
              <button
                className="seq-accent"
                aria-label={playing ? "Pause animation" : "Play animation"}
                onClick={toggle}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button
                aria-label="Next keyframe"
                onClick={() =>
                  master
                    ? scrub(pageKeys().find((x) => x > pagePercent + 0.05) ?? 100)
                    : go(sectionTick(range, frames.find((f) => f.at > localAt)?.at ?? 1000))
                }
              >
                <ChevronRight />
              </button>
              <output>
                {master ? pagePercent.toFixed(1) + "%" : clock((position * duration) / 1000)}
              </output>
              {!master && (
                <label>
                  Duration{" "}
                  <input
                    key={duration}
                    aria-label="Duration in seconds"
                    type="number"
                    min=".5"
                    max="60"
                    step=".1"
                    defaultValue={duration / 1000}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur()
                    }}
                    onBlur={(e) => {
                      const v = Math.round(e.target.valueAsNumber * 1000)
                      if (v >= 500 && v <= 60000) configure({ timelineMs: String(v) })
                      else e.target.value = String(duration / 1000)
                    }}
                  />{" "}
                  s
                </label>
              )}
              <select
                aria-label="Preview speed"
                value={speed}
                onChange={(e) => rate(Number(e.target.value))}
              >
                {[0.25, 0.5, 1, 1.5, 2].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
              <button
                disabled={scrolling}
                title={scrolling ? "Scroll controls playback" : "Loop on page"}
                aria-label="Loop on page"
                aria-pressed={loop}
                onClick={() => settings({ timelineLoop: loop ? "no" : "yes" })}
              >
                <Repeat />
              </button>
              <button
                title="Snap to grid"
                aria-label="Snap to grid"
                aria-pressed={snap}
                onClick={() => magnet(!snap)}
              >
                <Magnet />
              </button>
              <button
                aria-label="Preview breakpoint"
                disabled={!position || position === 1000}
                title="Pause preview here (M) · Does not affect published playback"
                aria-pressed={marks.includes(position)}
                onClick={mark}
              >
                <Flag /> Breakpoint
              </button>
              <button className="seq-add" disabled={!block || !!exact} onClick={() => edit({})}>
                <Plus /> Add keyframe
              </button>
              <label>
                Zoom{" "}
                <input
                  type="range"
                  min="1"
                  max="5"
                  step=".5"
                  value={zoom}
                  onChange={(e) => magnify(e.target.valueAsNumber)}
                />
              </label>
            </div>
          </Area.Viewport>
          <Bars horizontal />
        </Area.Root>
        {batch.toolbar}
        {batch.feedback}
        <TimelineSurface
          panBy={batch.pan}
          lanes={lanes}
          follow={playing}
          master={master}
          selected={block?.id}
          expanded={!!block && unfolded.has(block.id)}
        >
          <div
            className="seq-sheet"
            data-selecting={batch.mode}
            onPointerDownCapture={batch.start}
            style={{ width: zoom * 100 + "%" }}
          >
            {batch.overlay}
            {master ? (
              <>
                <div className="seq-track seq-ruler">
                  <button
                    onClick={() =>
                      collapse(collapsed.size === groups.size ? new Set() : new Set(groups.keys()))
                    }
                  >
                    {collapsed.size === groups.size ? "Expand" : "Collapse"} all · {overview.length}{" "}
                    tracks
                  </button>
                  <div className="seq-strip" aria-label="Scrub page" onPointerDown={ruler}>
                    {Array.from({ length: 11 }, (_, i) => (
                      <small key={i} style={{ left: i * 10 + "%" }}>
                        {i * 10}%
                      </small>
                    ))}
                    {pageKeys(true).map((at, i) => (
                      <button
                        key={i}
                        className="seq-mark"
                        style={{ left: at + "%" }}
                        title="Preview breakpoint"
                        onPointerDown={(e) => {
                          e.stopPropagation()
                          scrub(at)
                        }}
                      >
                        <Flag />
                      </button>
                    ))}
                    <i style={{ left: pagePercent + "%" }} />
                  </div>
                </div>
                {masterRows}
              </>
            ) : (
              <>
                <div className="seq-track seq-ruler">
                  <span>Layers · {tracks.length}</span>
                  <div
                    className="seq-strip"
                    aria-label="Scrub timeline"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId)
                      go(pointerTime(e))
                    }}
                    onPointerMove={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) go(pointerTime(e))
                    }}
                  >
                    {Array.from({ length: 11 }, (_, i) => (
                      <small key={i} style={{ left: i * 10 + "%" }}>
                        {clock((duration * i) / 10)}
                      </small>
                    ))}
                    {marks.map((at) => (
                      <button
                        key={at}
                        className="seq-mark"
                        title={"Pause at " + clock((at * duration) / 1000)}
                        style={{ left: at / 10 + "%" }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => go(at)}
                      >
                        <Flag />
                      </button>
                    ))}
                    <i style={{ left: position / 10 + "%" }} />
                  </div>
                </div>
                {tracks.map((track) => layerRows(track, 0, 100))}
              </>
            )}
          </div>
        </TimelineSurface>
      </div>
    </dialog>,
    document.body,
  )
}

function Bars({ horizontal = false }: { horizontal?: boolean }) {
  return (
    <Area.Scrollbar className="seq-rail" orientation={horizontal ? "horizontal" : "vertical"}>
      <Area.Thumb className="seq-thumb" />
    </Area.Scrollbar>
  )
}

function ScrollPanel({
  config,
  section,
  multiple,
  page,
  docs,
  settings,
  selected,
  stats,
  go,
  position,
}: Pick<Props, "page" | "docs" | "settings"> & {
  config: Dict
  section: string
  multiple: boolean
  selected?: string
  stats: ScrollState
  go: (at: number) => void
  position: number
}) {
  const roots = useMemo(() => layout(page, docs), [page, docs])
  const target = roots.find((b) => b.id === config.scrollPin)
  const current = roots.find((b) => walk([b]).some((row) => row.id === selected)) || roots[0]
  const { start, end, inset, distance } = scrollSettings(config)
  const clip = masterRange(config)
  const group = useRef<symbol | undefined>(undefined)
  function field(
    key: string,
    title: string,
    value: number,
    min: number,
    max: number,
    unit: string,
  ) {
    return (
      <label className="seq-scroll-field">
        <span>{title}</span>
        <input
          type="range"
          min={min}
          step={key.startsWith("master") ? 0.1 : 1}
          max={max}
          value={value}
          aria-label={title + " slider"}
          onPointerDown={(e) => {
            group.current = Symbol()
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onLostPointerCapture={() => {
            group.current = undefined
          }}
          onChange={(e) => settings({ [key]: e.target.value }, group.current)}
        />
        <input
          type="number"
          key={key + value}
          min={min}
          step={key.startsWith("master") ? 0.1 : 1}
          max={max}
          defaultValue={value}
          aria-label={title}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur()
          }}
          onBlur={(e) => {
            const v = e.target.valueAsNumber
            const next = Number.isFinite(v)
              ? Math.max(
                  min,
                  Math.min(max, key.startsWith("master") ? Math.round(v * 10) / 10 : Math.round(v)),
                )
              : value
            e.target.value = String(next)
            if (next !== value) settings({ [key]: String(next) })
          }}
        />
        <small>{unit}</small>
      </label>
    )
  }
  return (
    <section className="seq-scroll-panel">
      <div className="seq-row">
        <strong>Scroll timeline</strong>
        <output>{(position / 10).toFixed(1)}%</output>
      </div>
      <div className="seq-progress">
        <div style={{ width: position / 10 + "%" }} />
      </div>
      {clip && (
        <>
          <strong>Clip · page scroll</strong>
          {field("masterFrom", "Start", clip.from, 0, clip.to - 0.1, "%")}
          {field("masterTo", "End", clip.to, clip.from + 0.1, 100, "%")}
          <button onClick={() => settings({ masterFrom: "", masterTo: "" })}>
            Reset to automatic range
          </button>
        </>
      )}
      {section ? (
        <div className="seq-driver">
          <button aria-pressed={!target} onClick={() => settings({ scrollPin: "" })}>
            In view
          </button>
          <button aria-pressed={!!target} onClick={() => settings({ scrollPin: section })}>
            <Pin /> Pin section
          </button>
        </div>
      ) : (
        !multiple && (
          <div className="seq-driver">
            <button aria-pressed={!target} onClick={() => settings({ scrollPin: "" })}>
              Page
            </button>
            <button
              aria-pressed={!!target}
              disabled={!current}
              onClick={() => settings({ scrollPin: current.id })}
            >
              <Pin /> Pin section
            </button>
          </div>
        )
      )}
      {target ? (
        <>
          {!section && (
            <select
              aria-label="Pinned section"
              value={target.id}
              onChange={(e) => settings({ scrollPin: e.target.value })}
            >
              {roots.map((b, i) => (
                <option key={b.id} value={b.id}>
                  {i + 1} · {b.name}
                </option>
              ))}
            </select>
          )}
          {field("pinStart", "Start inset", inset, 0, 80, "%")}
          {field("pinDistance", "End after", distance, 10, 2000, "vh")}
          <p>
            The section locks at {inset}% from the top and releases after{" "}
            {(distance / 100).toFixed(2)} viewport heights.
          </p>
        </>
      ) : (
        <>
          {!clip && (
            <>
              {field("scrollFrom", "Start", start, 0, end - 1, "%")}
              {field("scrollTo", "End", end, start + 1, 100, "%")}
              {section ? (
                <p>Start and end are percentages of the section’s visible scroll range.</p>
              ) : (
                <>
                  {" "}
                  <p>
                    {stats.available
                      ? "Page scroll · " + Math.round(stats.percent) + "%"
                      : "This page fits the viewport. Pin a section to add scroll distance."}
                  </p>
                  <div className="seq-driver">
                    <button
                      disabled={!stats.available || stats.percent >= end}
                      onClick={() => settings({ scrollFrom: String(Math.round(stats.percent)) })}
                    >
                      Set start here
                    </button>
                    <button
                      disabled={!stats.available || stats.percent <= start}
                      onClick={() => settings({ scrollTo: String(Math.round(stats.percent)) })}
                    >
                      Set end here
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}
      <div className="seq-driver">
        <button onClick={() => go(0)}>Go to start</button>
        <button onClick={() => go(1000)}>Go to end</button>
      </div>
    </section>
  )
}
