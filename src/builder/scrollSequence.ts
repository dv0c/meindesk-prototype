import type { Dict } from "./model"
import { durationOf } from "./timeline"

function number(input: string, fallback: number, low: number, high: number) {
  const value = Number(input)
  return input && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback
}
export function scrollSettings(data: Dict) {
  const start = number(data.scrollFrom, 0, 0, 99)
  return {
    start,
    end: number(data.scrollTo, 100, start + 1, 100),
    inset: number(data.pinStart, 0, 0, 80),
    distance: number(data.pinDistance, 200, 10, 2000),
  }
}

export function scrollBounds(data: Dict, height: number, maxScroll: number, section?: number) {
  const { start, end, inset, distance } = scrollSettings(data)
  if (section === undefined)
    return { from: (maxScroll * start) / 100, to: (maxScroll * end) / 100, top: 0 }
  const top = (height * inset) / 100
  const from = Math.max(0, section - top)
  return { from, to: from + (height * distance) / 100, top }
}

export function scrollTick(offset: number, from: number, to: number) {
  if (to <= from) return 1000
  return Math.round(1000 * Math.min(1, Math.max(0, (offset - from) / (to - from))))
}

export function readScenes(data: Dict): Map<string, Dict> {
  const scenes = new Map<string, Dict>()
  try {
    const rows = JSON.parse(data.scrollScenes || "[]")
    if (Array.isArray(rows))
      for (const row of rows) {
        if (!row || typeof row.id !== "string" || !row.id) continue
        const scene: Dict = {
          id: row.id,
          timelineDriver: "scroll",
          scrollPin: row.scrollPin ? row.id : "",
        }
        for (const field of [
          "masterFrom",
          "masterTo",
          "timelineMs",
          "pausePoints",
          "pinStart",
          "pinDistance",
          "scrollFrom",
          "scrollTo",
        ])
          if (typeof row[field] === "string") scene[field] = row[field]
        scenes.set(row.id, scene)
      }
  } catch {
    /* Invalid saved settings fall back to the page timeline. */
  }
  return scenes
}

export function passageBounds(
  data: Dict,
  height: number,
  max: number,
  anchor: number,
  size: number,
) {
  const first = Math.min(max, Math.max(0, anchor - height))
  const last = Math.max(first, Math.min(max, anchor + size))
  const bounds = scrollBounds(data, height, last - first)
  return { from: first + bounds.from, to: first + bounds.to }
}

