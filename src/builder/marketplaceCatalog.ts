import { starters } from "./starters"
import { recommended } from "./fullSites"
import { uiSections } from "./uiSections"
import { effects } from "./motionCatalog"
import { splitPresets } from "./splitCatalog"

export const catalog = [
  ...starters
    .filter((name) => name !== "Blank")
    .map((name) => {
      const site = recommended.find((s) => s.name === name)
      return {
        id: "template:" + name,
        name,
        type: "Templates" as const,
        category: site ? site.category + " · " + site.count + " pages" : "Classic starter",
      }
    }),
  ...effects.map((effect) => ({
    id: "motion:" + effect.name,
    name: effect.name,
    type: "Animations" as const,
    category: effect.category,
    effect,
  })),
  ...splitPresets.map((split) => ({
    id: "split:" + split.name,
    name: split.name,
    type: "Animations" as const,
    category: "Split text · " + split.config.mode,
    split,
  })),
  ...uiSections.map((section) => ({
    id: section.key,
    name: section.label,
    type: "Sections" as const,
    category: section.group,
    section,
  })),
]
export type MarketItem = (typeof catalog)[number] & {
  template?: import("./marketTemplate").MarketTemplate
}
