import { layerPairs, pathOf, walk, type Library } from "./model"
import { trackingGoal } from "@/lib/analytics/tracking"

export function trackingCatalog(docs: Library) {
  const goals = new Set<string>()
  const all = Object.values(docs)
  const nodes = all.flatMap((d) => walk(d.nodes))
  const types = new Map(nodes.map((n) => [n.id, n.type]))
  for (const node of nodes) goals.add(trackingGoal(node.type, node.p.trackingId))
  for (const item of [...all, ...nodes]) {
    for (const [id, patch] of Object.entries(item.overrides || {})) {
      goals.add(trackingGoal(types.get(id) || "", patch.p?.trackingId))
    }
  }
  goals.delete("")
  return [...goals].sort()
}

export function layerCatalog(docs: Library) {
  return Object.values(docs).flatMap((d) =>
    layerPairs(d).map(({ a, b }) => ({
      path: pathOf(d, docs),
      name: a.name || a.type,
      token: "layer:" + b.id,
      goal: trackingGoal(a.type, a.p.trackingId) || (a.type === "Button" ? "click" : "form_submit"),
    })),
  )
}
