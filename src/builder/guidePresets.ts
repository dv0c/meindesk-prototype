import type { Block } from "./model"
export const guidePresets = {
  Header: ["Classic", "Midnight", "Floating", "Aurora", "Compact"],
  DocumentationCode: ["Graphite", "Paper", "Terminal", "Ocean", "Editor"],
  GuidePlayground: ["Console", "Split", "Night", "Compact"],
  GuideSchema: ["Link", "Download", "Outline", "Badge"],
  GuideProject: ["Plain", "Card", "Terminal", "Dashed"],
  Section: ["Standard", "Card", "Rail", "Tinted"],
  Quote: ["Note", "Tip", "Warning", "Danger", "Pull quote"],
  Table: ["Grid", "Striped", "Minimal", "Contrast"],
  Heading: ["Default", "Editorial", "Accent", "Underline"],
  Text: ["Default", "Lead", "Muted", "Snippet"],
  Stack: ["Default", "Panel", "Outline", "Inset"],
  Grid: ["Default", "Canvas", "Warm", "Spacious"],
  GuideSearch: ["Explorer", "Command", "Spotlight", "Terminal"],
  GuideNavigation: ["Grouped", "Accordion", "Tree", "Cards", "Compact", "Midnight", "Numbered"],
  GuideContents: ["Timeline", "Minimal", "Numbered", "Cards"],
} as const

export function presetsFor(name: string): readonly string[] {
  return Object.hasOwn(guidePresets, name) ? guidePresets[name as keyof typeof guidePresets] : []
}
export function guidePreset(name: string, value: string) {
  const presets = presetsFor(name)
  return presets.includes(value) ? value : presets[0]
}

export function guideKind(block: Block, docs: boolean) {
  if (block.type === "Component") return block.p.component
  if (!docs) return ""
  if (block.p.guideRole === "header") return "Header"
  return block.type
}
