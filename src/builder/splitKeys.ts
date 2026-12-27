import { unitFrames, unitTiming, type SplitConfig } from "./SplitText"
import { type KeyLane, keyId } from "./keyGroups"
import { readProperties } from "./timeline"

export const unitId = (id: string, i: number) => JSON.stringify(["split", id, i])
export const unitTick = (start: number, end: number, at: number) =>
  Number((start * 10 + ((end - start) * at) / 100).toFixed(6))

// Work in parent clip time so moving the first or last diamond can resize the unit.
export function splitLane(
  parent: KeyLane,
  c: SplitConfig,
  i: number,
  count: number,
  ms: number,
): KeyLane {
  const id = unitId(parent.id, i)
  const { start, end } = unitTiming(c, i, count, ms)
  const parts = readProperties("")
  parts.position = unitFrames(c, i).map((f) => ({ ...f, at: unitTick(start, end, f.at) }))
  return {
    id,
    start: parent.start,
    end: parent.end,
    parts,
    unit: {
      parent: parent.id,
      index: i,
      config: c,
      original: JSON.stringify(c.units[i] ?? {}),
      serialize(keys, selected) {
        if (keys.length < 2) return { error: "Keep at least two keys per split track." }
        const first = keys[0].at,
          last = keys[keys.length - 1].at
        if (last - first < 0.999999) return { error: "Widen the split clip before editing." }
        const frames = keys.map((f) => ({
          ...f,
          at: Math.round(((f.at - first) * 1000) / (last - first)),
        }))
        if (frames.some((f, j) => j && f.at === frames[j - 1].at))
          return { error: "Split keys are too close together." }
        const base = unitTiming(
          { ...c, units: { [i]: { ...c.units[i], shift: 0, length: undefined } } },
          i,
          count,
          ms,
        ).start
        const chosen = keys.map((f) => selected.delete(keyId(id, "position", f.at)))
        frames.forEach((f, j) => {
          if (chosen[j]) selected.add(keyId(id, "position", unitTick(first / 10, last / 10, f.at)))
        })
        const value = { ...c.units[i], frames }
        if (first !== parts.position[0].at || last !== parts.position.at(-1)!.at) {
          value.shift = first / 10 - base
          value.length = (last - first) / 10
        }
        return { raw: JSON.stringify(value) }
      },
    },
  }
}
