import { node, walk, type Block } from "./model"

const kinds: Record<string, string> = {
  card: "Card section",
  tabs: "Tab",
  accordion: "Item",
  carousel: "Slide",
  "scroll-area": "Row",
  collapsible: "Content",
}

export function panelKind(block?: Block) {
  if (!block) return
  if (block.type === "Tabs") return "Tab"
  if (block.type === "Accordion") return "Item"
  if (block.type === "Slider" && block.p.presentation !== "coverflow") return "Slide"
  if (block.type !== "Component" || !block.p.component?.startsWith("shadcn/")) return
  const key = block.p.component.slice(7)
  if (Object.hasOwn(kinds, key)) return kinds[key]
}

export function hasPanels(block?: Block) {
  return (
    !!block && !!panelKind(block) && (block.type !== "Component" || block.p.panelMode === "layers")
  )
}

export function newPanel(name: string, text = "") {
  return node("Stack", {}, {}, text ? [node("Text", { text })] : [], name)
}

export const cardSlots = ["Header", "Content", "Footer"] as const
export type CardSlot = (typeof cardSlots)[number]

export function cardSection(slot: CardSlot) {
  return node("Stack", { cardSlot: slot }, { width: "100%" }, [], slot)
}

// Slot identity is independent of the editable layer name and tree order.
export function cardGroups(block: Block) {
  return cardSlots.map((slot) => ({
    slot,
    layers: block.children.filter(
      (b) => (cardSlots.find((s) => s === b.p.cardSlot) || "Content") === slot,
    ),
  }))
}

function convertCard(block: Block) {
  const header = cardSection("Header")
  for (const key of ["label", "description"]) {
    if (!block.p[key] && !block.bind[key]) continue
    const title = key === "label"
    const text = node(
      "Text",
      { text: block.p[key] || "" },
      title ? { fontWeight: "600", fontSize: "18px" } : { fontSize: "14px", color: "#666671" },
      [],
      title ? "Title" : "Description",
    )
    if (block.bind[key]) text.bind.text = block.bind[key]
    if (block.p.record) text.p.record = block.p.record
    header.children.push(text)
  }
  const content = cardSection("Content")
  content.children = block.children
  block.children = [header, content, cardSection("Footer")]
  block.p.panelMode = "layers"
}

// Convert once on insertion or explicit upgrade. Never create IDs during rendering.
export function enablePanels(block: Block) {
  const kind = panelKind(block)
  if (!kind || block.type !== "Component" || hasPanels(block)) return
  if (block.p.component === "shadcn/card") return convertCard(block)
  const { items, description, component, label } = block.p
  const entries = (items || "")
    .split("\n")
    .map((row) => row.trim())
    .filter(Boolean)
  if (!block.children.length) {
    for (const entry of entries) {
      const [name, ...parts] = entry.split("|").map((s) => s.trim())
      const text =
        kind === "Tab"
          ? parts.join("|") || name + " · " + (description || "")
          : kind === "Item"
            ? parts.join("|") || description
            : name
      block.children.push(newPanel(name, text))
    }
    if (component === "shadcn/collapsible")
      block.children.push(newPanel(label || kind, description))
    if (!block.children.length) block.children.push(newPanel(kind + " 1"))
  }
  block.p.panelMode = "layers"
}

export function activePanel(block: Block, selected?: string, previous?: string) {
  return (
    (selected && block.children.find((item) => walk([item]).some((b) => b.id === selected))) ||
    block.children.find((item) => item.id === previous) ||
    block.children[0]
  )
}
