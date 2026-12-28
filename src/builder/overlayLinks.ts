import { walk, type Block } from "./model"

export const overlayEvents: Record<string, string> = {
  dialog: "Click",
  "alert-dialog": "Click",
  drawer: "Click",
  sheet: "Click",
  popover: "Click",
  "dropdown-menu": "Click",
  "context-menu": "Right click",
  tooltip: "Hover or focus",
  "hover-card": "Hover or focus",
}
export function overlayEvent(b?: Block) {
  if (b?.type !== "Component" || !b.p.component?.startsWith("shadcn/")) return
  const key = b.p.component.slice(7)
  return Object.hasOwn(overlayEvents, key) ? overlayEvents[key] : undefined
}
export function canTrigger(nodes: Block[], overlay: Block, target: Block) {
  const event = overlayEvent(overlay)
  return (
    !!event &&
    !walk([overlay]).some(b => b.id === target.id) &&
    !overlayEvent(target) &&
    !nodes.some(
      (other) =>
        other.id !== overlay.id &&
        other.p.triggerLayer === target.id &&
        overlayEvent(other) === event,
    )
  )
}
export function connectOverlay(block: Block, tree: Block[], target?: Block) {
  if (!overlayEvent(block)) return
  block.p.triggerLayer = target && canTrigger(walk(tree), block, target) ? target.id : ""
}
export function linkedOverlays(nodes: Block[]) {
  const links = new Map<string, Block[]>()
  for (const b of walk(nodes)) {
    if (!overlayEvent(b) || !b.p.triggerLayer) continue
    const list = links.get(b.p.triggerLayer) || []
    if (!list.some((o) => overlayEvent(o) === overlayEvent(b))) list.push(b)
    links.set(b.p.triggerLayer, list)
  }
  return links
}
export function sectionWithOverlays(nodes: Block[], section: Block) {
  const ids = new Set(walk([section]).map((b) => b.id))
  return [
    section,
    ...walk(nodes).filter((b) => overlayEvent(b) && !ids.has(b.id) && ids.has(b.p.triggerLayer)),
  ]
}

// Resolve the innermost editing surface, including when a child is selected.
export function editingOverlay(nodes: Block[], selected: string): Block | undefined {
  function locate(list: Block[], owner?: Block): Block | undefined {
    for (const layer of list) {
      const current = overlayEvent(layer) ? layer : owner
      if (layer.id === selected) return current
      const nested = locate(layer.children, current)
      if (nested) return nested
    }
  }
  return selected ? locate(nodes) : undefined
}
