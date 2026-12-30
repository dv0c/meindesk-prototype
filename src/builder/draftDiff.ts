import type { Doc } from "./model"

type Path = (string | number)[]
export type Difference = { path: Path; label: string; before: unknown; after: unknown }
export type Credit = { name: string; time: string }

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}
export function differences(before?: Doc, after?: Doc) {
  const out: Difference[] = []
  function visit(a: unknown, b: unknown, path: Path, names: string[]) {
    if (a === b) return
    if (object(a) && object(b)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        visit(a[key], b[key], [...path, key], [...names, key])
      }
      return
    }
    if (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((v, i) => v.id === b[i].id)
    ) {
      a.forEach((v, i) =>
        visit(
          v,
          b[i],
          [...path, i],
          [...names, (b[i].name || v.name || v.type || "") + " #" + (i + 1) + " (" + v.id + ")"],
        ),
      )
      return
    }
    out.push({ path, label: names.join(" › "), before: a, after: b })
  }
  visit(before, after, [], [])
  return out
}

// Only accept a path generated from these exact two server revisions.
export function revertField(before: Doc, after: Doc, path: Path) {
  const match = differences(before, after).find((d) => JSON.stringify(d.path) === JSON.stringify(path))
  if (!match || !path.length) throw Error("Change no longer available")
  const copy = structuredClone(after)
  let target: any = copy
  for (const key of path.slice(0, -1)) target = target[key]
  const last = path[path.length - 1]
  if (match.before === undefined) delete target[last]
  else target[last] = match.before
  return copy
}

export function unchangedAt(diff: Difference, current: Doc | undefined, older: Doc | undefined) {
  let a: any = current,
    b: any = older
  for (const key of diff.path) {
    a = a?.[key]
    b = b?.[key]
    if (typeof key === "number" && a?.id !== b?.id) return false
  }
  return JSON.stringify(a) === JSON.stringify(b)
}
