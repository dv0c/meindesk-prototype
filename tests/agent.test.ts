import test from "node:test"
import assert from "node:assert/strict"
import { context, plan, response } from "../src/builder/agentPlan"
import { starter } from "../src/builder/starters"
import { validateRelease } from "../src/builder/model"
function run(actions: unknown[], docs = starter("Blank", "North")) {
  return plan(docs, "home", response.parse({ message: "OK", actions }).actions)
}
test("create Greek article, link it from a new page and keep original intact", () => {
  const docs = starter("Blank", "North")
  const before = JSON.stringify(docs)
  const p = run(
    [
      {
        op: "create",
        kind: "article",
        alias: "post",
        title: "Η πόλη",
        data: { description: "Description" },
        blocks: [{ type: "Text", p: { text: "Hello" } }],
      },
      {
        op: "create",
        kind: "page",
        title: "News",
        blocks: [{ type: "Button", p: { text: "Read", link: "post" } }],
      },
      { op: "publish", doc: "post" },
    ],
    docs,
  )
  assert.equal(JSON.stringify(docs), before)
  assert.equal(p.docs[p.publish].slug, "η-πόλη")
  assert.equal(p.docs[p.focus].nodes[0].p.link, p.publish)
  assert.equal(p.docs[p.publish].data.description, "Description")
  validateRelease(p.docs)
})
test("responsive edits, undo snapshot, settings and deletion protection", () => {
  const p = run([{ op: "append", blocks: [{ type: "Heading", p: { text: "Welcome" } }] }])
  const id = p.docs.home.nodes.at(-1)!.id
  const next = run(
    [
      { op: "layer", id, styles: { phone: { fontSize: "27px" } } },
      { op: "edit", doc: "site", data: { accent: "#abcdef" } },
      { op: "settings", title: "New" },
    ],
    p.docs,
  )
  assert.equal(next.docs.home.nodes.at(-1)!.styles.phone?.fontSize, "27px")
  assert.equal(next.settings?.title, "New")
  assert.equal(next.docs.site.data.accent, "#abcdef")
  assert.ok(run([{ op: "remove", id }], next.docs).review)
  assert.throws(() => run([{ op: "delete", doc: "home" }]))
})
test("reject executable blocks, invalid actions, unsafe links and stale ids", () => {
  for (const a of [
    { op: "append", blocks: [{ type: "HTML", p: { html: "<script>" } }] },
    { op: "shell" },
    { op: "edit", data: { apiKey: "bad" } },
    { op: "append", blocks: [{ type: "Button", p: { href: "javascript:void(0)" } }] },
    { op: "layer", id: "missing", p: { text: "x" } },
  ])
    assert.throws(() => run([a]))
  const docs = starter("Blank", "North")
  docs.site.data.apiKey = "sensitive"
  assert.ok(!context(docs, "home", [], "", []).includes("sensitive"))
})
test("store and CMS actions preserve references", () => {
  const p = run([
    { op: "create", kind: "product", title: "Cup", data: { price: "1500" } },
    { op: "create", kind: "collection", alias: "cities", title: "Cities" },
    { op: "create", kind: "item", title: "Athens", collection: "cities" },
  ])
  assert.equal(p.docs[p.docs[p.focus].data.collection].title, "Cities")
  validateRelease(p.docs)
})
test("animation clips respect device and domain changes always require review", () => {
  const p = run([{ op: "append", blocks: [{ type: "Text", p: { text: "Hello" } }] }])
  const id = p.docs.home.nodes.at(-1)!.id
  const next = run(
    [
      {
        op: "animate",
        id,
        device: "phone",
        property: "opacity",
        frames: [
          { at: 0, opacity: 0 },
          { at: 1000, opacity: 100 },
        ],
      },
    ],
    p.docs,
  )
  const layer = next.docs.home.nodes.at(-1)!
  assert.equal(JSON.parse(layer.p.timelinePhone).opacity[1].opacity, 100)
  assert.equal(layer.p.timeline, undefined)
  assert.ok(run([{ op: "domain", action: "connect", host: "example.org" }]).review)
})

import { estimate, recent, allowance, packPrompt } from "../src/lib/agent-budget"
test("window preserves current user and pin even at end of a large page", () => {
  const docs = starter("Blank", "North")
  const sample = docs.home.nodes[0] || docs.header.nodes[0]
  docs.home.nodes = Array.from({ length: 300 }, (_, i) => ({
    ...sample,
    id: "block" + i,
    children: [],
    p: { text: "Ένα μεγάλο κείμενο σε κάθε κάρτα ".repeat(3) },
  }))
  const latest = { role: "user" as const, text: "Άλλαξε το χρώμα" }
  const turns = recent([{ role: "assistant", text: "x".repeat(9000) }], latest, 4096)
  assert.deepEqual(turns, [latest])
  const limit = allowance(4096, turns)
  const scoped = context(docs, "home", [], "block299", [], limit, latest.text, "home")
  assert.equal(JSON.parse(scoped).details[0].nodes[0].id, "block299")
  assert.ok(!scoped.includes("block201"))
  const wide = context(docs, "home", [], "", [], limit)
  assert.equal(JSON.parse(wide).partial, true)
  assert.ok(estimate(wide) <= limit)
  assert.equal(JSON.parse(packPrompt(turns, scoped)).workspace.selected, "block299")
})

import { previewPages, repairLayout, type Finding } from "../src/builder/agentLayout"
test("preview repairs only change styles on the reported layer and breakpoint", () => {
  const { docs } = run([{op:"append",doc:"home",blocks:[{type:"Button",p:{text:"Hello"}}]}])
  const id = docs.home.nodes.at(-1)!.id
  const issues: Finding[] = [{doc:"home",page:"home",device:"phone",id,problem:"Overflow"}]
  const repair = (patch:object) => repairLayout(docs,"home",issues,{message:"",actions:[
    {op:"layer",doc:"home",id,...patch}
  ]})
  assert.deepEqual(repair({styles:{phone:{maxWidth:"100%"}}}).changed,["home"])
  assert.throws(()=>repair({styles:{desktop:{width:"10px"}}}))
  assert.throws(()=>repair({styles:{phone:{display:"none"}}}))
  assert.throws(()=>repair({op:"delete",id:undefined}))
  assert.throws(()=>repair({p:{text:"Other"},styles:{phone:{width:"90%"}}}))
  assert.ok(previewPages(docs,["header"],"home").includes("home"))
})
