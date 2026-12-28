import test from "node:test"
import assert from "node:assert/strict"
import { breakdown, matches } from "../src/lib/analytics/breakdown"
import type { AnalyticsEventRow } from "../src/lib/analytics/aggregate"

const page = {
  path: "/blog/story?utm_campaign=spring",
  articleSlug: "story",
  metadata: { utm_campaign: "spring", utm_medium: "social" },
  referrer: "https://www.google.com/search?q=private",
  country: "GR",
  device: "Mobile",
  browser: "Safari",
  os: "iOS",
  eventType: "page_view",
  visitorId: "a",
} as AnalyticsEventRow

test("combine page, CMS, device, country and campaign filters and remove bots", () => {
  const events = [page, { ...page, isBot: true }, { ...page, device: "Desktop" }]
  const filters = {
    Page: "/blog/story",
    "CMS item": "story",
    Device: "Mobile",
    Country: "GR",
    Campaign: "spring",
    Medium: "social",
    OS: "iOS",
    Browser: "Safari",
  }
  const { rows, options } = breakdown(
    events,
    events.filter((e) => matches(e, filters)),
  )
  assert.deepEqual(rows.Referrer, [["google.com", 1]])
  assert.deepEqual(rows.Campaign, [["spring", 1]])
  assert.deepEqual(options.Device, ["Desktop", "Mobile"])
  assert.deepEqual(rows.Term, [])
})

test("tracking separates unique visitors from all events", () => {
  const click = { ...page, eventType: "share_click" }
  const events = [page, click, click, { ...click, visitorId: "b" }]
  const { rows } = breakdown(events, events)
  assert.deepEqual(rows.Events, [["share_click", 3]])
  assert.deepEqual(rows.Uniques, [["share_click", 2]])
  assert.deepEqual(rows.Page, [["/blog/story", 1]])
})
