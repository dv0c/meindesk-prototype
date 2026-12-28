import test from "node:test"
import assert from "node:assert/strict"
import { plan, response } from "../src/builder/agentPlan"
import { starter } from "../src/builder/starters"
import { builderInstructions, templateInstructions } from "../src/builder/agentGuide"
import { importAgentFile } from "../src/builder/agentFiles"
import { effects } from "../src/builder/motionCatalog"
import { pack } from "../src/builder/motionLibrary"
import { allowance, estimate } from "../src/lib/agent-budget"

const docs = starter("Blank", "Test")
function run(...actions: unknown[]) {
  return plan(docs, "home", response.parse({ actions, message: "" }).actions)
}
test("new layers can receive effects, keyframes and reviewed preset saves in one request", () => {
  const p = run(
    { op: "append", blocks: [{ type: "Heading", ref: "hero", p: { text: "Hello" } }] },
    { op: "effect", id: "hero", name: effects[0].name },
    {
      op: "animate",
      id: "hero",
      property: "opacity",
      frames: [
        { at: 0, opacity: 0 },
        { at: 1000, opacity: 100 },
      ],
    },
    { op: "preset", id: "hero", name: "Hero", community: true },
  )
  assert.ok(p.review && p.community)
  const preset = p.presets[0]
  assert.ok(
    "keys" in preset &&
      preset.keys.some((k) => k.prop === "opacity") &&
      preset.keys.some((k) => k.prop === "position"),
  )
  const imported = importAgentFile(pack(p.presets), docs, "home")
  assert.ok(imported.review && !imported.community)
  assert.notEqual(imported.presets[0].customId, preset.customId)
})
test("custom widget is separate from raw page markup, updates without duplicating", () => {
  const action = {
    op: "customWidget",
    title: "Counter",
    source: "<button>Count</button>",
    height: 120,
  }
  const p = run(action)
  const id = p.docs.home.nodes.at(-1)!.p.widget
  assert.ok(p.review && p.docs[id].kind === "widget")
  assert.equal(p.docs[id].nodes[0].p.html, undefined)
  const edit = plan(
    p.docs,
    "home",
    response.parse({ actions: [{ ...action, widget: id, height: 160 }], message: "" }).actions,
  )
  assert.deepEqual(edit.changed, [id])
  assert.throws(() =>
    run({ op: "append", blocks: [{ type: "HTML", p: { html: "<script></script>" } }] }),
  )
})
test("invites require a single reviewed action, template imports cannot send invites", () => {
  const invite = { op: "invite", email: "sample@example.org" }
  assert.ok(run(invite).review)
  assert.throws(() => run(invite, invite))
  assert.throws(() => importAgentFile(JSON.stringify(invite), docs, "home"))
  const result = importAgentFile(
    JSON.stringify({ kind: "template", title: "Base", blocks: [{ type: "Body" }] }),
    docs,
    "home",
  )
  assert.equal(result.docs[result.focus].kind, "template")
  assert.ok(result.review)
})
test("guide tracks effects and fits the smallest chat budget", () => {
  for (const effect of effects) assert.ok(builderInstructions.includes(effect.name))
  assert.ok(estimate(builderInstructions) + 100 < 4096 - allowance(4096, []))
})

import { agentAction } from "../src/builder/agentPlan"
import { styleKeys } from "../src/builder/styleKeys"
import { types } from "../src/builder/model"
test("each executable Builder operation, native block and style has Agent guidance", () => {
  for (const action of agentAction.options) {
    const op = action.shape.op
    for (const name of "options" in op ? op.options : [op.value])
      assert.ok(builderInstructions.includes(name), name)
  }
  for (const key of [...styleKeys, ...types.filter((t) => t !== "Component" && t !== "HTML")])
    assert.ok(builderInstructions.includes(key), key)
})

import fixture from "./market-fixture.json"
import { marketSite, marketSchema } from "../src/builder/marketTemplate"
import { installedPages } from "../src/builder/installedPages"
test("Marketplace site is independent, reviewed, installable and has working links", () => {
  const action = { op: "marketTemplate", template: fixture }
  const p = run(action)
  assert.ok(p.review && p.market)
  assert.deepEqual(p.changed, [])
  assert.equal(p.docs.home.nodes[0].children.at(-1)?.p.link, "page-contact")
  assert.equal(p.docs["page-contact"].nodes[0].children.at(-1)?.type, "Form")
  assert.ok(!JSON.stringify(p.market).includes("North"))
  assert.equal(marketSite(p.market, "My brand").site.title, "My brand")
  const imported = installedPages(fixture.name, docs, p.market)
  assert.equal(
    imported.docs[imported.home.nodes[0].children.at(-1)!.p.link].title,
    "Horizon Studio · Contact",
  )
  assert.throws(() => run(action, { op: "publish" }))
  assert.throws(() => marketSchema.parse({ ...fixture, script: "alert()" }))
  assert.throws(() =>
    marketSchema.parse({ ...fixture, pages: [fixture.pages[0], fixture.pages[0]] }),
  )
})

test("existing marketplace designs retain Agent edits through preview and install", () => {
  assert.ok(estimate(templateInstructions) + 100 < 4096 - allowance(4096, []))
  assert.ok(!templateInstructions.includes('op:"marketTemplate"'))
  const listing = marketSchema.parse(fixture)
  const original = marketSite(listing)
  const edited = plan(
    original,
    "home",
    response.parse({
      message: "",
      actions: [{ op: "append", blocks: [{ type: "Heading", p: { text: "New edition" } }] }],
    }).actions,
  ).docs
  const updated = marketSchema.parse({ ...listing, canvas: JSON.parse(JSON.stringify(edited)) })
  const preview = marketSite(updated)
  assert.equal(preview.home.nodes.at(-1)?.p.text, "New edition")
  assert.equal(preview.home.nodes[0].id, original.home.nodes[0].id)
  assert.ok(JSON.stringify(installedPages(updated.name, docs, updated)).includes("New edition"))
  assert.ok(!JSON.stringify(original).includes("New edition"))
  preview.home.nodes[0].type = "HTML"
  assert.throws(() => marketSchema.parse({ ...listing, canvas: preview }))
})
