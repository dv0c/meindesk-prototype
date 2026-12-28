import type { Library } from "./model"
const equal = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)
function record(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v)
}
function merge(base: unknown, local: unknown, remote: unknown): unknown {
  if (equal(local, remote) || equal(base, remote)) return local
  if (equal(base, local)) return remote
  if (Array.isArray(base) && Array.isArray(local) && Array.isArray(remote)) {
    // Merge edits to different layers, never silently reorder a concurrent structural edit.
    const ids = (items: any[]) => items.map((item) => item?.id)
    if (base.every((v) => v?.id) && equal(ids(base), ids(local)) && equal(ids(base), ids(remote)))
      return base.map((v, i) => merge(v, local[i], remote[i]))
  }
  if ((record(base) || base === undefined) && record(local) && record(remote)) {
    const entries = []
    for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const value = merge(base?.[k], local[k], remote[k])
      if (value !== undefined) entries.push([k, value])
    }
    return Object.fromEntries(entries)
  }
  throw Error("Conflicting edits. Download your draft before reloading the latest version.")
}
export function mergeCanvas(base: Library, local: Library, remote: Library) {
  return merge(base, local, remote) as Library
}
