import { walk, type Block, type Doc, type Library } from "./model"
import { isDeepStrictEqual } from "node:util"
// Protect an existing custom layout even when edits arrive outside the writer UI.
export function checkWriter(before: Library, changes: Doc[], deleted: string[]) {
  const locked = (b: Block) =>
    !!b.p.locked ||
    (!(b.type === "HTML" && b.p.gutenberg) &&
      ![
        "Heading",
        "Text",
        "List",
        "Image",
        "Button",
        "Video",
        "Table",
        "Audio",
        "Gallery",
        "Shortcode",
        "Quote",
        "Divider",
        "Archives",
      ].includes(b.type))
  const fail = () => {
    throw Error("This layout is protected. Ask the site owner to edit it in Design.")
  }
  for (const id of deleted) if (before[id]?.nodes.some(locked)) fail()
  for (const d of changes) {
    const old = before[d.id]
    if (d.kind === "site" && old?.data.componentPreview !== d.data.componentPreview) fail()
    if (!old) continue
    const ids = new Set(old.nodes.filter(locked).map((b) => b.id))
    const prior = old.nodes.filter((b) => ids.has(b.id))
    const next = d.nodes.filter((b) => ids.has(b.id))
    if (!prior.length) continue
    if (
      old.kind !== d.kind ||
      !isDeepStrictEqual(old.overrides, d.overrides) ||
      old.data.template !== d.data.template
    )
      fail()
    function structure(items: Block[]) {
      const result = structuredClone(items)
      for (const n of walk(result)) {
        const editable =
          n.type === "Widget"
            ? walk(before[n.p.widget]?.nodes || [])
                .filter((layer) => layer.p.expose)
                .map((layer) => layer.id)
            : ["text", "src", "alt", "href"]
        for (const k of editable) if (!n.bind[k]) delete n.p[k]
      }
      return result
    }
    if (!isDeepStrictEqual(structure(prior), structure(next))) fail()
  }
}
