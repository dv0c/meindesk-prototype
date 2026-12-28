import { test } from "node:test"
import assert from "node:assert/strict"
import { semanticTag, siteWidths } from "../src/builder/responsiveSite"
import { doc, layout, node, validateRelease } from "../src/builder/model"

test("site widths keep the previous defaults and validate custom boundaries", () => {
  assert.deepEqual(siteWidths({}), [1200, 810])
  assert.deepEqual(siteWidths({ tabletBelow: "1024", phoneBelow: "640" }), [1024, 640])
  assert.deepEqual(siteWidths({ tabletBelow: "0", phoneBelow: "500px" }), [1200, 810])
  const [tablet, phone] = siteWidths({ tabletBelow: "720", phoneBelow: "900" })
  assert.ok(phone < tablet)
})

test("semantic layers cannot supply script tags or custom elements", () => {
  assert.equal(semanticTag("script"), "div")
  assert.equal(semanticTag("my-component"), "div")
  assert.equal(semanticTag("article"), "article")
})

test("legacy paths are opt-in and cannot escape the current site", () => {
  const page = doc("page", "Category", [], {}, "category", "articles/Team_A")
  const docs = {
    site: doc("site", "Example", [], {}, "site"),
    home: doc("page", "Home", [], {}, "home", ""),
    category: page,
  }
  assert.throws(() => validateRelease(docs))
  page.data.preservePath = "yes"
  validateRelease(docs)
  for (const slug of ["../out", "/private", "articles//page", "a?b", "a#b", "<a>"]) {
    page.slug = slug
    assert.throws(() => validateRelease(docs))
  }
})

test("a shared article template keeps text independent", () => {
  const template = doc("template", "Article", [node("Body")], {}, "template")
  const stories = ["First", "Second"].map((t) =>
    doc("article", t, [node("Text", { text: t, tag: "p" })], { template: "template" }),
  )
  template.nodes.unshift(node("Heading", { text: "Common" }))
  assert.deepEqual(
    stories.map((s) => layout(s, { template }).map((n) => n.p.text)),
    [
      ["Common", "First"],
      ["Common", "Second"],
    ],
  )
})

import { matchArticleNavigation, matchShareLayout } from "../scripts/sophia-share"

test("the article navigation and text-only share button survive a second import", () => {
  const artwork = "/sophia/facebook.webp"
  const row = node("Stack", {}, {}, [
    node("Image", { src: artwork }),
    node("Text", { text: "Κοινοποίηση" }),
  ])
  const link = node("Button", { href: "/articles/ar8ra" })
  const docs = {
    header: doc("widget", "Header", [link]),
    articleTemplate: doc("template", "Article", [node("Stack", { control: "facebook" }, {}, [row])]),
  }
  for (let i = 0; i < 2; i++) {
    matchArticleNavigation(docs)
    matchShareLayout(docs, artwork)
  }
  assert.equal(row.children.length, 1)
  assert.equal(row.children[0].p.text, "Κοινοποίηση")
  assert.equal(link.p.activePaths, "/articles /articles/Paidia-kai-Efhboi")
})
