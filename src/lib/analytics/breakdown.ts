import { eventGoal, trackingLabel } from "./tracking"
import type { AnalyticsEventRow as Event } from "./aggregate"
export const utms = ["Campaign", "Source", "Content", "Term", "Medium"]
export const dimensions = ["Page", "CMS item", "Device", "OS", "Browser", "Country", ...utms]
export type Counts = Record<string, [string, number][]>
export type Breakdown = { rows: Counts; options: Record<string, string[]> }
export function dimension(e: Event, key: string): string {
  switch (key) {
    case "Page":
      return e.path.split(/[?#]/)[0]
    case "CMS item":
      return (
        e.articleSlug ||
        (["article", "item", "product"].includes(e.contentType || "") ? e.contentId : "") ||
        ""
      )
    case "Device":
      return e.device && e.device !== "Unknown" ? e.device : "Other"
    case "OS":
      return e.os || "Unknown"
    case "Browser":
      return e.browser || "Unknown"
    case "Country":
      return e.country || "Unknown"
    case "Cities":
      return e.city || "Unknown"
    case "Referrer":
      try {
        const u = new URL(e.referrer || "")
        return u.hostname.replace(/^www\./, "") || "Direct"
      } catch {
        return "Direct"
      }
    default: {
      const value = (e.metadata as Record<string, unknown> | null)?.["utm_" + key.toLowerCase()]
      return typeof value === "string" ? value.slice(0, 200) : ""
    }
  }
}
export function matches(e: Event, filters: Record<string, string>) {
  return !e.isBot && Object.entries(filters).every(([key, v]) => dimension(e, key) === v)
}
export function breakdown(events: Event[], filtered: Event[]): Breakdown {
  const options: Breakdown["options"] = {}
  const rows: Counts = {}
  for (const key of dimensions)
    options[key] = Array.from(
      new Set(
        events
          .filter((e) => !e.isBot)
          .map((e) => dimension(e, key))
          .filter(Boolean),
      ),
    ).sort()
  const sorted = (m: Map<string, number>) => Array.from(m).sort((a, b) => b[1] - a[1])
  const views = filtered.filter((e) => e.eventType === "page_view" || !e.eventType)
  for (const key of [...dimensions, "Referrer", "Cities"]) {
    const counts = new Map<string, number>()
    for (const e of views) {
      const name = dimension(e, key)
      if (name) counts.set(name, (counts.get(name) || 0) + 1)
    }
    rows[key] = sorted(counts)
  }
  const totals = new Map<string, number>(),
    uniques = new Map<string, Set<string>>()
  for (const e of filtered) {
    if (!e.eventType || e.eventType === "page_view") continue
    const goal = eventGoal(e.eventType, e.metadata)
    const key = goal ? trackingLabel(goal) : e.eventType
    totals.set(key, (totals.get(key) || 0) + 1)
    if (!uniques.has(key)) uniques.set(key, new Set())
    uniques.get(key)!.add(e.visitorId || e.ipAddress || e.sessionId || "unknown")
  }
  rows.Events = sorted(totals)
  rows.Uniques = sorted(new Map(Array.from(uniques, ([key, set]) => [key, set.size])))
  return { rows, options }
}
