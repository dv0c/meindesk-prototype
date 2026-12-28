import { letters, parseSplit, splitDefault, splitPresets, unitFrames, unitTiming } from "../src/builder/SplitText"
import { effects } from "../src/builder/MotionStore"
import { applyPreset, expandGroups, collectKeys, editKeys, keyId, type KeyLane } from "../src/builder/keyGroups"
import { dragRange, masterRange, passageBounds, readScenes, scrollBounds, scrollSettings, scrollTick } from "../src/builder/scrollSequence"
import {
  readProperties, encodeProperties, properties,
  curveValue, layerClip, layerTick, sectionTick, trimClip, normalizeCurve,
  durationOf,
  putKey,
  readFrames,
  rest,
  sample,
  timelineCSS,
  trackFor,
} from "../src/builder/timeline"
import { pageMotion, layerMotion, motionDefaults } from "../src/builder/motion"
import { existsSync } from "node:fs"
import { recommended } from "../src/builder/fullSites"
import { test } from "node:test"
import assert from "node:assert/strict"
import { starter, starters, storePages, productCard, newDoc } from "../src/builder/starters"
import {
  node,
  move,
  releaseMap,
  props,
  doc,
  layout,
  walk,
  pathOf,
  slugify,
  validateRelease,
  type Dict,
} from "../src/builder/model"
import { purchase, priceKey, reserve } from "../src/builder/commerce"
import { quote } from "../src/builder/cart"
import { cleanHTML } from "../src/builder/repository"
for (const name of starters)
  test(name + " has valid paths and templates", () => {
    const docs = starter(name, "Test")
    validateRelease(docs)
    assert.equal(pathOf(docs.home, docs), "/")
    for (const d of Object.values(docs).filter((d) => d.kind === "item"))
      assert.ok(pathOf(d, docs).startsWith("/c/"))
  })
test("overrides keep access to new defaults", () => {
  const docs = starter("Blog", "Test")
  const base = docs.articleTemplate.nodes[0]
  docs.milos.overrides[base.id] = { styles: { phone: { color: "red" } } }
  base.styles.desktop!.background = "blue"
  const layer = layout(docs.milos, docs)[0]
  assert.equal(layer.styles.desktop!.background, "blue")
  assert.equal(layer.styles.phone!.color, "red")
  assert.equal(base.styles.phone!.color, undefined)
  assert.equal(walk(layout(docs.milos, docs)).filter((n) => n.type === "Body").length, 0)
})
test("selection pulls in missing dependencies only", () => {
  const docs = starter("Blog", "Test")
  const draft: Dict = Object.fromEntries(Object.keys(docs).map((id) => [id, "new"]))
  const selected = releaseMap(docs, draft, { header: "old" }, ["milos"])
  assert.equal(selected.header, "old")
  assert.equal(selected.articleTemplate, "new")
  assert.equal(selected.about, undefined)
  assert.equal(selected.home, "new")
})
test("guards moves, duplicate slugs, cyclic widgets and unsafe HTML", () => {
  const docs = starter("Blog", "Test")
  const list = docs.home.nodes
  const before = JSON.stringify(list)
  move(list, list[0].id, list[0].children[0].id, 0)
  assert.equal(JSON.stringify(list), before)
  docs.about.slug = "journal"
  assert.throws(() => validateRelease(docs), /Duplicate/)
  docs.about.slug = "about"
  docs.header.nodes.push(node("Widget", { widget: "header" }))
  assert.throws(() => validateRelease(docs), /Circular/)
  assert.equal(slugify("Νέα άρθρα!"), "νέα-άρθρα")
  assert.equal(cleanHTML("<p>ok</p><script>bad()</script>"), "<p>ok</p>")
})
test("digital checkout accepts omitted address, physical orders require it", async () => {
  const docs = starter("Store", "Test")
  const physical = Object.values(docs).find((d) => d.kind === "product")!
  const cart = [{ product: physical.id, variant: "Sand", qty: 1 }]
  const entry = purchase.parse({
    cart,
    buyer: { name: "QA", country: "GR", email: "qa@example.invalid" },
    price: priceKey(quote(docs, cart, "GR")),
  })
  assert.equal(entry.buyer.address, "")
  await assert.rejects(reserve("unavailable", docs, entry), /shipping address/)
})
test("mixed cart shipping, VAT and server prices", () => {
  const docs = starter("Store", "Test")
  const physical = Object.values(docs).find((d) => d.kind === "product")!
  docs.file = doc("product", "PDF", [], { price: "500", digital: "yes", file: "private" }, "file")
  docs.site.data.vat = "10"
  const digital = { product: "file", variant: "Standard", qty: 1 }
  const cart = [digital, { product: physical.id, variant: "Sand", qty: 2 }]
  assert.equal(quote(docs, cart, "GR").total, 6600)
  assert.equal(quote(docs, cart, "DE").total, 7370)
  assert.equal(quote(docs, [digital], "DE").shipping, 0)
  assert.throws(() => quote(docs, [{ ...digital, qty: -1 }], "GR"))
  assert.throws(() => quote(docs, cart, "CH"))
})

import { groupWidget, widgetLayers } from "../src/builder/model"
import { begin, receipt, methods } from "../src/builder/payments"
import type { StudioOrder, StudioPayment } from "../src/generated/client"
test("widget grouping, overrides, variants and independent copies", () => {
  const d = doc("page", "Test", [node("Text", { text: "One" }), node("Text", { text: "Two" })])
  const [one, two] = d.nodes
  const w = groupWidget(d, [one.id, two.id], "Label")
  const use = d.nodes[0]
  assert.equal(d.nodes.length, 1)
  use.p[one.id] = "Overridden"
  const detached = widgetLayers(w, use)
  assert.equal(detached[0].p.text, "Overridden")
  two.p.text = "Edited"
  w.data.variants = "yes"
  use.p.variant = two.id
  assert.equal(widgetLayers(w, use)[0].p.text, "Edited")
  assert.equal(detached[1].p.text, "Two")
})
test("provider handoffs and receipt checks with simulated provider responses", async (t) => {
  const old = process.env.MEINDESK_MERCHANTS
  const config = {
    mode: "test",
    secret: "test-secret",
    client: "client",
    enabled: true,
    source: "1234",
  }
  const providers = {
    Stripe: { ...config, secret: "sk_test_example" },
    PayPal: config,
    Viva: config,
  }
  process.env.MEINDESK_MERCHANTS = JSON.stringify({
    merchant: { origin: "https://shop.example.invalid", providers },
  })
  t.after(() => {
    if (old === undefined) delete process.env.MEINDESK_MERCHANTS
    else process.env.MEINDESK_MERCHANTS = old
  })
  assert.deepEqual(methods("other", "EUR"), [])
  assert.deepEqual(methods("merchant", "GBP"), ["Stripe", "PayPal"])
  const order = {
    id: "order1",
    siteId: "merchant",
    total: 1650,
    currency: "EUR",
    state: "pending",
    expires: new Date(Date.now() + 60000),
  } as StudioOrder
  let price = 1650
  t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
    const data = (v: unknown) => Response.json(v)
    if (url.endsWith("token")) return data({ access_token: "token" })
    if (url.endsWith("sessions")) return data({ id: "s1", url: "https://stripe.example.invalid" })
    if (url.endsWith("sessions/s1"))
      return data({
        id: "s1",
        client_reference_id: order.id,
        amount_total: price,
        currency: "eur",
        payment_status: "paid",
        livemode: false,
        payment_intent: "charge",
      })
    if (url.endsWith("v2/checkout/orders"))
      return data({
        id: "p1",
        links: [{ rel: "payer-action", href: "https://paypal.example.invalid" }],
      })
    if (url.endsWith("orders/p1")) return data({ id: "p1", status: "APPROVED" })
    if (url.endsWith("p1/capture"))
      return data({
        id: "p1",
        purchase_units: [
          {
            reference_id: order.id,
            payments: {
              captures: [
                {
                  id: "capture",
                  status: "COMPLETED",
                  amount: { currency_code: "EUR", value: String(price / 100) },
                },
              ],
            },
          },
        ],
      })
    if (url.endsWith("v2/orders")) return data({ orderCode: 42 })
    if (url.includes("v2/transactions/"))
      return data({ orderCode: 42, statusId: "F", currencyCode: 978, amount: price / 100 })
    throw Error("Unexpected request " + url)
  })
  for (const provider of Object.keys(providers)) {
    const redirect = await begin(order, provider, "attempt")
    const payment = {
      ...redirect,
      provider,
      siteId: "merchant",
      id: "attempt",
    } as unknown as StudioPayment
    const txn = "00000000-0000-0000-0000-000000000001"
    price = 1650
    assert.ok(await receipt(order, payment, txn))
    price = 1649
    assert.equal(await receipt(order, payment, txn), undefined)
  }
})

