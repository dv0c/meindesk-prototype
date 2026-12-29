import test from "node:test"
import assert from "node:assert/strict"
import { copy, doc, layout, node } from "../src/builder/model"
import { layerCatalog } from "../src/builder/trackingCatalog"

for (const type of ["Section", "Button", "Widget"] as const) {
  test(type + " swaps only the selected subtree and preserves tracking", () => {
    const a = node(
      type,
      { trackingId: "hero" },
      {},
      type === "Section" ? [node("Button", { trackingId: "child" })] : [],
    )
    const [b] = copy([a])
    b.p.abOriginal = a.id
    b.p.text = "New"
    const page = doc("page", "Home", [node("Stack", {}, {}, [a]), b], {}, "home", "")
    const docs = { home: page }
    assert.equal(layerCatalog(docs)[0].token, "layer:" + b.id)
    assert.deepEqual(layout(page, docs), [page.nodes[0]])
    const alternate = layout({ ...page, activeB: b.id }, docs)
    assert.equal(alternate.length, 1)
    assert.deepEqual(alternate[0].children, [b])
    assert.equal(a.p.text, undefined)
    assert.equal(b.p.trackingId, "hero")
    assert.deepEqual(layout({ ...page, activeB: "missing" }, docs), [page.nodes[0]])
  })
}

test("multiple replacements keep their original positions", () => {
  const a = node("Button"),
    c = node("Section")
  const [b, d] = copy([a, c])
  b.p.abOriginal = a.id
  d.p.abOriginal = c.id
  const page = doc("page", "Home", [a, c, d, b])
  assert.deepEqual(layout({ ...page, activeB: [d.id, b.id] }, {}), [b, d])
  assert.deepEqual(layout({ ...page, activeB: [d.id] }, {}), [a, d])
})
