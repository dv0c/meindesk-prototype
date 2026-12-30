export const guidePresets = {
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