import { checkWriter } from "../src/builder/writerAccess"
import { widgetLayers as resolveWidget } from "../src/builder/model"

test("protected guide exposes its title and description while retaining the source and layout", () => {
  const docs = starter("Studio", "Test")
  const article = structuredClone(docs.milos)
  const guide = article.nodes.find((n) => n.type === "Widget")!
  const fields = walk(docs.guide.nodes).filter((n) => n.p.expose)
  assert.equal(fields.length, 2)
  guide.p[fields[0].id] = ""
  guide.p[fields[1].id] = "An edited route"
  checkWriter(docs, [article], [])
  const layers = walk(resolveWidget(docs.guide, guide))
  assert.equal(layers.find((n) => n.id === fields[0].id)?.p.text, "")
  assert.equal(layers.find((n) => n.id === fields[1].id)?.p.text, "An edited route")
  assert.ok(fields[0].p.text)
  guide.styles.desktop = { width: "112px" }
  assert.throws(() => checkWriter(docs, [article], []), /protected/)
  assert.throws(() => checkWriter(docs, [], [article.id]), /protected/)
})

import { sanitizeLoginCallbackUrl } from "../src/lib/auth/safe-callback-url"

test("login preserves the requested project and rejects external destinations", () => {
  for (const path of [
    "/dashboard?new=1",
    "/prototype/0123456789abcdef01234567/cms?panel=Pages",
    "/prototype/0123456789abcdef01234567/articles/milos",
  ])
    assert.equal(sanitizeLoginCallbackUrl(path), path)
  for (const path of [
    "/dashboard-other",
    "/prototype/try/builder",
    "//elsewhere.invalid/dashboard",
    "https://elsewhere.invalid",
    "/dashboard/../login",
    "/\\elsewhere.invalid/dashboard",
  ])
    assert.equal(sanitizeLoginCallbackUrl(path), "/dashboard")
})

test("store setup is idempotent and a product card links its source and cart to the release", () => {
  const docs = starter("Blank", "New shop")
  const product = newDoc("product", "Linen shirt")
  product.data.price = "4500"
  docs[product.id] = product
  const { shop, cart } = storePages(docs)
  storePages(docs)
  assert.equal(walk(shop.nodes).filter((b) => b.p.source === "product").length, 1)
  assert.equal(walk(cart.nodes).filter((b) => b.type === "Cart").length, 1)
  const card = productCard(product)
  docs.home.nodes.push(card)
  assert.equal(card.children.find((b) => b.type === "Buy")?.p.record, product.id)
  const price = walk(shop.nodes).find((b) => b.bind.text === "formattedPrice")!
  assert.equal(props(price, product, docs).text, "€45.00")
  validateRelease(docs)
  const draft = Object.fromEntries(Object.keys(docs).map((id) => [id, "1"]))
  const release = releaseMap(docs, draft, {}, ["home"])
  assert.equal(release[cart.id], "1")
  assert.equal(release[product.id], "1")
})

import { suggestedAddress, applyStyle } from "../src/builder/setup"
import { deletionBlocker, duplicateDocument } from "../src/builder/documentActions"
test("Website setup makes a usable address and persists individual style choices", () => {
  assert.equal(suggestedAddress("Μήλος · Travel"), "milos-travel")
  const site: Dict = { custom: "keep" }
  applyStyle(site, { palette: "Sea", typeface: "Editorial", accent: "#abcd12" })
  assert.equal(site.accent, "#abcd12")
  assert.equal(site.font, "Georgia, serif")
  assert.equal(site.custom, "keep")
})
test("A duplicate has its own path and new layer IDs but keeps the shared template", () => {
  const docs = starter("Blog", "Test")
  const article = Object.values(docs).find((d) => d.kind === "article")!
  const a = duplicateDocument(article, docs)
  docs[a.id] = a
  const b = duplicateDocument(article, docs)
  docs[b.id] = b
  assert.notEqual(a.id, article.id)
  assert.notEqual(a.slug, b.slug)
  assert.notEqual(a.nodes[0].id, article.nodes[0].id)
  assert.equal(a.data.template, article.data.template)
  validateRelease(docs)
})
test("Draft removal preserves shared layouts, CMS relationships, and the cart", () => {
  const docs = starter("Store", "Test")
  assert.ok(deletionBlocker(docs.home, docs))
  assert.ok(
    deletionBlocker(
      Object.values(docs).find((x) => x.slug === "cart")!,
      docs,
    ),
  )
  const collection = doc("collection", "Library")
  const item = doc("item", "Book", [], { collection: collection.id })
  const ref = doc("item", "Series", [], { collection: collection.id, book: item.id })
  collection.fields.push({ id: "book", name: "Book", type: "relation", target: collection.id })
  for (const d of [collection, item, ref]) docs[d.id] = d
  assert.match(deletionBlocker(collection, docs), /Book/)
  assert.match(deletionBlocker(item, docs), /Series/)
  assert.equal(deletionBlocker(ref, docs), "")
})

for (const { name, count } of recommended)
  test(name + " has connected pages, local assets and complete navigation", () => {
    const docs = starter(name, "Test")
    const pages = Object.values(docs).filter((d) => d.kind === "page" || d.kind === "product")
    assert.equal(pages.length, count)
    const paths = pages.map((p) => pathOf(p, docs))
    const nodes = Object.values(docs).flatMap((d) => walk(d.nodes))
    assert.equal(nodes.filter((n) => n.type === "Form").length, 1)
    for (const p of pages) {
      const blocks = walk(layout(p, docs))
      for (const { p: props } of blocks) {
        if (props.href?.startsWith("#")) {
          assert.equal(blocks.filter((b) => b.p.anchor === props.href.slice(1)).length, 1)
        }
      }
      if (p.kind === "product") {
        assert.ok(existsSync("public" + p.data.cover))
        assert.ok(walk(layout(p, docs)).some((n) => n.type === "Buy"))
      } else if (p.data.nav !== "yes") {
        assert.ok(nodes.some((n) => n.p.href === pathOf(p, docs)))
      }
      assert.equal(
        walk(layout(p, docs)).filter((n) => n.type === "Heading" && n.p.level === "1").length,
        1,
      )
    }
    for (const { type, p } of nodes) {
      if (p.href && !p.href.startsWith("#")) assert.ok(paths.includes(p.href), p.href)
      if (type === "Image" && p.src) assert.ok(existsSync("public" + p.src), p.src)
    }
  })

test("Stride products have a shop, size variants and checkout without duplicate store pages", () => {
  const docs = starter("Stride", "Test")
  const products = Object.values(docs).filter((d) => d.kind === "product")
  assert.equal(products.length, 6)
  assert.equal(storePages(docs).shop.id, "shop")
  assert.equal(storePages(docs).cart.id, "cart")
  assert.ok(products.every((d) => d.data.variants.includes("EU 40") && Number(d.data.price) > 0))
  const cart = [{ product: products[0].id, variant: "EU 40", qty: 2 }]
  assert.equal(quote(docs, cart, "GR").total, Number(products[0].data.price) * 2 + 500)
})

import { ensureBlog } from "../src/builder/starters"
import { articleStats, articleTags, queryArticles, articleIndex } from "../src/builder/blog"

test("Blog reuses the site's feed, never overwrites unrelated routes and has searchable post data", () => {
  const docs = starter("Blank", "Press")
  const existing = doc("page", "Blog", [node("Text", { text: "Existing page" })])
  docs[existing.id] = existing
  const blog = ensureBlog(docs)
  assert.equal(blog.slug, "blog-2")
  assert.equal(existing.nodes[0].p.text, "Existing page")
  assert.equal(ensureBlog(docs).id, blog.id)
  assert.equal(articleIndex(starter("Studio", "Test"))?.slug, "journal")
  const a = newDoc("article", "Sea"),
    b = newDoc("article", "Mountains")
  a.nodes = [node("Section", {}, {}, [node("Text", { text: "Στη Μήλο, ξανά" })])]
  Object.assign(a.data, {
    tags: "Food, Travel, Food",
    author: "Eve",
    category: "Greece",
    featured: "yes",
    date: "2020-05-01",
  })
  docs[a.id] = a
  docs[b.id] = b
  assert.deepEqual(articleTags(a.data.tags), ["Food", "Travel"])
  assert.equal(articleStats(a).words, 3)
  assert.deepEqual(queryArticles([a, b], "μηλο", { tags: "Food", category: "Greece" }, "Newest"), [
    a,
  ])
  assert.deepEqual(queryArticles([a, b], "", { tags: "Foo" }, "Newest"), [])
  assert.deepEqual(queryArticles([b, a], "", {}, "Newest"), [a, b])
  assert.deepEqual(queryArticles([b, a], "articleTemplate", {}, "Newest"), [])
  const summary = walk(blog.nodes).find((n) => n.bind.text === "excerpt")!
  assert.equal(props(summary, a, docs).text, "Στη Μήλο, ξανά")
  validateRelease(docs)
})

