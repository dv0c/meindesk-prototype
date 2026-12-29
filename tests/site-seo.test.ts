import test from "node:test"
import assert from "node:assert/strict"
import { appearance, indexablePaths, pageSeo, robotsText, sitemapXml } from "../src/builder/siteSeo"
import { doc } from "../src/builder/model"

const origin = "https://brand.example"
const site = {
  title: "Brand",
  description: "Default",
  settings: {
    appearance: {
      titleFormat: "{site} | {page}",
      favicon: "/api/studio/one/images/icon",
      social: "/share.png",
      apple: "/apple.png",
      verification: "abc-123",
    },
  },
}
const docs = {
  home: doc("page", "Start", [], {}, "home", ""),
  shop: doc(
    "page",
    "Shop",
    [],
    { seo: "Δώρα", description: "Shop here", socialTitle: "Gifts", nofollow: "yes" },
    "shop",
    "shop",
  ),
  duplicate: doc("page", "Sale", [], { canonical: "/shop" }, "dup", "sale"),
  article: doc("article", "Guide", [], { cover: "/guide.png" }, "guide", "guide"),
  product: doc("product", "Shoe", [], {}, "shoe", "shoe"),
  cat: doc("collection", "Locations", [], {}, "cat", "places"),
  item: doc("item", "Athens", [], { collection: "cat" }, "athens", "athens"),
  private: doc("page", "Private", [], { noindex: "yes" }, "private", "private"),
  hidden: doc("page", "Hidden", [], { sitemap: "no" }, "hidden", "hidden"),
  widget: doc("widget", "Widget"),
}
test("canonical URLs, title overrides, social cards and icons use each tenant's settings", () => {
  const home = pageSeo(site, docs.home, docs, origin)
  assert.equal(home.title.absolute, "Brand | Start")
  assert.equal(home.verification.google, "abc-123")
  assert.equal(home.icons.icon, site.settings.appearance.favicon)
  assert.equal(home.icons.apple, "/apple.png")
  assert.equal(home.openGraph.images[0], origin + "/share.png")
  assert.equal(home.alternates.canonical, origin + "/")
  const shop = pageSeo(site, docs.shop, docs, origin)
  assert.equal(shop.title.absolute, "Δώρα")
  assert.equal(shop.twitter.title, "Gifts")
  assert.equal(shop.robots.follow, false)
  assert.equal(pageSeo(site, docs.private, docs, origin).robots.index, false)
  assert.equal(pageSeo(site, docs.duplicate, docs, origin).alternates.canonical, origin + "/shop")
  assert.equal(pageSeo(site, docs.article, docs, origin).openGraph.images[0], origin + "/guide.png")
  assert.equal(pageSeo({ ...site, settings: null }, docs.home, docs, origin).icons.icon, "/favicon.ico")
})
test("sitemap uses public canonical paths and robots permits icon crawling", () => {
  assert.deepEqual(indexablePaths(docs), [
    "/",
    "/article/guide",
    "/c/places",
    "/c/places/athens",
    "/product/shoe",
    "/shop",
  ])
  const xml = sitemapXml(origin, docs, true)
  assert.match(xml, /<loc>https:\/\/brand.example\/shop<\/loc>/)
  assert.doesNotMatch(xml, /private|hidden|sale|widget|meindesk/)
  assert.match(robotsText(origin, true), /Sitemap: https:\/\/brand.example\/sitemap.xml/)
  assert.match(robotsText(origin, true), /Allow: \/api\/studio\/\*\/images\//)
  assert.equal(
    pageSeo({ ...site, settings: { appearance: { indexable: false } } }, docs.home, docs, origin).robots
      .index,
    false,
  )
  assert.doesNotMatch(robotsText(origin, false), /Sitemap:|Disallow: \/\n/)
  assert.doesNotMatch(sitemapXml(origin, docs, false), /<loc>/)
  assert.doesNotMatch(sitemapXml(origin, null, true), /<loc>/)
})
test("reject unsafe legacy metadata and use current favicon over legacy", () => {
  assert.equal(appearance({ favicon: "//external.example" }).favicon, "")
  assert.equal(appearance({ favicon: "javascript:alert(1)" }).favicon, "")
  assert.equal(
    appearance({ favicon: "/legacy.png", appearance: { favicon: "/new.png" } }).favicon,
    "/new.png",
  )
})

import { searchReport } from "../src/builder/siteSeo"
test("report uses the actual published sitemap policy", () => {
  const report = searchReport(site, docs, origin)
  assert.equal(report.included, 6)
  assert.ok(report.rows.some((row) => row.path === "/private" && row.notes.includes("Noindex")))
  assert.ok(report.rows.some((row) => row.path === "/sale" && row.notes.includes("Canonical → /shop")))
})

import { allowIndex, structuredData } from "../src/builder/siteSeo"
import { node } from "../src/builder/model"
test("cart opt-out is overridable and product offers use cents", () => {
  const cart = doc("page", "Cart", [node("Cart")], {}, "cart", "cart")
  assert.equal(allowIndex(cart), false)
  assert.ok(!indexablePaths({ ...docs, cart }).includes("/cart"))
  cart.data.noindex = "no"
  assert.equal(allowIndex(cart), true)
  const product = { ...docs.product, data: { price: "12345" } }
  const schema = structuredData(product, docs, pageSeo(site, product, docs, origin))
  assert.equal(schema.mainEntity?.offers.price, "123.45")
  assert.equal(schema.mainEntity?.offers.priceCurrency, "EUR")
})
