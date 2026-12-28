import test from "node:test"
import assert from "node:assert/strict"
import { editFeedback, editIssue, plan, response } from "../src/builder/agentPlan"
import { starter } from "../src/builder/starters"
import { builderInstructions, templateInstructions } from "../src/builder/agentGuide"
import { importAgentFile } from "../src/builder/agentFiles"
import { effects } from "../src/builder/motionCatalog"
import { pack } from "../src/builder/motionLibrary"
import { allowance, estimate } from "../src/lib/agent-budget"
import { dashboardCommand, dashboardSuggestions, routes } from "../src/builder/dashboardActions"
import { saveChat } from "../src/builder/dashboardHistory"
import { readFileSync } from "node:fs"

test("dashboard history retains separate chats and excludes sensitive values", () => {
  const first = saveChat([], "one", [{ kind: "user", text: "Open domain" }])
  const next = saveChat(first, "two", [{ kind: "user", text: "token=abc123" }])
  assert.deepEqual(next.map(c => c.title), ["[private]", "Open domain"])
  assert.equal(saveChat(next, "one", first[0].entries).length, 2)
  assert.doesNotMatch(JSON.stringify(next), /abc123/)
})

test("direct navigation uses only known routes and never executes a mutation", () => {
  const id = "a".repeat(24)
  for (const command of ["open domain", "άνοιξε το domain", "anoikse ta domains", "Go to Domains!"])
    assert.equal(dashboardCommand(id, command)?.url, routes(id).Domains)
  assert.equal(dashboardCommand(id, "Open website analytics")?.url, routes(id).Analytics)
  assert.equal(dashboardCommand(id, "open visual editor")?.url, routes(id)["Page Builder"])
  assert.equal(dashboardCommand(undefined, "open domain")?.url, undefined)
  for (const task of ["open domain and disconnect", "publish", "invite team", "open https://example.com", "constructor"])
    assert.equal(dashboardCommand(id, task), undefined)
})

test("dashboard autocomplete only suggests available routes", () => {
  const id = "a".repeat(24)
  assert.deepEqual(dashboardSuggestions(undefined, "analytics"), [])
  assert.deepEqual(dashboardSuggestions(id, "Open anal"), ["Open Analytics"])
  assert.equal(dashboardSuggestions(id, "").length, 5)
  for (const label of dashboardSuggestions(id, ""))
    assert.ok(Object.hasOwn(routes(id), label.slice(5)))
})

test("overview preview routes and dashboard prompt fit the smallest context", () => {
  const id = "a".repeat(24)
  const map = routes(id)
  assert.equal(map["Preview panel"], map.Overview + "?panel=preview")
  assert.equal(map["Links panel"], map.Overview + "?panel=links")
  const prompt = readFileSync("src/app/api/dashboard/agent/route.ts", "utf8").split("`")[1]
  assert.match(prompt, /Website content.*More actions/)
  assert.match(prompt, /quick message bar and right panel/)
  assert.match(prompt, /navigation keeps chat open/)
  assert.doesNotMatch(builderInstructions, /op:"dashboard"/)
  assert.ok(estimate(prompt) + 100 < 4096 - allowance(4096, []))
})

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

test("navigation resolves internal hrefs and rejects unsafe nested links without escaping safeParse", () => {
  const button = (href: string) => ({ type: "Button", p: { href } })
  const p = run(
    { op: "create", kind: "page", title: "About", slug: "about", alias: "info" },
    { op: "append", doc: "home", blocks: [button("home"), button("info"), button("about")] },
  )
  const links = p.docs.home.nodes.slice(-3).map((b) => b.p.link)
  assert.deepEqual(links, ["home", links[1], links[1]])
  assert.equal(p.docs[links[1]].slug, "about")
  assert.throws(() => run({ op: "append", blocks: [button("unknownpage")] }), /Invalid link/)
  for (const href of ["javascript:void(0)", "//evil.test", "data:text/html,test"]) {
    const result = response.safeParse({
      message: "",
      actions: [{ op: "append", blocks: [{ type: "Stack", children: [button(href)] }] }],
    })
    assert.equal(result.success, false)
    const issue = editIssue(result.error)
    assert.match(issue.message, /Invalid link/)
    assert.match(editFeedback(issue.message), /p.link/)
    assert.deepEqual(issue.path, ["actions", 0, "blocks", 0, "children", 0])
  }
})

test("shared mobile navigation uses native SVG links on multiple pages", () => {
  const blocks = [{ type: "Widget", p: { widget: "bar" } }]
  const result = run(
    { op: "create", kind: "page", title: "Shop", alias: "shop" },
    { op: "create", kind: "widget", title: "Nav", alias: "bar", blocks: [
      { type: "Stack", styles: { desktop: { display: "none" }, phone: { display: "flex", position: "fixed", bottom: "0" } },
        children: [{ type: "Image", p: { iconSet: "Lucide", icon: "Bag", link: "shop" } }] },
    ] },
    { op: "append", doc: "home", blocks },
    { op: "append", doc: "shop", blocks },
  )
  const widget = result.docs.home.nodes.at(-1)!.p.widget
  assert.equal(result.docs[result.focus].nodes.at(-1)!.p.widget, widget)
  const bar = result.docs[widget].nodes[0]
  assert.equal(bar.children[0].p.link, result.focus)
  assert.equal(bar.children[0].p.icon, "Bag")
  assert.equal(bar.styles.phone?.position, "fixed")
})