test("The template gallery includes a cover and reachable internal links for each populated starter", () => {
  for (const name of starters.filter(name => name !== "Blank")) {
    assert.ok(existsSync("public/images/templates/previews/" + name + ".webp"), name)
    const docs = starter(name, name)
    const paths = Object.values(docs).map(d => pathOf(d, docs))
    for (const d of Object.values(docs)) {
      for (const b of walk(d.nodes)) {
        if (b.p.href?.startsWith("/")) assert.ok(paths.includes(b.p.href), name + " " + b.p.href)
      }
      if (recommended.some(entry => entry.name === name) && ["page", "product"].includes(d.kind)) {
        assert.ok(layout(d, docs).length >= 4, name + " " + d.title)
      }
    }
  }
})

test("Recommended homepages keep distinct block structures and fresh layers", () => {
  const layouts = new Set<string>()
  for (const { name } of recommended) {
    const docs = starter(name, "House")
    assert.equal(docs.site.data.edition, name)
    const blocks = walk(docs.home.nodes)
    const signature = docs.home.nodes.map(b => [b.type, b.children.map(c => c.type)])
    layouts.add(JSON.stringify(signature))
    const ids = new Set(blocks.map(b => b.id))
    assert.equal(ids.size, blocks.length)
    assert.ok(walk(starter(name, "House").home.nodes).every(b => !ids.has(b.id)))
  }
  assert.equal(layouts.size, recommended.length)
  assert.equal(starter("Blank", "House").site.data.edition, undefined)
})

test("Stride window follows the price, title and path of its product", () => {
  const docs = starter("Stride", "Store")
  const window = docs.home.nodes.find(b => b.p.composition === "drop")!
  const card = window.children[0]
  const product = docs[card.children[0].p.record]
  product.title = "New release"
  product.slug = "new-release"
  product.data.price = "7900"
  const fields = walk(card.children).map(b => props(b, docs.home, docs))
  assert.ok(fields.some(p => p.text === "New release" && p.href === "/product/new-release"))
  assert.ok(fields.some(p => p.text?.includes("79")))
})

test("Motion settings inherit site defaults and support explicit page overrides", () => {
  const base = { edition: "Luna", cutDuration: "840", cutCurve: "linear" }
  assert.equal(pageMotion({}).name, "None")
  assert.equal(pageMotion(base).name, "Arch")
  assert.equal(pageMotion({ ...base, pageCut: "None" }).name, "None")
  assert.deepEqual(pageMotion({ ...base, pageCut: "Peak" }, { pageCut: "Speed" }), {
    name: "Speed",
    duration: 840,
    curve: "linear",
  })
  assert.equal(pageMotion(base, { pageCut: "None" }).name, "None")
  assert.equal(pageMotion(base, { pageCut: "constructor" }).name, "None")
  assert.equal(pageMotion(base, { cutDuration: "50000" }).duration, 3000)
})
test("Scroll, loop, entrance and pin tracks can be combined on a plain layer", () => {
  const css = layerMotion(
    ".sample",
    {
      scrollEffect: "Slide",
      scrollPhase: "Exit",
      scrollStart: "20",
      scrollEnd: "70",
      parallax: "Horizontal",
      depth: "-12",
      pin: "All",
      pinOffset: "80",
      loop: "Float",
    },
    false,
    "pt-Rise 400ms ease-out backwards",
    true,
  )
  for (const part of [
    "position:sticky",
    "top:80px",
    "md-panX",
    "md-slide",
    "exit 20% exit 70%",
    "md-Float",
    "pt-Rise",
    "view(),view(),auto,auto",
    "running,running,running,paused",
    "prefers-reduced-motion",
  ])
    assert.ok(css.includes(part), part)
  const unsafe = layerMotion(
    ".sample",
    {
      scrollEffect: "constructor",
      pin: "All",
      pinOffset: "0}body{display:none",
      parallax: "Vertical",
      depth: "500",
    },
    true,
    "",
    false,
  )
  assert.ok(!unsafe.includes("body"))
  assert.ok(unsafe.includes("--md-depth:35%"))
})
test("Luna menu defaults can be disabled without modifying the original blocks", () => {
  const docs = starter("Luna", "Luna")
  const nodes = docs.menu.nodes
  const defaults = motionDefaults(nodes, true)
  const pin = walk(nodes).find((b) => b.p.composition === "pin")!
  assert.equal(defaults.get(pin.id)?.pin, "Wide")
  assert.equal(layerMotion(".pin", { ...defaults.get(pin.id), pin: "None" }, false, "", false), "")
  assert.equal(pin.p.pin, undefined)
})


test("Keyframes insert, move and replace at the playhead", () => {
  const keys = putKey([{ ...rest, at: 800 }], rest)
  assert.deepEqual(
    keys.map((k) => k.at),
    [0, 800],
  )
  const moved = putKey(keys, { ...rest, at: 200, x: 100 }, 0)
  assert.deepEqual(
    moved.map((k) => k.at),
    [200, 800],
  )
  assert.equal(putKey(moved, { ...rest, at: 200, y: 40 }).length, 2)
  assert.equal(sample(moved, 0).x, 100)
  assert.equal(sample(moved, 500).x, 50)
  assert.equal(sample(moved, 1000).x, 0)
  assert.equal(
    sample(
      [
        { ...rest, ease: "Hold" },
        { ...rest, x: 60, at: 800 },
      ],
      799,
    ).x,
    0,
  )
})
test("Tracks inherit down the breakpoint chain until explicitly cleared", () => {
  const p = { timeline: "desktop", timelineTablet: "tablet", timelinePhone: "" }
  assert.equal(trackFor(p, "desktop"), "desktop")
  assert.equal(trackFor(p, "phone"), "tablet")
  assert.equal(trackFor({ ...p, timelinePhone: "[]" }, "phone"), "[]")
  assert.equal(trackFor({ ...p, timelineTablet: "" }, "phone"), "desktop")
})
test("Timeline CSS uses bounded numeric channels and approved timing functions", () => {
  const unsafe = "}body{display:none}"
  const raw = JSON.stringify([
    { at: 900, x: 9000, opacity: -7, ease: unsafe, rotate: unsafe },
    { at: 35, y: 40 },
    { at: 35, y: 80 },
    { at: -1 },
  ])
  const frames = readFrames(raw)
  assert.equal(frames.length, 2)
  assert.equal(frames[0].y, 80)
  assert.equal(frames[1].x, 2400)
  assert.equal(frames[1].opacity, 0)
  assert.equal(durationOf({ timelineMs: "9999999" }), 60000)
  const css = timelineCSS(
    "sample",
    { timeline: raw, timelinePhone: "[]" },
    { timelineLoop: "yes" },
    false,
  )
  assert.ok(!css.includes(unsafe))
  assert.match(css, /infinite/)
  assert.match(css, /prefers-reduced-motion/)
  assert.match(css, /1200px/)
  assert.match(timelineCSS("sample", { timeline: raw }, {}, true), /paused/)
  assert.equal(timelineCSS("sample", { timeline: "invalid" }, {}, false), "")
})

import { uiSections } from "../src/builder/uiSections"
test("UI templates insert independent editable trees and use bundled images", () => {
  const keys = new Set<string>()
  const ids = new Set<string>()
  for (const entry of uiSections) {
    assert.ok(!keys.has(entry.key))
    keys.add(entry.key)
    for (const block of [entry.make(), entry.make()]) {
      assert.equal(block.type, "Section")
      assert.ok(block.children.length)
      for (const child of walk([block])) {
        assert.ok(!ids.has(child.id))
        ids.add(child.id)
        if (child.type === "Image") assert.ok(existsSync("public" + child.p.src))
        if (child.type === "Grid") assert.equal(child.styles.phone?.gridTemplateColumns, "1fr")
      }
    }
  }
})

test("Page scroll maps the selected interval to the whole timeline in either direction", () => {
  const { from, to } = scrollBounds({ scrollFrom: "15", scrollTo: "85" }, 800, 2000)
  assert.deepEqual([from, to], [300, 1700])
  assert.deepEqual(
    [0, 300, 1000, 1700, 1950, 1000, 0].map((y) => scrollTick(y, from, to)),
    [0, 0, 500, 1000, 1000, 500, 0],
  )
  assert.equal(scrollTick(0, 0, 0), 1000)
  assert.equal(scrollSettings({ scrollFrom: "99", scrollTo: "5" }).end, 100)
})

