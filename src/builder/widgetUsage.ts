import { walk, type Library } from "./model"

// Reverse edges include nested widgets and the pages using a shared template.
// Ordinary hyperlinks never make a document a consumer of a widget.
export function widgetUsage(docs: Library, id: string) {
  const parents = new Map<string, Set<string>>()
  for (const doc of Object.values(docs)) {
    const link = (source?: string) => {
      if (!source) return
      if (!parents.has(source)) parents.set(source, new Set())
      parents.get(source)!.add(doc.id)
    }
    link(doc.data.template)
    for (const block of walk(doc.nodes)) {
      if (block.type === "Widget") link(block.p.widget)
    }
    for (const patch of Object.values(doc.overrides)) link(patch.p?.widget)
  }
  const seen = new Set([id])
  for (const key of seen) {
    for (const parent of parents.get(key) || []) seen.add(parent)
  }
  seen.delete(id)
  return [...seen].map(key => docs[key])
}
