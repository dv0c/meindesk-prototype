import type { Notice } from "./notifications"
import schema from "./shadcnSchema.json"
import type { Dict } from "./model"

export type Spec = "text" | "number" | "boolean" | "date" | "event" | string[]
export type Fields = Record<string, Spec>
export type Rule = Notice & {
  event: string
  action: string
  prevent?: boolean
  stop?: boolean
}
export type Options = { props: Dict; rules: Rule[]; binding?: string }
export type Config = Record<string, Options>
export const actions = {
  custom: "Custom handler",
  toast: "Show notification · Sonner",
  navigate: "Open link",
  scroll: "Scroll to ID",
  focus: "Focus field",
  copy: "Copy text",
  toggle: "Toggle visibility",
  cancel: "Cancel event",
}
const metadata = schema as unknown as {
  parts: Record<string, string[]>
  base: Fields
  overrides: Record<string, [boolean, Fields]>
}
export function partsFor(key: string) {
  return Object.hasOwn(metadata.parts, key) ? metadata.parts[key] : []
}
export function fieldsFor(part: string): Fields {
  if (!Object.hasOwn(metadata.overrides, part)) return {}
  const [common, specific] = metadata.overrides[part]
  return common ? { ...metadata.base, ...specific } : specific
}
const record = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x)
export function readOptions(raw: string | undefined, key: string) {
  const config: Config = {}
  if (!raw) return config
  try {
    const data: unknown = JSON.parse(raw)
    if (!record(data)) return config
    for (const [name, settings] of Object.entries(data)) {
      const part = name.split(":")[0]
      if (!partsFor(key).includes(part) || !record(settings) || !/^\w+(:\d+)?$/.test(name)) continue
      const spec = fieldsFor(part),
        props: Dict = {}
      if (record(settings.props))
        for (const [k, v] of Object.entries(settings.props)) {
          if (Object.hasOwn(spec, k) && spec[k] !== "event" && typeof v === "string") props[k] = v
        }
      const rules = Array.isArray(settings.rules)
        ? settings.rules.filter(
            (r): r is Rule =>
              record(r) &&
              typeof r.event === "string" &&
              spec[r.event] === "event" &&
              typeof r.action === "string" &&
              Object.hasOwn(actions, r.action) &&
              typeof r.target === "string",
          )
        : []
      config[name] = {
        props,
        rules,
        binding: typeof settings.binding === "string" ? settings.binding : undefined,
      }
    }
  } catch {
    /* Ignore incomplete imported settings. */
  }
  return config
}
export function typedProps(part: string, props: Dict) {
  const spec = fieldsFor(part)
  const result: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(props)) {
    if (!Object.hasOwn(spec, k)) continue
    const type = spec[k]
    if (type === "text") result[k] = v
    else if (type === "boolean" && (v === "true" || v === "false")) result[k] = v === "true"
    else if (type === "number" && v.trim() && Number.isFinite(+v)) {
      let n = +v
      if (k === "numberOfMonths") n = Math.max(1, Math.min(12, Math.floor(n)))
      if (k === "maxLength" && part === "InputOTP") n = Math.max(1, Math.min(12, Math.floor(n)))
      if (k === "slidesToScroll") n = Math.max(1, Math.floor(n))
      if (k === "step" && n <= 0) continue
      if (["fromYear", "toYear"].includes(k) && (!Number.isInteger(n) || n < 1000 || n > 9999))
        continue
      result[k] = n
    } else if (type === "date" && /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)))
      result[k] = new Date(v + "T00:00:00")
    else if (Array.isArray(type) && type.includes(v))
      result[k] = ["weekStartsOn", "firstWeekContainsDate"].includes(k) ? Number(v) : v
  }
  return result
}