test("Pins follow the viewport and release at the final keyframe", () => {
  const values = { pinStart: "10", pinDistance: "150" }
  assert.deepEqual(scrollBounds(values, 800, 2000, 400), { from: 320, to: 1520, top: 80 })
  assert.deepEqual(scrollBounds(values, 400, 2000, 0), { from: 0, to: 600, top: 40 })
  assert.equal(scrollSettings({ pinDistance: "-100" }).distance, 10)
  assert.equal(scrollSettings({ pinStart: "bad" }).inset, 0)
})

test("Scroll playback drives existing keyframes without running the time loop", () => {
  const layer = { timeline: JSON.stringify([rest, { ...rest, at: 1000, x: 90 }]) }
  const options = { timelineDriver: "scroll", timelineMs: "3000", timelineLoop: "yes" }
  const css = timelineCSS("item", layer, options, false)
  assert.match(css, /var\(--seq-delay,-3000ms\) paused/)
  assert.doesNotMatch(css, /infinite/)
  assert.match(css, /prefers-reduced-motion/)
  assert.match(timelineCSS("item", layer, { ...options, timelineDriver: "time" }, false), /infinite/)
})

test("Section timelines retain separate ranges, pins and durations", () => {
  const scenes = readScenes({
    scrollScenes: JSON.stringify([
      { id: "cover", scrollPin: "cover", pinStart: "10", pinDistance: "150", timelineMs: "6000" },
      { id: "work", scrollPin: "", scrollFrom: "20", scrollTo: "80", timelineMs: "3000" },
    ]),
  })
  const cover = scrollBounds(scenes.get("cover")!, 800, 4000, 400)
  const work = passageBounds(scenes.get("work")!, 800, 4000, 2400, 400)
  assert.deepEqual(work, { from: 1840, to: 2560 })
  assert.equal(scenes.get("work")!.scrollPin, "")
  assert.equal(scenes.get("cover")!.timelineMs, "6000")
  assert.equal(scenes.get("work")!.timelineMs, "3000")
  assert.deepEqual(
    [920, 2200, 920].map(y => [cover, work].map(r => scrollTick(y, r.from, r.to))),
    [[500, 0], [1000, 500], [500, 0]],
  )
  assert.equal(readScenes({ scrollScenes: "broken" }).size, 0)
})

test("Unpinned sections use the reachable passage at both page edges", () => {
  assert.deepEqual(passageBounds({}, 800, 2000, 0, 400), { from: 0, to: 400 })
  assert.deepEqual(passageBounds({}, 800, 2000, 2400, 400), { from: 1600, to: 2000 })
})

test("Dragging a scroll clip keeps its length and trims either edge independently", () => {
  const clip = { from: 20, to: 55 }
  assert.deepEqual(dragRange(clip, "move", -30, true), { from: 0, to: 35 })
  assert.deepEqual(dragRange(clip, "move", 90, true), { from: 65, to: 100 })
  assert.deepEqual(dragRange(clip, "from", 8.6, true), { from: 29, to: 55 })
  assert.deepEqual(dragRange(clip, "to", -8.6, false), { from: 20, to: 46.4 })
  assert.deepEqual(dragRange(clip, "from", 90, true), { from: 54.9, to: 55 })
  assert.deepEqual(dragRange(clip, "to", -90, true), { from: 20, to: 20.1 })
})

test("Overlapping master clips persist together and can return to automatic timing", () => {
  const scenes = readScenes({
    scrollScenes: JSON.stringify([
      { id: "cover", scrollPin: "cover", masterFrom: "0", masterTo: "50" },
      { id: "work", masterFrom: "20", masterTo: "60" },
    ]),
  })
  const ticks = Array.from(scenes.values(), config => {
    const { from, to } = masterRange(config)!
    return scrollTick(35, from, to)
  })
  assert.deepEqual(ticks, [700, 375])
  assert.equal(scenes.get("cover")!.scrollPin, "cover")
  assert.equal(masterRange({ masterFrom: "", masterTo: "" }), undefined)
})

test("Layer clips preserve local key times on move and trim, independently per device", () => {
  const props = { timelineClip: "100,800", timelineTabletClip: "200,600" }
  const clip = layerClip(props, "desktop")
  assert.equal(sectionTick(clip, 250), 275)
  assert.equal(layerTick(clip, 275), 250)
  assert.equal(layerTick(clip, 999), 1000)
  assert.equal(layerTick(clip, 0), 0)
  assert.deepEqual(trimClip(clip, "move", 300), { start: 300, end: 1000 })
  assert.deepEqual(trimClip(clip, "end", -900), { start: 100, end: 110 })
  assert.deepEqual(trimClip(clip, "start", 100), { start: 200, end: 800 })
  assert.deepEqual(layerClip(props, "phone"), { start: 200, end: 600 })
  assert.deepEqual(layerClip({timelineClip:"100,0"}, "desktop"), { start: 0, end: 1000 })
})

