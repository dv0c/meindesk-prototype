import React, { useLayoutEffect, useRef, useId } from "react"
import { Inline } from "./Inline"
import {
  rest,
  readFrames,
  durationOf,
  layerClip,
  normalizeCurve,
  easings,
  type Frame,
  type Curve,
} from "./timeline"
import type { Dict, Device } from "./model"

export type UnitStyle = {
  frames?: Frame[]
  shift?: number
  length?: number
  x: number
  y: number
  rotate: number
  blur: number
  scale: number
  ease: Frame["ease"]
  curve?: Curve | null
  mask: boolean
  start: number
  end: number
}
export type SplitConfig = UnitStyle & {
  sourceCount?: number
  mode: "Letters" | "Words" | "Lines"
  stagger: number
  reverse: boolean
  units: Record<number, Partial<UnitStyle>>
}
import {splitDefault} from "./splitCatalog"
export {splitDefault,splitPresets} from "./splitCatalog"
// Sample by relative reading position, including the first and last source poses.
export function fitSplit(config: SplitConfig, count: number): SplitConfig {
  const { sourceCount, ...base } = config
  if (!sourceCount || !count) return config
  if (sourceCount === count) return base
  const units: SplitConfig["units"] = {}
  for (let i = 0; i < count; i++) {
    const source = Math.round((i * (sourceCount - 1)) / Math.max(count - 1, 1))
    if (config.units[source]) units[i] = { ...config.units[source] }
  }
  return { ...base, units }
}
export function parseSplit(raw: string, count = 0): SplitConfig | null {
  if (!raw) return null
  try {
    const p = JSON.parse(raw)
    if (!["Letters", "Words", "Lines"].includes(p?.mode)) return null
    return fitSplit({ ...splitDefault, ...p, units: p.units || {} }, count)
  } catch {
    return null
  }
}
export const letters = (s: string) =>
  Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s),
    (t) => t.segment,
  )
const num = (v: number, lo: number, hi: number) =>
  Number.isFinite(v) ? Math.max(lo, Math.min(v, hi)) : lo