export type ClipRange = { from: number; to: number }
export function masterRange(config: Dict): ClipRange | undefined {
  if (!config.masterFrom || !config.masterTo) return
  const from = number(config.masterFrom, 0, 0, 99.9)
  return { from, to: number(config.masterTo, 100, from + 0.1, 100) }
}
export function dragRange(
  range: ClipRange,
  part: "from" | "to" | "move",
  delta: number,
  snap: boolean,
): ClipRange {
  const quantize = (n: number) => (snap ? Math.round(n) : Math.round(n * 10) / 10)
  const length = Math.min(100, Math.max(0.1, range.to - range.from))
  const from =
    part === "move"
      ? Math.max(0, Math.min(100 - length, quantize(range.from + delta)))
      : part === "from"
        ? Math.max(0, Math.min(range.to - 0.1, quantize(range.from + delta)))
        : range.from
  const to =
    part === "move"
      ? from + length
      : part === "to"
        ? Math.min(100, Math.max(from + 0.1, quantize(range.to + delta)))
        : range.to
  return { from: +from.toFixed(3), to: +to.toFixed(3) }
}
export type ScrollState = ClipRange & { tick: number; percent: number; available: boolean }
export type Progress = Map<string, ScrollState>
export function connectScroll(root: HTMLElement, data: Dict, notify?: (info: Progress) => void) {
  const scenes = readScenes(data)
  const ranges = Array.from(root.querySelectorAll<HTMLElement>("[data-seq-range]"))
  const clocks = [
    { id: "", el: root, config: data, from: 0, to: 0 },
    ...ranges.flatMap((el) => {
      const id = el.dataset.seqRange!
      const config = scenes.get(id)
      return config ? [{ id, el, config, from: 0, to: 0 }] : []
    }),
  ]
  let port = root.parentElement
  while (
    port &&
    port !== document.body &&
    !/^(auto|scroll|overlay)$/.test(getComputedStyle(port).overflowY)
  )
    port = port.parentElement
  const viewport = port === document.body ? null : port
  const scrollNode = viewport ?? document.documentElement
  const source = viewport ?? window
  const preference = matchMedia("(prefers-reduced-motion: reduce)")

  let max = 0,
    raf = 0,
    closed = false
  let requested: { id: string; tick: number } | undefined
  const offset = () => (viewport ? viewport.scrollTop : window.scrollY)
  function update() {
    raf = 0
    const y = offset()
    const progress: Progress = new Map()
    for (const { id, el, config, from, to } of clocks) {
      let tick = notify && to <= from ? 0 : scrollTick(y, from, to)
      if (requested?.id === id) {
        if (to <= from || Math.abs(y - (from + ((to - from) * requested.tick) / 1000)) <= 1)
          tick = requested.tick
        else requested = undefined
      }
      el.style.setProperty("--seq-delay", -((tick * durationOf(config)) / 1000) + "ms")
      if (notify)
        progress.set(id, {
          tick,
          from: max ? (100 * from) / max : 0,
          to: max ? (100 * to) / max : 100,
          available: to > from,
          percent: max ? Math.min(100, Math.max(0, (y / max) * 100)) : 0,
        })
    }
    notify?.(progress)
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(update)
  }
  function measure() {
    if (closed) return
    const height = scrollNode.clientHeight
    const rect = viewport?.getBoundingClientRect()
    const scale =
      viewport && rect && viewport.offsetHeight ? rect.height / viewport.offsetHeight : 1
    const anchor = (el: HTMLElement) =>
      offset() + (el.getBoundingClientRect().top - (rect?.top ?? 0)) / scale - scrollNode.clientTop
    // Insert spacers in document order before calculating any page or passage percentages.
    const pins = new Map<string, ReturnType<typeof scrollBounds>>()
    for (const el of ranges) {
      const id = el.dataset.seqRange!
      const config = scenes.get(id) || data
      if (!config.scrollPin || (!notify && preference.matches)) {
        el.removeAttribute("data-pinned")
        continue
      }
      const start = anchor(el)
      const bounds = scrollBounds(config, height, 0, start)
      const zoom = el.getBoundingClientRect().width / (el.offsetWidth || 1) / scale || 1
      el.style.setProperty("--seq-lead", Math.max(0, bounds.top - start) / zoom + "px")
      el.style.setProperty("--seq-inset", bounds.top / zoom + "px")
      el.style.setProperty("--seq-space", (bounds.to - bounds.from) / zoom + "px")
      el.style.setProperty("--seq-height", (height - bounds.top) / zoom + "px")
      el.setAttribute("data-pinned", "")
      pins.set(scenes.has(id) ? id : "", bounds)
    }
    max = Math.max(0, scrollNode.scrollHeight - height)
    for (const clock of clocks) {
      const { id, el, config } = clock
      const bounds =
        pins.get(id) ??
        (id
          ? passageBounds(
              config,
              height,
              max,
              anchor(el),
              el.getBoundingClientRect().height / scale,
            )
          : scrollBounds(data, height, max))
      // Clips can span other sections. Keep sticky layout independent of clip timing.
      const clip = masterRange(config)
      clock.from = clip ? (max * clip.from) / 100 : bounds.from
      clock.to = clip ? (max * clip.to) / 100 : bounds.to
    }
    if (raf) cancelAnimationFrame(raf)
    update()
  }
  const observer = new ResizeObserver(measure)
  observer.observe(root)
  if (viewport) observer.observe(viewport)
  for (const el of root.querySelectorAll(":scope > [data-doc] > *")) observer.observe(el)
  for (const el of root.querySelectorAll<HTMLElement>(":scope > [data-doc]")) observer.observe(el)
  source.addEventListener("scroll", schedule, { passive: true })
  window.addEventListener("resize", measure)
  preference.addEventListener("change", measure)
  measure()
  return {
    previewRange(id: string, range?: ClipRange) {
      const clock = clocks.find((c) => c.id === id)
      if (!clock || closed) return
      requested = undefined
      if (!range) return measure()
      clock.from = (max * range.from) / 100
      clock.to = (max * range.to) / 100
      schedule()
    },
    scrub(percent: number) {
      requested = undefined
      source.scrollTo({
        top: (max * Math.max(0, Math.min(100, percent))) / 100,
        behavior: "instant",
      })
      schedule()
    },
    seek(tick: number, id = "") {
      const clock = clocks.find((c) => c.id === id)
      if (!clock) return
      const { from, to } = clock
      requested = { id, tick }
      const top = from + ((to - from) * tick) / 1000
      if (to > from) source.scrollTo({ top, behavior: "instant" })
      schedule()
    },
    destroy() {
      closed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      source.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", measure)
      preference.removeEventListener("change", measure)
      // Studio immediately rebinds in the same layout pass. Collapsing its spacers
      // between edits would clamp scrollTop before the next measurement.
      if (!notify) for (const el of ranges) el.removeAttribute("data-pinned")
      for (const { el } of clocks) el.style.removeProperty("--seq-delay")
    },
  }
}