test("Cubic easing and layer ranges agree between sampling and CSS", () => {
  const timeline = JSON.stringify([
    { at: 0, x: 0, curve: [0.25, 0.1, 0.25, 1] },
    { at: 1000, x: 100 },
  ])
  const frames = readFrames(timeline)
  assert.equal(sample(frames, 500).x, 80.24)
  assert.ok(curveValue([0.22, 1.48, 0.36, 1], 0.5) > 1)
  assert.equal(normalizeCurve(["bad", 0, 1, 1]), undefined)
  assert.deepEqual(normalizeCurve([-1, -3, 5, 6]), [0, -0.5, 1, 1.5])
  const p = { timeline, timelineClip: "200,800", timelinePhoneClip: "300,900" }
  for (const editing of [true, false]) {
    const css = timelineCSS("item", p, { timelineDriver: "scroll" }, editing)
    assert.match(css, /20%\{transform:translate\(0px/)
    assert.match(css, /80%\{transform:translate\(100px/)
    assert.match(css, /30%\{transform:translate\(0px/)
    assert.match(css, /90%\{transform:translate\(100px/)
    assert.ok(css.includes("cubic-bezier(0.25,0.1,0.25,1)"))
  }
})

test("Editing one property keeps legacy motion on the other tracks intact", () => {
  const legacy = JSON.stringify([
    { at: 0, x: -40, opacity: 0, ease: "Linear" },
    { at: 1000, x: 80, opacity: 100 },
  ])
  const parts = readProperties(legacy)
  assert.equal(parts.scale.length, 0)
  const raw = encodeProperties({
    ...parts,
    opacity: [{ ...rest, at: 200, opacity: 0, curve: [0.25, 0.1, 0.25, 1] }, { ...rest, at: 1000 }],
  })
  const saved = readProperties(raw)
  assert.deepEqual(saved.position.map(f => f.at), [0, 1000])
  assert.deepEqual(saved.opacity.map(f => f.at), [200, 1000])
  assert.equal(sample(saved.position, 600).x, 32)
  assert.equal(sample(saved.opacity, 600).opacity, 80.24)
  assert.equal(encodeProperties(saved), raw)
  assert.equal(readProperties(encodeProperties({ ...saved, opacity: [] })).position.length, 2)
})

test("All property animations share the layer clip and use separate CSS timing functions", () => {
  const timeline = JSON.stringify({
    position: [{ at: 0, x: -120, y: 25, ease: "Linear" }, { at: 1000 }],
    scale: [{ at: 0, scale: 50, ease: "Hold" }, { at: 750, scale: 120 }],
    rotation: [{ at: 250, rotate: -60, ease: "In" }, { at: 750, rotate: 60 }],
    opacity: [{ at: 0, opacity: 0, curve: [0.25, 0.1, 0.25, 1] }, { at: 1000 }],
    blur: [{ at: 250, blur: 10, ease: "Out" }, { at: 750, blur: 0 }],
  })
  const tracks = readProperties(timeline)
  assert.equal(sample(tracks.scale, 500).scale, 50)
  assert.equal(sample(tracks.rotation, 500).rotate, -30)
  assert.equal(sample(tracks.blur, 500).blur, 2.5)
  for (const editing of [true, false]) {
    const css = timelineCSS("item", { timeline, timelineClip: "200,800" }, { timelineDriver: "scroll" }, editing)
    for (const prop of properties) assert.ok(css.includes("@keyframes seq-item-0-" + prop))
    assert.ok(css.includes("20%{translate:-120px 25px;animation-timing-function:linear"))
    assert.ok(css.includes("20%{scale:0.5;animation-timing-function:steps(1,end)"))
    assert.ok(css.includes("35%{rotate:-60deg"))
    assert.ok(css.includes("65%{filter:blur(0px)"))
    assert.ok(css.includes("opacity:0;animation-timing-function:cubic-bezier(0.25,0.1,0.25,1)"))
    assert.equal(css.match(/var\(--seq-delay/g)?.length, 5)
  }
  const bounce = readFrames('[{"at":0,"opacity":0,"blur":10,"x":0,"curve":[0.22,1.48,0.36,1]},{"at":1000,"x":100}]')
  const mid = sample(bounce, 500)
  assert.equal(mid.opacity, 100)
  assert.equal(mid.blur, 0)
  assert.ok(mid.x > 100)
})

test("Group edits preserve ruler offsets across layers with different clip lengths", () => {
  const lanes: KeyLane[] = [
    {id:"a",start:0,end:1000,parts:readProperties(JSON.stringify({
      opacity:[{at:200,opacity:50,curve:[0.3,0,0.5,1]},{at:700,opacity:100}],
      blur:[{at:240,blur:4}]
    }))},
    {id:"b",start:100,end:600,parts:readProperties(JSON.stringify({
      position:[{at:300,x:10,y:15,ease:"In"}]
    }))}
  ]
  const selection = new Set([keyId("a","opacity",200),keyId("a","blur",240),keyId("b","position",300)])
  const keys = collectKeys(lanes,selection)
  function apply(action: Parameters<typeof editKeys>[2]) {
    const result = editKeys(lanes,keys,action)
    if ("error" in result) throw new Error(result.error)
    const updated = lanes.map(l => ({...l,parts:readProperties(result.changes.get(l.id)!)}))
    return {selected:collectKeys(updated,result.selected),updated}
  }
  assert.deepEqual(keys.map(k=>k.time),[200,240,250])
  const moved = apply({kind:"move",delta:100})
  assert.deepEqual(moved.selected.map(k=>k.time),[300,340,350])
  assert.equal(moved.selected[2].frame.at,500)
  assert.deepEqual(moved.selected[0].frame.curve,[0.3,0,0.5,1])
  assert.equal(moved.selected[2].frame.ease,"In")
  assert.deepEqual(apply({kind:"move",delta:-500}).selected.map(k=>k.time),[50,90,100])
  const pasted=apply({kind:"paste",at:400})
  assert.deepEqual(pasted.selected.map(k=>k.time),[400,440,450])
  assert.equal(pasted.updated[0].parts.opacity.length,3)
  assert.deepEqual(apply({kind:"duplicate",delta:50}).selected.map(k=>k.time),[250,290,300])
  assert.deepEqual(apply({kind:"stagger",by:"track",step:20,fit:false}).selected.map(k=>k.time),[200,260,290])
  assert.deepEqual(apply({kind:"stagger",by:"layer",step:20,fit:false}).selected.map(k=>k.time),[200,240,270])
  assert.deepEqual(apply({kind:"delete"}).updated[0].parts.opacity.map(k=>k.at),[700])
  assert.ok("error" in editKeys(lanes,keys,{kind:"paste",at:200}))
  assert.equal(lanes[0].parts.opacity.length,2)
})

test("Stagger fits a full property track only when requested", () => {
  const lanes = [{id:"hero",start:0,end:1000,parts:readProperties(JSON.stringify({
    scale:[{at:0,scale:60},{at:1000,scale:100}],
    rotation:[{at:0,rotate:-60},{at:500,rotate:-30},{at:1000,rotate:0}]
  }))}]
  const selection = new Set(["scale","rotation"].flatMap(prop=>
    (prop==="scale"?[0,1000]:[0,500,1000]).map(at=>keyId("hero",prop==="scale"?"scale":"rotation",at))))
  const keys=collectKeys(lanes,selection)
  assert.ok("error" in editKeys(lanes,keys,{kind:"stagger",by:"track",step:100,fit:false}))
  const result=editKeys(lanes,keys,{kind:"stagger",by:"track",step:100,fit:true})
  if("error" in result) throw new Error(result.error)
  assert.ok(result.fitted)
  const parts=readProperties(result.changes.get("hero")!)
  assert.deepEqual(parts.rotation.map(f=>f.at),[100,550,1000])
  assert.deepEqual(parts.scale.map(f=>f.at),[0,1000])
})

test("Groups stretch around a shared pivot and presets keep independent group IDs", () => {
  const lanes = ["one","two"].map(id=>({id,start:0,end:1000,parts:readProperties(JSON.stringify({scale:[{at:200,scale:70},{at:800,scale:100}]}))}))
  const selection = new Set(lanes.flatMap(l=>[200,800].map(at=>keyId(l.id,"scale",at))))
  const grouped=editKeys(lanes,collectKeys(lanes,selection),{kind:"group",name:"intro"})
  if("error" in grouped)throw Error(grouped.error)
  const saved=lanes.map(l=>({...l,parts:readProperties(grouped.changes.get(l.id)!)}))
  const ids=expandGroups(saved,new Set([keyId("one","scale",200)]))
  assert.equal(ids.size,4)
  const keys=collectKeys(saved,ids)
  const stretched=editKeys(saved,keys,{kind:"stretch",factor:.5,anchor:"center"})
  if("error" in stretched)throw Error(stretched.error)
  assert.deepEqual(readProperties(stretched.changes.get("two")!).scale.map(k=>k.at),[350,650])
  const targets=lanes.map(l=>({...l,id:l.id+"copy",parts:readProperties("")}))
  const result=applyPreset(targets,{name:"Bounce",keys})
  if("error" in result)throw Error(result.error)
  const first=readProperties(result.changes.get("onecopy")!).scale
  assert.deepEqual(first.map(f=>f.at),[200,800])
  assert.notEqual(first[0].group,"intro")
  assert.equal(first[0].group,readProperties(result.changes.get("twocopy")!).scale[0].group)
  assert.ok("error" in applyPreset(lanes,{name:"Bounce",keys}))
})

test("Motion Store effects produce editable tracks on empty layers without overwriting existing keys", () => {
  assert.equal(new Set(effects.map(p => p.name)).size, effects.length)
  assert.equal(new Set(effects.map(p => p.category)).size, 5)
  for (const effect of effects) {
    const target = {id:"target",start:100,end:750,parts:readProperties("")}
    const result = applyPreset([target], effect)
    if ("error" in result) throw Error(effect.name + result.error)
    assert.equal(result.selected.size, effect.keys.length)
    const raw = result.changes.get(target.id)!
    const parts = readProperties(raw)
    for (const {prop,frame} of effect.keys) {
      const key = parts[prop].find(f=>f.at===frame.at)
      assert.ok(key)
      assert.deepEqual(key.curve,frame.curve)
    }
    assert.ok(timelineCSS("demo",{timeline:raw},{timelineDriver:"scroll"},false).includes("paused"))
    assert.ok("error" in applyPreset([{...target,parts}],effect))
  }
})

test("Split text keeps graphemes intact and staggers units inside the clip", () => {
  assert.deepEqual(letters("ω\u0301👩🏽‍💻Α"),["ω\u0301","👩🏽‍💻","Α"])
  const config={...splitDefault,stagger:100,units:{1:{start:25,end:75}}}
  assert.deepEqual(unitTiming(config,1,3,1000),{start:30,end:70})
  assert.deepEqual(unitTiming({...config,reverse:true},0,3,1000),{start:20,end:100})
  assert.ok(unitTiming(config,99,100,1000).end<=100.0001)
  for(const p of splitPresets)assert.deepEqual(parseSplit(JSON.stringify(p.config)),p.config)
  assert.equal(parseSplit("broken"),null)
})

test("Split unit clips keep individual keyframes and follow the stagger ramp", () => {
  const config = {...splitDefault, stagger:100,units:{1:{shift:5,length:40,frames:[
    {...rest,opacity:0},{...rest,at:400,y:24,ease:"In" as const},{...rest,at:1000}
  ]}}}
  assert.deepEqual(unitTiming(config,1,3,2000),{start:10,end:50})
  assert.deepEqual(unitTiming({...config,stagger:200},1,3,2000),{start:15,end:55})
  assert.deepEqual(unitTiming(config,0,3,2000),{start:0,end:90})
  const saved=parseSplit(JSON.stringify(config))!
  assert.equal(unitFrames(saved,0).length,2)
  assert.equal(unitFrames(saved,1).length,3)
  assert.equal(sample(unitFrames(saved,1),700).y,18)
})

import { splitLane } from "../src/builder/splitKeys"
test("Split selections edit whole poses across units in parent time", () => {
  const parent={id:"heading",start:100,end:900,parts:readProperties("")}
  const config={...splitDefault,stagger:100,rotate:22,blur:7}
  const lanes=[0,1,2].map(i=>splitLane(parent,config,i,3,1000))
  const ids=new Set(lanes.slice(0,2).map(l=>keyId(l.id,"position",l.parts.position[0].at)))
  const keys=collectKeys(lanes,ids)
  for(const action of [
    {kind:"group",name:"letters"}, {kind:"duplicate",delta:40}, {kind:"paste",at:140},
    {kind:"stretch",factor:1.5,anchor:"start"}, {kind:"stagger",step:40,by:"track",fit:false}
  ] as const){
    const result=editKeys(lanes,keys,action)
    if("error" in result)throw Error(result.error)
    assert.equal(result.changes.size,2)
    const units=Object.fromEntries(lanes.slice(0,2).map((l,i)=>[i,JSON.parse(result.changes.get(l.id)!)]))
    const updated=lanes.map((_,i)=>splitLane(parent,{...config,units},i,3,1000))
    const selected=collectKeys(updated,result.selected)
    assert.equal(selected.length,2)
    assert.equal(selected[1].frame.blur,7)
    assert.equal(selected[1].frame.rotate,22)
    if(action.kind==="group")assert.equal(expandGroups(updated,new Set([...ids].slice(0,1))).size,2)
    else assert.ok(Math.abs(selected[1].time-220)<=0.321) // half a tick of the 640-tick unit
  }
})

test("Stored split presets sample source tracks by position and retain authored motion", () => {
  const frames = [
    { ...rest, at: 0, opacity: 0, group: "intro", curve: [0.2, 1.2, 0.3, 1] },
    { ...rest, at: 340, rotate: 35, ease: "Hold" },
    { ...rest, at: 1000 },
  ]
  for (const mode of ["Letters", "Words", "Lines"]) {
    const raw = JSON.stringify({
      ...splitDefault, mode, reverse: true, sourceCount: 3, stagger: 75,
      units: { 0: { frames, length: 42, shift: -2 }, 1: { mask: false }, 2: { rotate: 30 } },
    })
    const small = parseSplit(raw, 2)!
    const large = parseSplit(raw, 7)!
    assert.equal(small.units[1].rotate, 30)
    assert.equal(large.units[6].rotate, 30)
    assert.equal(large.units[3].mask, false)
    assert.deepEqual(unitFrames(large, 1), unitFrames(small, 0))
    assert.deepEqual(unitFrames(large, 1)[0].curve, frames[0].curve)
    assert.equal(unitFrames(large, 1)[1].ease, "Hold")
    assert.equal(large.stagger, 75)
    assert.equal(large.reverse, true)
    assert.deepEqual(unitTiming(large, 1, 7, 1500), {start: 23, end: 65})
    assert.equal(unitFrames(parseSplit(raw, 1)!, 0).length, 3)
    assert.equal(parseSplit(raw)!.sourceCount, 3)
  }
})

import { librarySchema, pack, unpack } from "../src/builder/motionLibrary"
test("Portable motion packs preserve both preset types and allocate independent IDs", () => {
  const items = librarySchema.parse([
    {name:"Intro", keys:effects[0].keys},
    {name:"Cascade", folder:"Editorial", category:"Type", art:"Demo", config:{...splitDefault, sourceCount:4, units:{0:{frames:unitFrames(splitDefault,0)}}}}
  ])
  const copy = unpack(pack(items))
  assert.notEqual(copy[0].customId,items[0].customId)
  assert.deepEqual(copy.map(({customId,...p})=>p),items.map(({customId,...p})=>p))
  assert.throws(()=>unpack(pack(items).replace('"version":1','"version":2')))
  assert.throws(()=>unpack(pack(items).replace('"position"','"invalid"')))
  assert.throws(()=>unpack('{"format":"meindesk.motion","version":1,"presets":[]}'))
})

import { publicPreset } from "../src/builder/motionLibrary"
test("Community posts strip private references while preserving keyframe links", () => {
  const sources = librarySchema.parse([
    { name:"Wave", folder:"Private", customId:"Private", keys:effects[0].keys.map(k=>({...k,id:"PrivateLayer",frame:{...k.frame,group:"PrivateGroup"}})) },
    { name:"Type", folder:"Private", art:"Private", config:{...splitDefault,sourceCount:3,units:{1:{frames:unitFrames(splitDefault,1).map(f=>({...f,group:"PrivateGroup"}))}}} }
  ])
  const posts=sources.map(p=>publicPreset(p,"public"))
  assert.ok(!JSON.stringify(posts).includes("Private"))
  assert.ok(JSON.stringify(sources).includes("Private"))
  assert.deepEqual(librarySchema.parse(posts),posts)
  const [motion,split]=posts
  assert.ok("keys" in motion && "config" in split)
  assert.equal(new Set(motion.keys.map(k=>k.id)).size,1)
  assert.equal(new Set(motion.keys.map(k=>k.frame.group)).size,1)
  assert.equal(split.config.units[1].frames![0].group,split.config.units[1].frames![1].group)
})

import {installedPages} from "../src/builder/installedPages"
import {catalog} from "../src/builder/marketplaceCatalog"
import {validateRelease as checkInstalled} from "../src/builder/model"
test("Marketplace templates add distinct draft pages without replacing the existing site",()=>{
  assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length)
  for(const entry of catalog.filter(p=>p.type==="Templates")){
    const docs=starter("Blank","Existing")
    const original=JSON.stringify(docs)
    const first=installedPages(entry.name,docs)
    assert.equal(JSON.stringify(docs),original)
    assert.ok(first.home && first.home.slug)
    Object.assign(docs,first.docs)
    checkInstalled(docs)
    const second=installedPages(entry.name,docs)
    assert.notEqual(first.home.slug,second.home.slug)
    checkInstalled({...docs,...second.docs})
  }
})

import {formFields,validateAnswers} from "../src/builder/formFields"
test("forms preserve legacy fields and validate custom answers in field order",()=>{
 const fields=formFields({extra:"Order number"})
 assert.equal(fields[3].id,"extra")
 const config={formFields:JSON.stringify([...fields,{id:"field_plan",label:"Plan",kind:"select",choices:"Basic\nPro",required:true}])}
 const input={name:"Alex",email:"alex@example.com",message:"Hello",field_plan:"Pro"}
 assert.deepEqual(validateAnswers(config,input),[{label:"Plan",value:"Pro"}])
 assert.throws(()=>validateAnswers(config,{...input,field_plan:"unknown"}))
 assert.throws(()=>validateAnswers(config,{...input,field_plan:""}))
 assert.throws(()=>validateAnswers({...config,minimum:"8"},input))
 assert.equal(formFields({formFields:"[]"}).length,3)
})

import { snapAxis } from "../src/builder/canvasSnap"
test("viewport snapping chooses the closest edge or center and respects bypass", () => {
  assert.deepEqual(snapAxis(3, 80, 400, false, true), { delta: -3, guide: 0 })
  assert.deepEqual(snapAxis(157, 80, 400, false, true), { delta: 3, guide: 200 })
  assert.deepEqual(snapAxis(323, 80, 400, false, true), { delta: -3, guide: 400 })
  assert.equal(snapAxis(3, 80, 400, false, false).guide, undefined)
  assert.equal(snapAxis(7, 80, 400, false, true).guide, undefined)
  assert.equal(snapAxis(3, 80, 400, true, true).guide, undefined)
  assert.equal(snapAxis(317, 80, 400, true, true).delta, 3)
})

test("canvas alignment compares layer targets with viewport targets in screen pixels", () => {
  assert.deepEqual(snapAxis(70, 42, 600, false, true, [90]), { delta: -1, guide: 90 })
  assert.deepEqual(snapAxis(70, 42, 600, true, true, [90, 116]), { delta: 4, guide: 116 })
  assert.equal(snapAxis(4, 42, 600, false, true, [5]).guide, 5)
  assert.equal(snapAxis(4, 42, 600, false, false, [5]).guide, undefined)
})

import {mergeCanvas} from "../src/builder/canvasMerge"
test("live canvas merges different edits and refuses conflicting writes",()=>{
  const base=starter("Studio","Site")
  const a=structuredClone(base),b=structuredClone(base)
  a.home.nodes[0].styles.desktop={...a.home.nodes[0].styles.desktop,left:"30px"}
  b.home.nodes[0].styles.desktop={...b.home.nodes[0].styles.desktop,top:"42px"}
  const result=mergeCanvas(base,a,b)
  assert.equal(result.home.nodes[0].styles.desktop?.left,"30px")
  assert.equal(result.home.nodes[0].styles.desktop?.top,"42px")
  b.home.nodes[0].styles.desktop.left="70px"
  assert.throws(()=>mergeCanvas(base,a,b),/Conflicting edits/)
  b.home.nodes.splice(0,1)
  assert.throws(()=>mergeCanvas(base,a,b),/Conflicting edits/)
})

import { createDocsPage, docsPage } from "../src/builder/docsTemplate"
import { command as studioCommand } from "../src/builder/repository"

test("documentation is an editable page with an independent draft and live version", () => {
  const docs = starter("Blank", "Demo")
  docs.existing = doc("page", "Docs", [], {}, "existing", "docs")
  const page = createDocsPage(docs)
  assert.equal(page.slug, "docs-2")
  assert.equal(docsPage(docs), undefined)
  docs[page.id] = page
  validateRelease(docs)
  const snapshot = structuredClone(docs)
  const code = walk(page.nodes).find(n => n.p.component === "DocumentationCode")!
  assert.ok(code.p.code.includes("API_ORIGIN"))
  code.p.code = "console.log('changed')"
  page.nodes[0].children[0].p.text = "Updated title"
  page.slug = "guides"
  const saved = studioCommand.parse({op:"save",generation:1,changes:[page],deleted:[]})
  assert.ok(saved.op === "save")
  const restored = docsPage({...docs,[page.id]:saved.changes[0]})!
  assert.equal(restored.nodes[0].children[0].p.text, "Updated title")
  assert.equal(walk(restored.nodes).find(n => n.id===code.id)?.p.code,code.p.code)
  assert.notEqual(docsPage(snapshot)?.nodes[0].children[0].p.text,"Updated title")
  const live = {[page.id]:"v1"}
  const draft = {[page.id]:"v2"}
  assert.equal(releaseMap(docs,draft,live,[page.id])[page.id],"v2")
  assert.equal(live[page.id],"v1")
})

import { components as uiComponents, makeUI } from "../src/builder/shadcnCatalog"
import Shadcn from "../src/builder/Shadcn"
import { createElement as element } from "react"
import { renderToString as renderUI } from "react-dom/server"

test("shadcn controls persist as independent component layers and render on the server", () => {
  assert.equal(new Set(uiComponents).size,50)
  assert.ok(!uiComponents.includes("sonner"))
  for(const key of uiComponents){
    const block=makeUI(key)
    const page=doc("page","Example",[block])
    const result=studioCommand.parse({op:"save",generation:1,changes:[page],deleted:[]})
    assert.ok(result.op==="save")
    const saved=result.changes[0].nodes[0]
    assert.equal(saved.p.component,"shadcn/"+key)
    assert.notEqual(saved.id,makeUI(key).id)
    assert.match(renderUI(element(Shadcn,{p:saved.p})),/<div[^>]*><[^/]/,key)
  }
  const button=makeUI("button")
  button.p.link="javascript:alert(1)"
  button.p.label="Checkout"
  const html=renderUI(element(Shadcn,{p:button.p}))
  assert.match(html,/Checkout/)
  assert.doesNotMatch(html,/javascript:/)
})

import { partsFor, fieldsFor, readOptions } from "../src/builder/shadcnOptions"
import { identifyParts, configureTree } from "../src/builder/shadcnRuntime"
import { isValidElement } from "react"

test("every shadcn composition exposes editable parts, events and valid persisted props", () => {
  for (const key of uiComponents) {
    const parts = partsFor(key)
    assert.ok(parts.some(part => Object.values(fieldsFor(part)).includes("event")), key)
    const b = makeUI(key)
    const part = parts.find(part => fieldsFor(part)["aria-label"] === "text")
    const target = part || parts[0]
    const event = Object.keys(fieldsFor(target)).find(k => fieldsFor(target)[k] === "event")
    b.p.uiConfig = JSON.stringify({[target]:{props:{"aria-label":"Accessible demo"},rules:event?[{event,action:"custom",target:"test"}]:[]}})
    const page = doc("page","Advanced",[b])
    const saved=studioCommand.parse({op:"save",generation:1,changes:[page],deleted:[]})
    assert.ok(saved.op==="save")
    assert.equal(saved.changes[0].nodes[0].p.uiConfig,b.p.uiConfig)
    assert.ok(renderUI(element(Shadcn,{p:b.p})).length>50,key)
  }
  assert.equal(fieldsFor("Dialog").onOpenChange,"event")
  assert.equal(fieldsFor("Slider").onValueCommit,"event")
  assert.equal(fieldsFor("InputOTP").onComplete,"event")
  assert.equal(fieldsFor("Calendar").onSelect,"event")
  assert.equal(fieldsFor("Switch").onCheckedChange,"event")
})

test("component bindings and named actions compose in order, without running in design", () => {
  const identities = identifyParts({Button:"button"})
  const called:string[]=[]
  const tree=element("button",{onClick:()=>called.push("original")},"Buy")
  const config=JSON.stringify({Button:{props:{disabled:"false",type:"button",dangerouslySetInnerHTML:"x",onClick:"code"},binding:"state",rules:[
    {event:"onClick",action:"custom",target:"first"},
    {event:"onClick",action:"custom",target:"second"}
  ]}})
  assert.deepEqual(readOptions(config,"button").Button.props,{disabled:"false",type:"button"})
  const render=(design:boolean)=>configureTree(tree,identities,"button",config,"layer",design,{
    first:detail=>called.push(detail.name+":"+detail.layerId+":"+detail.value),
    second:detail=>called.push(detail.name)
  },{state:()=>({title:"Bound title"})})
  const live=render(false)
  assert.ok(isValidElement<React.ComponentProps<"button">>(live))
  assert.equal(live.props.title,"Bound title")
  assert.equal(live.props.disabled,false)
  live.props.onClick?.({target:{value:"42"}} as unknown as React.MouseEvent<HTMLButtonElement>)
  assert.deepEqual(called,["first:layer:42","second","original"])
  const design=render(true)
  assert.ok(isValidElement<React.ComponentProps<"button">>(design))
  assert.equal(design.props.title,undefined)
  assert.equal(design.props.onClick,tree.props.onClick)
})

test("per-item overrides do not change sibling triggers and invalid options are ignored",()=>{
  const config=JSON.stringify({TabsTrigger:{props:{title:"Group"}},"TabsTrigger:1":{props:{disabled:"true"}}})
  const buttons=[element("button",{key:0},"One"),element("button",{key:1},"Two")]
  const result=configureTree(buttons,identifyParts({TabsTrigger:"button"}),"tabs",config,"tabs",false)
  assert.ok(Array.isArray(result))
  assert.equal(result[0].props.disabled,undefined)
  assert.equal(result[1].props.disabled,true)
  assert.equal(result[1].props.title,"Group")
  assert.deepEqual(readOptions("invalid","tabs"),{})
})

import { noticeTarget } from "../src/builder/notificationTarget"
import { readNotice } from "../src/builder/notifications"

test("Sonner attaches to existing controls without creating or replacing layers", () => {
  const block = makeUI("switch")
  block.p.uiConfig=JSON.stringify({Switch:{props:{required:"true"},rules:[{event:"onCheckedChange",action:"custom",target:"update"}]}})
  const first=noticeTarget(block)!
  assert.equal(first.event,"onCheckedChange")
  Object.assign(block.p,first.patch)
  const next=noticeTarget(block)!
  assert.equal(next.exists,true)
  const options=readOptions(block.p.uiConfig,"switch").Switch
  assert.equal(options.props.required,"true")
  assert.deepEqual(options.rules.map(rule=>rule.action),["custom","toast"])
  assert.equal(block.children.length,0)
  assert.equal(noticeTarget(node("Text")),undefined)
  const form=noticeTarget(node("Form",{success:"Thanks!"}))!
  assert.equal(readNotice(form.patch.successNotice)?.target,"Thanks!")
  assert.equal(readNotice("invalid"),undefined)
  assert.ok(renderUI(element(Shadcn,{p:makeUI("sonner").p})).includes("Show notification"))
})

import {connectOverlay,linkedOverlays,overlayEvent,sectionWithOverlays} from "../src/builder/overlayLinks"
import {copy as cloneLayers} from "../src/builder/model"

test("external overlays allow distinct gestures and remap when copied together",()=>{
  const target=makeUI("button")
  const sources=uiComponents.map(makeUI).filter(b=>overlayEvent(b))
  assert.equal(sources.length,9)
  for(const source of sources){
    connectOverlay(source,[target],target)
    assert.equal(source.p.triggerLayer,target.id)
    assert.deepEqual(sectionWithOverlays([target,source],target),[target,source])
    assert.equal(cloneLayers([source])[0].p.triggerLayer,"")
    const [button,overlay]=cloneLayers([target,source])
    assert.equal(overlay.p.triggerLayer,button.id)
  }
  const tree=[target,...sources]
  assert.equal(linkedOverlays(tree).get(target.id)?.length,3)
  const extra=makeUI("sheet")
  connectOverlay(extra,tree,target)
  assert.equal(extra.p.triggerLayer,"")
  connectOverlay(extra,tree,sources[0])
  assert.equal(extra.p.triggerLayer,"")
})

import { editingOverlay, canTrigger } from "../src/builder/overlayLinks"
import { place as placeOnCanvas } from "../src/builder/placement"

test("overlay canvas supports nested insertion, reordering and independent copies", () => {
  for (const overlay of uiComponents.map(makeUI).filter(b => overlayEvent(b))) {
    const trigger = makeUI("button")
    const page = doc("page", "Canvas")
    page.nodes = [trigger, overlay]
    connectOverlay(overlay, page.nodes, trigger)
    const group = node("Stack")
    const text = node("Text", {text:"Inside"})
    const image = node("Image")
    placeOnCanvas(page, {parentId:overlay.id,index:0,block:group})
    placeOnCanvas(page, {parentId:group.id,index:0,block:text})
    placeOnCanvas(page, {parentId:overlay.id,index:1,block:image})
    placeOnCanvas(page, {parentId:overlay.id,index:0,block:image})
    assert.deepEqual(overlay.children,[image,group])
    assert.equal(editingOverlay(page.nodes,text.id),overlay)
    assert.equal(editingOverlay(page.nodes,trigger.id),undefined)
    assert.equal(canTrigger(walk(page.nodes),overlay,text),false)
    const [,copy] = cloneLayers(page.nodes)
    assert.equal(copy.children[1].children[0].p.text,"Inside")
    assert.notEqual(copy.children[1].children[0].id,text.id)
  }
})

import {activePanel,enablePanels,hasPanels,newPanel} from "../src/builder/panelLayers"

test("shadcn panels preserve nested layers through conversion, rename, reorder and copy",()=>{
  for (const key of ["tabs","accordion","carousel","scroll-area","collapsible"]) {
    const owner=makeUI(key)
    assert.equal(hasPanels(owner),false)
    enablePanels(owner)
    const first=owner.children[0]
    assert.ok(first.children[0].p.text)
    const page=doc("page","Test",[owner])
    const panel=newPanel("Another")
    owner.children.push(panel)
    const nested=makeUI("button")
    placeOnCanvas(page,{parentId:panel.id,index:0,block:nested})
    assert.equal(activePanel(owner,nested.id),panel)
    panel.name=first.name
    owner.children.reverse()
    enablePanels(owner)
    assert.equal(activePanel(owner,owner.id,panel.id),panel)
    const [cloned]=cloneLayers(page.nodes)
    assert.equal(cloned.children[0].children[0].p.component,"shadcn/button")
    assert.notEqual(cloned.children[0].id,panel.id)
    assert.equal(hasPanels(cloned),true)
    assert.equal(activePanel(cloned,"",panel.id),cloned.children[0])
  }
})

test("legacy item descriptions convert once and ordinary controls stay leaves",()=>{
  const tabs=makeUI("tabs")
  tabs.p.items="First | One\nSecond | Two"
  enablePanels(tabs)
  assert.deepEqual(tabs.children.map(b=>[b.name,b.children[0].p.text]),[["First","One"],["Second","Two"]])
  const button=makeUI("button")
  enablePanels(button)
  assert.equal(hasPanels(button),false)
})

import {cardGroups,cardSlots} from "../src/builder/panelLayers"

test("Card sections retain their roles after renaming, reordering and copying",()=>{
  const card=makeUI("card")
  card.bind.label="title"
  enablePanels(card)
  enablePanels(card)
  const [header,content,footer]=card.children
  assert.equal(header.children[0].bind.text,"title")
  assert.equal(header.children[1].p.text,card.p.description)
  const page=doc("page","Card",[card])
  const button=makeUI("button")
  placeOnCanvas(page,{parentId:content.id,index:0,block:button})
  placeOnCanvas(page,{parentId:footer.id,index:0,block:button})
  assert.equal(content.children.length,0)
  footer.name="Actions"
  card.children.reverse()
  const [duplicate]=cloneLayers(page.nodes)
  const groups=cardGroups(duplicate)
  assert.deepEqual(groups.map(g=>g.slot),[...cardSlots])
  assert.equal(groups[2].layers[0].children[0].p.component,"shadcn/button")
  assert.notEqual(groups[2].layers[0].children[0].id,button.id)
  const html=renderUI(element(Shadcn,{p:card.p,panels:groups.map(({slot})=>({id:slot,name:slot,content:slot}))}))
  for(const slot of cardSlots) assert.ok(html.includes('data-slot="card-'+slot.toLowerCase()+'"'))
})

import { boxParts, pixels, alignedStyle } from "../src/builder/inspectorLayout"
import { selectionRoots, removeLayers, duplicateLayers } from "../src/builder/layerSelection"
import { node as auditLayer } from "../src/builder/model"

test("spacing expands short values without splitting calculations", () => {
  assert.deepEqual(boxParts("2.2% 4%"), ["2.2%", "4%", "2.2%", "4%"])
  assert.deepEqual(boxParts("calc(10% - 2px) auto -4px"), ["calc(10% - 2px)", "auto", "-4px", "auto"])
  assert.equal(boxParts("5px / 10px"), undefined)
  assert.equal(pixels("-2.5"), "-2.5px")
  assert.equal(pixels("4%"), "4%")
})
test("alignment respects grids, reverse rows and the other positioned axis", () => {
  assert.deepEqual(alignedStyle({}, "grid", 1), {justifyItems: "center"})
  assert.equal(alignedStyle({flexDirection:"row-reverse"}, "flex", 0).justifyContent, "flex-end")
  for (const position of ["fixed", "absolute"]) {
    const x = alignedStyle({position}, "block", 1)
    assert.equal(alignedStyle({position, ...x}, "block", 4).translate, "-50% -50%")
  }
})
test("bulk operations skip selected descendants and keep copied triggers linked", () => {
  const child = auditLayer("Text")
  const group = auditLayer("Grid", {}, {}, [child])
  const button = auditLayer("Button", {triggerLayer:child.id})
  const nodes = [group, button, auditLayer("Text", {abOriginal:child.id})]
  const ids = new Set([child.id, button.id, group.id])
  assert.deepEqual(selectionRoots(nodes, ids), [group, button])
  const clones = duplicateLayers(nodes, ids)
  assert.equal(clones.length, 2)
  assert.equal(clones[1].p.triggerLayer, clones[0].children[0].id)
  assert.notEqual(clones[1].p.triggerLayer, child.id)
  removeLayers(nodes, ids)
  assert.deepEqual(nodes, clones)
})

import { matchingLayers } from "../src/builder/layerSelection"
test("layer search keeps ancestors, searches text and types and ignores surrounding spaces", () => {
  const title = auditLayer("Heading", { text: "Studio news" }, {}, [], "Intro")
  const group = auditLayer("Grid", {}, {}, [title, auditLayer("Text")])
  for (const query of [" news ", "HEADING", "Intro"])
    assert.deepEqual(matchingLayers([group], query), new Set([title.id, group.id]))
  assert.equal(matchingLayers([group], "  "), undefined)
  assert.equal(matchingLayers([group], "missing")?.size, 0)
})

import { pointerPlacement } from "../src/builder/pointerPlacement"
test("Delete during drag is suppressed and Escape cancels without committing", () => {
  const events = new EventTarget()
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window")
  Object.defineProperty(globalThis, "window", {value: events, configurable:true})
  try {
    let cancelled = 0, committed = 0, shortcuts = 0
    const block = auditLayer("Text")
    pointerPlacement({pointerId:1,clientX:0,clientY:0} as PointerEvent, () => ({
      preview() {},
      cancel() { cancelled++ },
      take() { return {block, index:0, parentId:""} },
    }), () => { committed++ })
    events.dispatchEvent(Object.assign(new Event("pointermove"), {pointerId:1,clientX:12,clientY:0}))
    const del = Object.assign(new Event("keydown"), {key:"Delete"})
    del.stopPropagation = () => { shortcuts++ }
    events.dispatchEvent(del)
    events.dispatchEvent(Object.assign(new Event("keydown"), {key:"Escape"}))
    events.dispatchEvent(Object.assign(new Event("pointerup"), {pointerId:1}))
    assert.equal(shortcuts, 1)
    assert.equal(cancelled, 1)
    assert.equal(committed, 0)
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous)
    else Reflect.deleteProperty(globalThis, "window")
  }
})
