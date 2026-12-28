import test from "node:test"
import assert from "node:assert/strict"
import {
  arm,
  revise,
  serving,
  servingTests,
  measure,
  type Study,
} from "../src/lib/analytics/experiments"
const draft: Study = {
  kind: "test",
  id: "demo",
  steps: ["/", "/other", "form_submit"],
  version: 1,
  split: 50,
  name: "test",
  state: "draft",
  windows: [],
}
const pages = ["/", "/other"]
const [running] = revise([draft], "start", draft, pages, 10, "")
const [paused] = revise([running], "pause", running, pages, 20, "")
const [resumed] = revise([paused], "start", paused, pages, 30, "")
const hit = (time: number, eventType = "page_view", visitorId = "one") => ({
  createdAt: new Date(time),
  path: "/",
  eventType,
  visitorId,
  sessionId: null,
  ipAddress: null,
  isBot: false,
  metadata: { testId: "demo", variant: "B" },
})
test("A/B assignment stays stable, requires published variants and refuses overlapping tests", () => {
  assert.equal(arm(running, "visitor"), arm(resumed, "visitor"))
  assert.throws(() => revise([draft], "start", draft, ["/"], 1, ""), /Publish/)
  const other = { ...draft, id: "another" }
  assert.throws(() => revise([running, other], "start", other, pages, 15, ""), /active test/)
  assert.equal(serving([paused], "/"), undefined)
  assert.equal(serving([resumed], "/other"), undefined)
  const ended = revise([resumed], "B", resumed, pages, 50, "")
  assert.equal(serving(ended, "/")?.winner, "B")
  assert.throws(() => revise(ended, "delete", resumed, pages, 51, ""), /changed/)
})
test("conversions require exposure, respect pauses, exclude bots and count once", () => {
  const hits = [
    hit(9),
    hit(12, "form_submit"),
    hit(14),
    hit(15),
    hit(21, "form_submit"),
    { ...hit(16, "page_view", "bot"), isBot: true },
    hit(17, "form_submit", "unknown"),
  ]
  assert.deepEqual(measure(resumed, hits).variants.B, { visitors: 1, conversions: 0 })
  assert.deepEqual(
    measure(resumed, [hit(35, "form_submit"), ...hits, hit(37, "form_submit")]).variants.B,
    { visitors: 1, conversions: 1 },
  )
})
test("funnels follow chronological order and require separate hits for repeated steps", () => {
  const flow: Study = { ...draft, kind: "funnel", steps: ["/", "/", "form_submit"] }
  assert.deepEqual(
    measure(flow, [
      hit(4, "form_submit"),
      hit(1),
      hit(2),
      hit(2, "form_submit", "two"),
      hit(3, "page_view", "two"),
    ]).counts,
    [2, 1, 1],
  )
})

test("tracking goals preserve event type, exact ID and sequence", () => {
  const button = { ...hit(12, "click"), metadata: { trackingId: "hero" } }
  const form = { ...hit(15, "form_submit"), metadata: { trackingId: "hero" } }
  const flow: Study = { ...draft, kind: "funnel", steps: ["button:hero", "form:hero"] }
  const other = { ...button, metadata: { trackingId: "Hero" } }
  assert.deepEqual(measure(flow, [form, other]).counts, [0, 0])
  assert.deepEqual(measure(flow, [form, button]).counts, [1, 1])
  const test = { ...running, steps: ["/", "/other", "form:hero"] }
  assert.equal(measure(test, [hit(10), button, hit(14, "form_submit")]).variants.B.conversions, 0)
  assert.equal(measure(test, [hit(10), form, form]).variants.B.conversions, 1)
  assert.equal(measure(running, [hit(10), form]).variants.B.conversions, 1)
  assert.doesNotThrow(() => revise([], "create", flow, pages, 0, "flow"))
  assert.throws(() => revise([], "create", { ...flow, steps: ["/", "form:"] }, pages, 0, "flow"))
})

test("same-page variants can win without a second published page", () => {
  const input = { ...draft, steps: ["/", "layer:cta_B", "button:buy"] }
  const [created] = revise([], "create", input, ["/"], 1, "same")
  const [live] = revise([created], "start", created, ["/"], 2, "")
  assert.equal(serving([live], "/"), live)
  const [winner] = revise([live], "B", live, ["/"], 3, "")
  assert.equal(serving([winner], "/")?.winner, "B")
  assert.throws(() => revise([], "create", { ...input, kind: "funnel" }, ["/"], 1, "bad"))
})

test("parallel layers share one page view but track distinct outcomes and winners", () => {
  const a = { ...draft, id: "hero", steps: ["/", "layer:hero", "button:hero"] }
  const b = { ...draft, id: "footer", steps: ["/", "layer:footer", "form:footer"] }
  const first = revise([a, b], "start", a, ["/"], 1, "")
  const both = revise(first, "start", b, ["/"], 2, "")
  const [footer, hero] = both
  assert.equal(servingTests(both, "/").length, 2)
  const events = [
    { ...hit(3), metadata: { experiments: { hero: "B", footer: "A" } } },
    { ...hit(4, "click"), metadata: { trackingId: "hero" } },
  ]
  assert.deepEqual(measure(hero, events).variants.B, { visitors: 1, conversions: 1 })
  assert.deepEqual(measure(footer, events).variants.A, { visitors: 1, conversions: 0 })
  const won = revise(both, "B", hero, ["/"], 5, "")
  assert.equal(servingTests(won, "/").length, 2)
  assert.equal(servingTests(revise(won, "pause", footer, ["/"], 6, ""), "/").length, 1)
  for (const other of [draft, { ...a, id: "duplicate" }])
    assert.throws(() => revise([...won, other], "start", other, pages, 7, ""), /active test/)
})
