import type { Device, Dict } from "./model"

export const trackKeys = { desktop: "timeline", tablet: "timelineTablet", phone: "timelinePhone" }
export const limits = {
  x: [-2400, 2400],
  y: [-2400, 2400],
  scale: [0, 400],
  rotate: [-720, 720],
  opacity: [0, 100],
  blur: [0, 60],
} as const
export type Channel = keyof typeof limits
export const channels = Object.keys(limits) as Channel[]
export const easings = ["Linear", "In", "Out", "Smooth", "Hold"] as const
export type Curve = [number, number, number, number]
export type Frame = Record<Channel, number> & {
  at: number
  group?: string
  curve?: Curve
  ease: (typeof easings)[number]
}
export const rest: Frame = {
  at: 0,
  x: 0,
  y: 0,
  scale: 100,
  rotate: 0,
  opacity: 100,
  blur: 0,
  ease: "Smooth",
}
const timing = {
  Linear: "linear",
  In: "cubic-bezier(.333333,0,.666667,.333333)",
  Out: "cubic-bezier(.333333,.666667,.666667,1)",
  Smooth: "cubic-bezier(.333333,0,.666667,1)",
  Hold: "steps(1,end)",
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export const durationOf = (data: Dict) =>
  clamp(Math.round(Number(data.timelineMs) || 4000), 500, 60000)

export const curvePresets: Record<Frame["ease"], Curve> = {
  Linear: [1 / 3, 1 / 3, 2 / 3, 2 / 3],
  In: [1 / 3, 0, 2 / 3, 1 / 3],
  Out: [1 / 3, 2 / 3, 2 / 3, 1],
  Smooth: [1 / 3, 0, 2 / 3, 1],
  Hold: [0, 0, 1, 1],
}
export function normalizeCurve(input: unknown): Curve | undefined {
  if (!Array.isArray(input) || input.length !== 4 || !input.every(Number.isFinite)) return
  return [
    clamp(input[0], 0, 1),
    clamp(input[1], -0.5, 1.5),
    clamp(input[2], 0, 1),
    clamp(input[3], -0.5, 1.5),
  ]
}
// A cubic's parameter is not elapsed time. Invert x before sampling y.
export function curveValue([x1, y1, x2, y2]: Curve, time: number) {
  if (time <= 0 || time >= 1) return clamp(time, 0, 1)
  const cubic = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3
  let low = 0,
    high = 1
  for (let i = 0; i < 24; i++) {
    const t = (low + high) / 2
    if (cubic(t, x1, x2) < time) low = t
    else high = t
  }
  return cubic((low + high) / 2, y1, y2)
}
export type LayerClip = { start: number; end: number }
export const fullClip: LayerClip = { start: 0, end: 1000 }
export function layerClip(p: Dict, device: Device): LayerClip {
  const raw = trackFor(
    {
      timeline: p.timelineClip,
      timelineTablet: p.timelineTabletClip,
      timelinePhone: p.timelinePhoneClip,
    },
    device,
  )
  if (!raw) return fullClip
  const [start, end] = raw.split(",").map(Number)
  return Number.isInteger(start) &&
    Number.isInteger(end) &&
    start >= 0 &&
    end <= 1000 &&
    end - start >= 10
    ? { start, end }
    : fullClip
}
export function trimClip(
  clip: LayerClip,
  part: "start" | "end" | "move",
  delta: number,
): LayerClip {
  const { start, end } = clip
  const dt = Math.round(delta)
  if (part === "start") return { start: clamp(start + dt, 0, end - 10), end }
  if (part === "end") return { start, end: clamp(end + dt, start + 10, 1000) }
  const move = clamp(dt, -start, 1000 - end)
  return { start: start + move, end: end + move }
}
export const sectionTick = ({ start, end }: LayerClip, at: number) =>
  start + ((end - start) * at) / 1000
export const layerTick = ({ start, end }: LayerClip, at: number) =>
  clamp(Math.round((1000 * (at - start)) / (end - start)), 0, 1000)
// Keys use thousandths of the sequence length. Retiming preserves their relative spacing.
export function readFrames(raw?: string): Frame[] {
  if (!raw) return []
  try {
    return parseFrames(JSON.parse(raw))
  } catch {
    return []
  }
}
function parseFrames(input: unknown): Frame[] {
  if (!Array.isArray(input)) return []
  const frames = new Map<number, Frame>()
  for (const f of input) {
    if (!Number.isInteger(f?.at) || f.at < 0 || f.at > 1000) continue
    const frame: Frame = { ...rest, at: f.at }
    if (typeof f.group === "string" && f.group) frame.group = f.group
    const curve = normalizeCurve(f.curve)
    if (curve) frame.curve = curve
    if (easings.includes(f.ease)) frame.ease = f.ease
    for (const k of channels)
      if (Number.isFinite(f[k])) frame[k] = clamp(f[k], limits[k][0], limits[k][1])
    frames.set(frame.at, frame)
  }
  return [...frames.values()].sort((a, b) => a.at - b.at)
}
export const properties = ["position", "scale", "rotation", "opacity", "blur"] as const
export type Property = (typeof properties)[number]
export const propertyChannels: Record<Property, Channel[]> = {
  position: ["x", "y"],
  scale: ["scale"],
  rotation: ["rotate"],
  opacity: ["opacity"],
  blur: ["blur"],
}
export type PropertyTracks = Record<Property, Frame[]>
export function readProperties(raw: string): PropertyTracks {
  const result: PropertyTracks = { position: [], scale: [], rotation: [], opacity: [], blur: [] }
  if (!raw) return result
  try {
    const input = JSON.parse(raw)
    if (Array.isArray(input)) {
      // Legacy poses share a clock and easing. Keep only the channels used by that animation.
      const frames = parseFrames(input)
      for (const prop of properties)
        if (frames.some((f) => propertyChannels[prop].some((c) => f[c] !== rest[c])))
          result[prop] = frames
      if (!properties.some((p) => result[p].length)) result.position = frames
    } else if (input && typeof input === "object") {
      for (const prop of properties) result[prop] = parseFrames(input[prop])
    }
  } catch {
    /* Ignore malformed saved timelines. */
  }
  return result
}
export function encodeProperties(tracks: PropertyTracks) {
  const output: Record<string, unknown> = {}
  for (const prop of properties) {
    if (!tracks[prop].length) continue
    output[prop] = tracks[prop].map((f) => {
      const key: Partial<Frame> = { at: f.at, ease: f.ease, curve: f.curve, group: f.group }
      for (const ch of propertyChannels[prop]) key[ch] = f[ch]
      return key
    })
  }
  return JSON.stringify(output)
}
export function propertyValue(prop: Property, f: Frame) {
  switch (prop) {
    case "position":
      return "translate:" + f.x + "px " + f.y + "px"
    case "scale":
      return "scale:" + f.scale / 100
    case "rotation":
      return "rotate:" + f.rotate + "deg"
    case "opacity":
      return "opacity:" + f.opacity / 100
    case "blur":
      return "filter:blur(" + f.blur + "px)"
  }
}
export function trackFor(p: Dict, device: Device) {
  return (
    (device === "phone" && p.timelinePhone) ||
    (device !== "desktop" && p.timelineTablet) ||
    p.timeline ||
    ""
  )
}
export function sample(frames: Frame[], at: number): Frame {
  const next = frames.findIndex((f) => f.at >= at)
  if (next < 1 || frames[next].at === at)
    return {
      ...(frames[next] || frames.at(-1) || rest),
      at,
      ...(frames[next]?.at === at ? {} : { group: undefined }),
    }
  const a = frames[next - 1],
    b = frames[next]
  const t = (at - a.at) / (b.at - a.at)
  const mix = a.curve
    ? curveValue(a.curve, t)
    : { Linear: t, In: t * t, Out: 1 - (1 - t) ** 2, Smooth: t * t * (3 - 2 * t), Hold: 0 }[a.ease]
  const value = { ...a, at, group: undefined }
  for (const k of channels) value[k] = Math.round((a[k] + (b[k] - a[k]) * mix) * 100) / 100
  // These two CSS properties clamp the rendered value even on overshooting curves.
  value.opacity = clamp(value.opacity, 0, 100)
  value.blur = Math.max(0, value.blur)
  return value
}
export function putKey(frames: Frame[], key: Frame, old = key.at) {
  return [...frames.filter((f) => f.at !== old && f.at !== key.at), key].sort((a, b) => a.at - b.at)
}
const sizes = {
  desktop: "(width >= 1200px)",
  tablet: "(810px <= width < 1200px)",
  phone: "(width < 810px)",
}
export function timelineCSS(code: string, p: Dict, data: Dict, editing: boolean) {
  if (!p.timeline && !p.timelineTablet && !p.timelinePhone) return ""
  let rules = ""
  const duration = durationOf(data)
  const tracks = new Map<string, { raw: string; clip: LayerClip; queries: string[] }>()
  for (const device of Object.keys(sizes) as Device[]) {
    const raw = trackFor(p, device)
    if (!raw) continue
    const clip = layerClip(p, device)
    const id = clip.start + "," + clip.end + ":" + raw
    const track = tracks.get(id) ?? { raw, clip, queries: [] }
    track.queries.push(sizes[device])
    tracks.set(id, track)
  }
  let index = 0
  for (const { raw, clip, queries } of tracks.values()) {
    const names: string[] = []
    const split = raw.trimStart().startsWith("{") ? readProperties(raw) : undefined
    const base = "seq-" + code + "-" + index++
    for (const prop of split ? properties : [null]) {
      const source = prop && split ? split[prop] : readFrames(raw)
      const frames = source.map((f) => ({ ...f, at: sectionTick(clip, f.at) }))
      if (!frames.length) continue
      const name = prop ? base + "-" + prop : base
      names.push(name)
      const first = frames[0],
        last = frames[frames.length - 1]
      if (first.at > 0) frames.unshift({ ...first, at: 0 })
      if (last.at < 1000) frames.push({ ...last, at: 1000 })
      rules +=
        "@keyframes " +
        name +
        "{" +
        frames
          .map((f) => {
            const values = prop
              ? propertyValue(prop, f)
              : "transform:translate(" +
                f.x +
                "px," +
                f.y +
                "px) rotate(" +
                f.rotate +
                "deg) scale(" +
                f.scale / 100 +
                ");opacity:" +
                f.opacity / 100 +
                ";filter:blur(" +
                f.blur +
                "px)"
            const ease = f.curve ? "cubic-bezier(" + f.curve.join(",") + ")" : timing[f.ease]
            return (
              Number((f.at / 10).toFixed(4)) +
              "%{" +
              values +
              ";animation-timing-function:" +
              ease +
              "}"
            )
          })
          .join("") +
        "}"
    }
    if (!names.length) continue
    const mode = editing
      ? "var(--seq-delay,0ms) paused"
      : data.timelineDriver === "scroll"
        ? "var(--seq-delay,-" + duration + "ms) paused"
        : data.timelineLoop === "yes"
          ? "infinite"
          : "1"
    const rule =
      ".md-site ." +
      code +
      "[data-layer]{animation:" +
      names.map((name) => name + " " + duration + "ms linear " + mode + " both").join(",") +
      "!important;transition:none!important}"
    rules +=
      queries.length === 3
        ? rule
        : queries.map((query) => "@container site " + query + "{" + rule + "}").join("")
  }
  return editing || !rules ? rules : "@media(prefers-reduced-motion:no-preference){" + rules + "}"
}
