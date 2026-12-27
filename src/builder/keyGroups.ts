import { uid } from "./model"
import {
  encodeProperties,
  properties,
  type Frame,
  type Property,
  type PropertyTracks,
} from "./timeline"

// Times are in thousandths of the visible ruler, not of the source layer.
export type KeyLane = {
  id: string
  start: number
  end: number
  parts: PropertyTracks
  unit?: {
    parent: string
    index: number
    config: import("./SplitText").SplitConfig
    original: string
    serialize: (frames: Frame[], selected: Set<string>) => { error: string } | { raw: string }
  }
}
export type TimedKey = { id: string; prop: Property; frame: Frame; time: number }
export type StaggerBy = "track" | "layer" | "key"
export type GroupEdit =
  | { kind: "move" | "duplicate"; delta: number }
  | { kind: "paste"; at: number }
  | { kind: "stretch"; factor: number; anchor: "start" | "center" | "end" }
  | { kind: "group"; name?: string }
  | { kind: "delete" }
  | { kind: "stagger"; step: number; by: StaggerBy; fit: boolean }
export const keyId = (id: string, prop: Property, at: number) => JSON.stringify([id, prop, at])
export const token = (k: TimedKey) => keyId(k.id, k.prop, k.frame.at)
export function collectKeys(lanes: KeyLane[], selection: Set<string>) {
  const found: TimedKey[] = []
  if (!selection.size) return found
  for (const { id, start, end, parts } of lanes)
    for (const prop of properties)
      for (const frame of parts[prop])
        if (selection.has(keyId(id, prop, frame.at)))
          found.push({ id, prop, frame, time: start + ((end - start) * frame.at) / 1000 })
  return found
}
type Result =
  { error: string } | { changes: Map<string, string>; selected: Set<string>; fitted: boolean }
function localTick(lane: KeyLane, time: number) {
  const local = ((time - lane.start) * 1000) / (lane.end - lane.start)
  return lane.unit ? Number(local.toFixed(6)) : Math.round(local)
}