import { wantsMobileNav } from "../src/builder/agentNavigation"
import { sharedLayers } from "../src/builder/siteLayers"
import { doc, node } from "../src/builder/model"

test("mobileNav upgrades one placement and checks all seven pages without duplicating the bar", () => {
  assert.ok(wantsMobileNav("Add a mobile nav fixed on every page on bottom minimal with svg icons nav links"))
  assert.ok(!wantsMobileNav("Add a bottom mobile nav to home only"))
  const site = starter("Blank", "Test")
  for (const id of ["shop", "lookbook", "cart", "blog", "fit", "help"])
    site[id] = doc("page", id, [], {}, id)
  site.old = doc("widget", "Mobile Nav", [], {}, "old")
  site.home.nodes.push(node("Widget", { widget: "old" }))
  const action = { op: "mobileNav", links: ["home", "shop", "lookbook", "cart"] }
  const execute = (library: typeof site) => plan(library, "home", response.parse({message:"", actions:[action]}).actions)
  const p = execute(site)
  assert.ok(p.review)
  assert.deepEqual(p.docs.old, site.old)
  assert.equal(p.navigation!.pages.length, 7)
  const repeat = execute(p.docs)
  assert.deepEqual(repeat.changed, [])
  const five = plan(site, "home", response.parse({message:"", actions:[{...action, links:[...action.links, "fit"]}]}).actions)
  const icons = sharedLayers(five.docs, five.docs.home).find(x => x.block.p.navigationLabel)!.block.children
  assert.equal(new Set(icons.map(i => i.children[0].p.icon)).size, 5)
  for (const id of p.navigation!.pages) {
    const bars = sharedLayers(repeat.docs, repeat.docs[id]).filter(x => x.block.p.navigationLabel)
    assert.equal(bars.length, 1)
    assert.deepEqual(bars[0].block.children.map(i => i.p.link), action.links)
    assert.ok(bars[0].block.children.every(i => i.children[0].styles.desktop?.width === "22px"))
  }
  assert.throws(() => run({...action, links:["home","missing"]}))
  assert.throws(() => run({...action, links:["home","home"]}))
})

test("dashboard CMS shortcuts open the collection index and creation forms", () => {
  const id = "b".repeat(24)
  const base = "/prototype/" + id + "/cms?panel="
  for (const [kind, panel] of Object.entries({page:"Pages", article:"Articles", collection:"Collections"})) {
    assert.equal(routes(id)[panel], base + panel)
    assert.equal(dashboardCommand(id, "Open new " + kind)?.url, base + panel + "&create=" + kind)
  }
  assert.equal(dashboardCommand(id, "Νέα συλλογή")?.url, routes(id)["New collection"])
  assert.equal(routes(undefined)["New collection"], undefined)
  const prompt = readFileSync("src/app/api/dashboard/agent/route.ts", "utf8").split("`")[1]
  assert.match(prompt, /New collection.*Entries.*New item/)
  assert.ok(estimate(prompt) + 100 < 4096 - allowance(4096, [], true))
})

test("agent preserves grid alignment and independent inside and outside spacing", () => {
  const desktop = { display: "grid", justifyItems: "center", padding: "12px 16px", margin: "0 auto" }
  const p = run({ op: "append", blocks: [{ type: "Grid", styles: { desktop } }] })
  const applied = p.docs.home.nodes.at(-1)!.styles.desktop
  for (const [key, value] of Object.entries(desktop)) assert.equal(applied?.[key], value)
  assert.match(builderInstructions, /justifyItems/)
})

test("phone animation remains independent when exported and imported as a preset", () => {
  const p = run(
    {op:"append", blocks:[{type:"Heading", ref:"title", p:{text:"Hello"}}]},
    {op:"animate", id:"title", device:"desktop", property:"opacity", frames:[{at:0, opacity:20}, {at:1000, opacity:100}]},
    {op:"animate", id:"title", device:"phone", property:"opacity", frames:[{at:0, opacity:60}, {at:1000, opacity:100}]},
    {op:"preset", id:"title", name:"Mobile intro", device:"phone", community:false}
  )
  const layer = p.docs.home.nodes.at(-1)!.p
  assert.ok(layer.timeline && layer.timelinePhone)
  assert.notEqual(layer.timeline, layer.timelinePhone)
  const preset = importAgentFile(pack(p.presets), docs, "home").presets[0]
  assert.ok("keys" in preset && preset.keys.some(k => k.frame.opacity === 60))
})

test("position locks prevent agent moves and explicit unlocks require review", () => {
  const id = "lockedTitle"
  const lock = {op:"append", blocks:[{type:"Heading", ref:id, p:{locked:"yes"}}]}
  assert.throws(() => run(lock, {op:"move", id, index:1}), /Unlock/)
  assert.throws(() => run(lock, {op:"remove", id}), /Unlock/)
  assert.equal(run(lock, {op:"layer",id,p:{locked:""}}).review, true)
})
