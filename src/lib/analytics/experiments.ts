import { eventGoal, isTrackingGoal } from "./tracking"
import type { AnalyticsEventRow } from "./aggregate"
export const goals = [
  "form_submit",
  "click",
  "search",
  "contact_click",
  "phone_click",
  "website_click",
  "share_click",
  "listing_open",
  "favorite_click",
  "login",
  "register",
]
export type Study = {
  id: string
  name: string
  kind: "funnel" | "test"
  steps: string[]
  split: number
  state: "draft" | "running" | "paused" | "ended"
  windows: [number, number | null][]
  winner?: "A" | "B"
  version: number
}
export type LayerChoice = { path: string; token: string; name: string; goal: string }
export type StudyBook = {
  layers?: LayerChoice[]
  publishedGoals?: string[]
  draftGoals?: string[]
  items: Study[]
  pages: string[]
  owner: boolean
}
export function studies(settings: unknown): Study[] {
  const list = (settings as { builderStudies?: Study[] } | null)?.builderStudies
  return Array.isArray(list) ? list : []
}
export function arm(test: Study, visitor: string) {
  let bucket = 0
  for (const c of test.id + visitor) bucket = (Math.imul(bucket, 31) + c.charCodeAt(0)) >>> 0
  return bucket % 100 < test.split ? "A" : "B"
}
export function serving(items: Study[], path: string) {
  return servingTests(items, path)[0]
}
export function servingTests(items: Study[], path: string) {
  return items.filter(
    (t) => t.kind === "test" && t.steps[0] === path && (t.state === "running" || t.winner === "B"),
  )
}
function conflicts(items: Study[], test: Study) {
  const target = test.steps[1]
  return servingTests(items, test.steps[0]).some(
    (other) =>
      other.id !== test.id &&
      (other.steps[1] === target ||
        !target.startsWith("layer:") ||
        !other.steps[1].startsWith("layer:")),
  )
}
type Hit = Pick<
  AnalyticsEventRow,
  | "createdAt"
  | "visitorId"
  | "sessionId"
  | "ipAddress"
  | "eventType"
  | "path"
  | "isBot"
  | "metadata"
>
function reached(e: Hit, step: string) {
  if (isTrackingGoal(step)) return eventGoal(e.eventType, e.metadata) === step
  return step.startsWith("/")
    ? e.eventType === "page_view" && e.path.split(/[?#]/)[0] === step
    : e.eventType === step
}
export function measure(study: Study, hits: Hit[]) {
  const counts = study.steps.map(() => 0)
  const progress = new Map<string, number>()
  const exposed = new Map<string, "A" | "B">()
  const converted = new Set<string>()
  const variants = { A: { visitors: 0, conversions: 0 }, B: { visitors: 0, conversions: 0 } }
  for (const e of [...hits].sort((a, b) => +a.createdAt - +b.createdAt)) {
    const v = e.visitorId || e.sessionId || e.ipAddress
    if (e.isBot || !v || v === "unknown") continue
    if (study.kind === "funnel") {
      const i = progress.get(v) || 0
      if (i < counts.length && reached(e, study.steps[i])) {
        counts[i]++
        progress.set(v, i + 1)
      }
      continue
    }
    if (
      !study.windows.some(
        ([start, end]) => +e.createdAt >= start && (end === null || +e.createdAt < end),
      )
    )
      continue
    const meta = e.metadata as {
      testId?: string
      variant?: string
      experiments?: Record<string, unknown>
    } | null
    const variant = exposed.get(v)
    if (!variant) {
      const assigned = meta?.testId === study.id ? meta.variant : meta?.experiments?.[study.id]
      if (reached(e, study.steps[0]) && (assigned === "A" || assigned === "B")) {
        exposed.set(v, assigned)
        variants[assigned].visitors++
      }
    } else if (!converted.has(v) && reached(e, study.steps[2])) {
      variants[variant].conversions++
      converted.add(v)
    }
  }
  return { counts, variants }
}
export type Results = ReturnType<typeof measure>
export type Command = "create" | "edit" | "delete" | "start" | "pause" | "stop" | "A" | "B"
export function revise(
  items: Study[],
  cmd: Command,
  input: Study,
  pages: string[],
  now: number,
  newId: string,
) {
  const old = items.find((t) => t.id === input.id)
  if (cmd !== "create" && (!old || old.version !== input.version))
    throw Error("This report changed. Refresh and retry.")
  const t: Study = old
    ? structuredClone(old)
    : {
        id: newId,
        version: 0,
        name: "",
        kind: input.kind,
        state: "draft",
        windows: [],
        steps: [],
        split: 50,
      }
  if (cmd === "create" || cmd === "edit") {
    if ((cmd === "create" && old) || t.state !== "draft") throw Error("Only drafts can be edited.")
    if (!input.name.trim() || input.name.length > 80 || !["test", "funnel"].includes(t.kind))
      throw Error("Choose a valid name and type.")
    const s = input.steps
    if (
      s.length < 2 ||
      s.length > 10 ||
      !s.every(
        (x, i) =>
          (t.kind === "test" && i === 1 && /^layer:[a-zA-Z0-9_-]{1,128}$/.test(x)) ||
          goals.includes(x) ||
          isTrackingGoal(x) ||
          (/^\/(?!\/)/.test(x) && x.length < 512),
      )
    )
      throw Error("Choose 2–10 valid steps.")
    if (
      t.kind === "test" &&
      (s.length !== 3 ||
        !s[0].startsWith("/") ||
        (!s[1].startsWith("/") && !s[1].startsWith("layer:")) ||
        new Set(s).size !== 3 ||
        !Number.isInteger(input.split) ||
        input.split < 1 ||
        input.split > 99)
    )
      throw Error("Choose two different pages, a separate goal and a split between 1 and 99%.")
    t.name = input.name.trim()
    t.steps = s
    t.split = input.split
  } else if (cmd === "delete") {
    if (t.state === "running") throw Error("Pause the test before deleting it.")
    return items.filter((x) => x.id !== t.id)
  } else if (t.kind === "test" && cmd === "start" && ["draft", "paused"].includes(t.state)) {
    if (t.steps.some((x) => x.startsWith("/") && !pages.includes(x)))
      throw Error("Publish the selected pages before starting.")
    if (conflicts(items, t))
      throw Error(
        "An active test or winning variant already controls this layer or the entire page.",
      )
    t.windows.push([now, null])
    t.state = "running"
  } else if (
    t.kind === "test" &&
    ["running", "paused"].includes(t.state) &&
    ["pause", "stop", "A", "B"].includes(cmd)
  ) {
    if (cmd === "pause" && t.state !== "running") throw Error("Test already paused.")
    if (t.state === "running") t.windows[t.windows.length - 1][1] = now
    if (
      cmd === "B" &&
      (!pages.includes(t.steps[1].startsWith("layer:") ? t.steps[0] : t.steps[1]) ||
        conflicts(items, t))
    )
      throw Error("The variant is unavailable or another test is serving this page.")
    t.state = cmd === "pause" ? "paused" : "ended"
    if (cmd === "A" || cmd === "B") t.winner = cmd
  } else throw Error("Invalid operation.")
  t.version++
  return [t, ...items.filter((x) => x.id !== t.id)]
}