export function editKeys(lanes: KeyLane[], keys: TimedKey[], edit: GroupEdit): Result {
  const targets = new Map(lanes.map((l) => [l.id, l]))
  if (!keys.length) return { error: "Select keyframes first." }
  if (keys.some((k) => !targets.has(k.id)))
    return { error: "Open the original section or All sections to paste." }
  const inserting = edit.kind === "duplicate" || edit.kind === "paste"
  const removed = new Set(inserting ? [] : keys.map(token))
  const origin = Math.min(...keys.map((k) => k.time))
  const offsets = keys.map(() => 0)
  let fitted = false
  if (edit.kind === "stretch") {
    const last = Math.max(...keys.map((k) => k.time))
    if (last === origin || !(edit.factor > 0))
      return { error: "Choose keys at different times and a positive stretch." }
    const anchor =
      edit.anchor === "start" ? origin : edit.anchor === "end" ? last : (last + origin) / 2
    keys.forEach((k, i) => (offsets[i] = (k.time - anchor) * (edit.factor - 1)))
  } else if (edit.kind === "stagger") {
    const order = new Map<string, number>()
    for (const [i, k] of keys.entries()) {
      const name =
        edit.by === "layer" ? k.id : edit.by === "track" ? JSON.stringify([k.id, k.prop]) : token(k)
      if (!order.has(name)) order.set(name, order.size)
      offsets[i] = order.get(name)! * edit.step
    }
    if (order.size < 2) return { error: "Select more than one " + edit.by + " to stagger." }
    if (!edit.step) return { error: "Choose a non-zero stagger interval." }
  } else if (edit.kind !== "delete" && edit.kind !== "group") {
    const min = Math.max(...keys.map((k) => targets.get(k.id)!.start - k.time))
    const max = Math.min(...keys.map((k) => targets.get(k.id)!.end - k.time))
    let delta = edit.kind === "paste" ? edit.at - origin : edit.delta
    if (edit.kind === "move") {
      delta = Math.max(min, Math.min(max, delta))
      if (!delta && edit.delta)
        return { error: "Selection is at a clip edge. Deselect the boundary keys to move further." }
    }
    if (edit.kind === "duplicate") {
      // Prefer a forward copy. Search neighbouring ruler ticks if a key occupies the default offset.
      const occupied = new Set<string>()
      for (const lane of lanes)
        for (const prop of properties)
          for (const f of lane.parts[prop]) occupied.add(keyId(lane.id, prop, f.at))
      const candidates = Array.from(
        { length: Math.floor(max) - Math.ceil(min) + 1 },
        (_, i) => Math.ceil(min) + i,
      )
        .filter((d) => d !== 0)
        .sort(
          (a, b) =>
            Number(a < 0) - Number(b < 0) ||
            Math.abs(Math.abs(a) - delta) - Math.abs(Math.abs(b) - delta),
        )
      const free = candidates.find((d) =>
        keys.every((k) => {
          const lane = targets.get(k.id)!
          const at = localTick(lane, k.time + d)
          return !occupied.has(keyId(k.id, k.prop, at))
        }),
      )
      if (free === undefined)
        return { error: "No room for a copy. Select fewer keys or widen the clip." }
      delta = free
    }
    offsets.fill(delta)
  }
  const limits = new Map<string, { start: number; end: number }>()
  if (edit.kind === "stagger" && edit.fit) {
    for (const [i, k] of keys.entries()) {
      const row = JSON.stringify([k.id, k.prop])
      const time = k.time + offsets[i]
      const prev = limits.get(row)
      limits.set(row, { start: prev?.start ?? time, end: time })
    }
  }
  const copies = new Map<string, string>()
  const changed = new Map<string, PropertyTracks>()
  const touched = new Set<string>()
  const selected = new Set<string>()
  for (const [i, k] of keys.entries()) {
    const { id, prop, frame, time } = k
    const lane = targets.get(id)!
    if (!changed.has(id)) changed.set(id, { ...lane.parts })
    const parts = changed.get(id)!
    const row = JSON.stringify([id, prop])
    if (!touched.has(row)) {
      parts[prop] = parts[prop].filter((f) => !removed.has(keyId(id, prop, f.at)))
      touched.add(row)
    }
    if (edit.kind === "delete") continue
    const len = lane.end - lane.start
    if (len <= 0) return { error: "A selected section has no scroll distance." }
    const delta = offsets[i]
    let target = time + delta
    if (edit.kind === "stagger" && edit.fit) {
      // Compress only when a whole row cannot be shifted within its clip.
      const { start, end } = limits.get(row)!
      if (end > lane.end || start < lane.start) {
        const low = Math.max(lane.start, start),
          high = Math.min(lane.end, end)
        if (high <= low || end <= start)
          return { error: "Reduce the stagger interval to fit these clips." }
        target = low + ((target - start) * (high - low)) / (end - start)
        fitted = true
      }
    }
    const at = localTick(lane, target)
    if (!Number.isFinite(at) || at < 0 || at > 1000)
      return { error: "Outside a layer clip. Reduce the offset or move the playhead." }
    if (parts[prop].some((f) => f.at === at))
      return { error: "A key already exists there. Choose another time." }
    let group = edit.kind === "group" ? edit.name : frame.group
    if (inserting && group) {
      if (!copies.has(group)) copies.set(group, uid())
      group = copies.get(group)
    }
    parts[prop].push({ ...frame, at, group })
    selected.add(keyId(id, prop, at))
  }
  const changes = new Map<string, string>()
  for (const [id, parts] of changed) {
    for (const prop of properties)
      if (touched.has(JSON.stringify([id, prop]))) parts[prop].sort((a, b) => a.at - b.at)
    const unit = targets.get(id)?.unit
    if (unit) {
      const result = unit.serialize(parts.position, selected)
      if ("error" in result) return result
      changes.set(id, result.raw)
    } else changes.set(id, encodeProperties(parts))
  }
  return { changes, selected, fitted }
}

export function expandGroups(lanes: KeyLane[], selection: Set<string>) {
  const groups = new Set(
    collectKeys(lanes, selection)
      .map((k) => k.frame.group)
      .filter(Boolean),
  )
  if (!groups.size) return selection
  const result = new Set(selection)
  for (const l of lanes)
    for (const p of properties)
      for (const f of l.parts[p])
        if (f.group && groups.has(f.group)) result.add(keyId(l.id, p, f.at))
  return result
}

export type MotionPreset = { name: string; keys: TimedKey[] }
export function applyPreset(lanes: KeyLane[], preset: MotionPreset, fill = false): Result {
  const ids = [...new Set(preset.keys.map((k) => k.id))]
  if (!ids.length || lanes.length < ids.length)
    return { error: "Drop on a section with at least " + ids.length + " layers." }
  const targets = lanes.slice(0, ids.length)
  if (!fill) {
    const mapped = preset.keys.map((k) => {
      const lane = targets[ids.indexOf(k.id)]
      return { ...k, id: lane.id, time: lane.start + ((lane.end - lane.start) * k.frame.at) / 1000 }
    })
    return editKeys(targets, mapped, { kind: "paste", at: Math.min(...mapped.map((k) => k.time)) })
  }
  const start = Math.max(...targets.map((l) => l.start)),
    end = Math.min(...targets.map((l) => l.end))
  if (end <= start) return { error: "The target layer clips need a shared time range." }
  const first = Math.min(...preset.keys.map((k) => k.time))
  const span = Math.max(...preset.keys.map((k) => k.time)) - first
  const mapped = preset.keys.map((k) => ({
    ...k,
    id: targets[ids.indexOf(k.id)].id,
    time: span ? ((k.time - first) * (end - start)) / span : 0,
  }))
  return editKeys(targets, mapped, { kind: "paste", at: start })
}