export function unitTiming(c: SplitConfig, i: number, n: number, ms: number) {
  const step = Math.min((num(c.stagger, 0, 2000) * 100) / ms, 85 / Math.max(1, n - 1))
  const span = 100 - step * (n - 1),
    offset = step * (c.reverse ? n - 1 - i : i)
  const u = { ...c, ...c.units[i] }
  const start = num(u.start, 0, 99)
  const length = num(u.length ?? (span * (num(u.end, start + 1, 100) - start)) / 100, 0.1, 100)
  const left = num(offset + (span * start) / 100 + (u.shift ?? 0), 0, 100 - length)
  return { start: left, end: left + length }
}
export function unitFrames(c: SplitConfig, i: number): Frame[] {
  const u = { ...c, ...c.units[i] }
  if (u.frames) {
    const keys = readFrames(JSON.stringify(u.frames))
    if (keys[0]?.at === 0 && keys.at(-1)?.at === 1000) return keys
  }
  return [
    {
      ...rest,
      x: num(u.x, -200, 200),
      y: num(u.y, -200, 200),
      scale: num(u.scale, 0, 300),
      rotate: num(u.rotate, -180, 180),
      blur: num(u.blur, 0, 40),
      opacity: 0,
      ease: easings.includes(u.ease) ? u.ease : "Linear",
      curve: normalizeCurve(u.curve),
    },
    { ...rest, at: 1000 },
  ]
}
const easeCSS = {
  Linear: "linear",
  In: "cubic-bezier(.333,0,.667,.333)",
  Out: "cubic-bezier(.333,.667,.667,1)",
  Smooth: "cubic-bezier(.333,0,.667,1)",
  Hold: "steps(1,end)",
}
export function SplitText({
  text,
  links = true,
  config,
  p = {},
  data = {},
  editing = false,
}: {
  text: string
  links?: boolean
  config: SplitConfig
  p?: Dict
  data?: Dict
  editing?: boolean
}) {
  const root = useRef<HTMLSpanElement>(null)
  const id = "split" + useId().replace(/[^a-z0-9]/gi, "")
  const signature = JSON.stringify([
    config,
    p.timelineClip,
    p.timelineTabletClip,
    p.timelinePhoneClip,
    data.timelineDriver,
    data.timelineMs,
    data.timelineLoop,
    editing,
  ])
  useLayoutEffect(() => {
    const host = root.current!
    const style = document.createElement("style")
    document.head.append(style)
    const nodes: Text[] = []
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) nodes.push(walker.currentNode as Text)
    const spans: HTMLElement[] = []
    const replacements = nodes.map((node) => {
      const wrap = document.createElement("span")
      for (const token of node.data.split(/(\s+)/u)) {
        if (!token.trim()) {
          wrap.append(token)
          continue
        }
        const word = document.createElement("span")
        word.style.display = "inline-block"
        for (const piece of config.mode === "Letters" ? letters(token) : [token]) {
          const outer = document.createElement("span"),
            inner = document.createElement("span")
          outer.style.cssText = "display:inline-block;vertical-align:bottom;position:relative"
          inner.style.cssText =
            "display:inline-block;white-space:pre;transform-origin:center bottom"
          inner.textContent = piece
          outer.append(inner)
          word.append(outer)
          spans.push(outer)
        }
        wrap.append(word)
      }
      node.replaceWith(wrap)
      return () => wrap.replaceWith(node)
    })
    const container = host.closest<HTMLElement>(".md-site") || host.parentElement!
    let previous = ""
    function measure() {
      const w = container.clientWidth
      const device: Device = w < 810 ? "phone" : w < 1200 ? "tablet" : "desktop"
      const clip = layerClip(p, device)
      const ms = durationOf(data)
      let last = -Infinity,
        line = -1
      const indices = spans.map((el, i) => {
        if (config.mode !== "Lines") return i
        const top = el.offsetTop
        if (Math.abs(top - last) > 2) {
          line++
          last = top
        }
        return line
      })
      const key = device + ":" + indices.join(",")
      if (key === previous) return
      previous = key
      const n = (indices.at(-1) ?? -1) + 1
      const fitted = fitSplit(config, n)
      const rules: string[] = []
      spans.forEach((el, j) => {
        const i = indices[j],
          u = { ...fitted, ...fitted.units[i] }
        el.dataset.splitUnit = String(i)
        el.style.clipPath = u.mask ? "inset(-0.06em -0.035em)" : "none"
        const name = id + "u" + i
        const inner = el.firstElementChild as HTMLElement
        const paused = editing || data.timelineDriver === "scroll"
        inner.style.animation =
          name +
          " " +
          ms +
          "ms linear " +
          (paused
            ? "var(--seq-delay,-" + ms + "ms) paused"
            : data.timelineLoop === "yes"
              ? "infinite"
              : "1") +
          " both"
        if (rules[i]) return
        const timing = unitTiming(fitted, i, n, (ms * (clip.end - clip.start)) / 1000)
        const pct = (t: number) =>
          Number(((clip.start + ((clip.end - clip.start) * t) / 100) / 10).toFixed(5))
        const frames = unitFrames(fitted, i)
        rules[i] =
          "@keyframes " +
          name +
          "{" +
          frames
            .map((f) => {
              const ease = f.curve ? "cubic-bezier(" + f.curve.join(",") + ")" : easeCSS[f.ease]
              const at = pct(timing.start + ((timing.end - timing.start) * f.at) / 1000)
              return (
                (f.at === 0 ? "0%," : "") +
                at +
                "%" +
                (f.at === 1000 ? ",100%" : "") +
                "{opacity:" +
                f.opacity / 100 +
                ";transform:translate(" +
                f.x +
                "%," +
                f.y +
                "%) rotate(" +
                f.rotate +
                "deg) scale(" +
                f.scale / 100 +
                ");filter:blur(" +
                f.blur +
                "px);animation-timing-function:" +
                ease +
                "}"
              )
            })
            .join("") +
          "}"
      })
      style.textContent = editing
        ? rules.join("")
        : "@media(prefers-reduced-motion:no-preference){" + rules.join("") + "}"
      host.dataset.count = String(n)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    observer.observe(host.parentElement!)
    document.fonts.addEventListener("loadingdone", measure)
    measure()
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener("loadingdone", measure)
      style.remove()
      replacements.forEach((f) => f())
    }
  }, [signature, text, links, id])
  return (
    <span ref={root} data-split-text="" style={{ position: "relative" }}>
      <Inline text={text} links={links} />
    </span>
  )
}
