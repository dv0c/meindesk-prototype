import { walk, type Doc } from "../src/builder/model"
import { guideKind, presetsFor } from "../src/builder/guidePresets"

export function styleDocs(page: Doc) {
  if (page.data.guideLayout !== "blocks") throw Error("Expected native docs")
  const before = JSON.stringify(page)
  const skins: Record<string, string> = {
    Header: "Midnight",
    GuideSearch: "Explorer",
    GuideNavigation: "Tree",
    GuideContents: "Timeline",
    GuideSchema: "Download",
    GuideProject: "Card",
    GuidePlayground: "Split",
    Table: "Striped",
  }
  for (const b of walk(page.nodes)) {
    const { p, styles } = b
    styles.desktop ??= {}
    const kind = guideKind(b, true)
    const skin =
      kind === "DocumentationCode"
        ? /response|json/i.test(p.label) || /^\s*[{[]/.test(p.code)
          ? "Paper"
          : "Editor"
        : skins[kind]
    if (skin && presetsFor(kind).includes(skin)) p.guidePreset = skin
    if (p.guideRole === "layout")
      Object.assign(styles.desktop, {
        gridTemplateColumns: "205px minmax(0, 1fr) 196px",
        gap: "3.4cqw",
        padding: "36px 32px 90px",
      })
    if (b.name === "Logo") styles.desktop.background = "#6952df"
    if (kind === "GuideSearch") p.placeholder = "Search docs and endpoints…"
    if (kind === "GuideContents") Object.assign(p, { label: "Quick links", limit: "4" })
    if (b.name === "Version") {
      p.text = "DEVELOPER GUIDE   /   V2"
      Object.assign(styles.desktop, { letterSpacing: "0.1em", fontSize: "11", padding: "0 0 10px" })
    }
    if (p.anchor === "start") {
      styles.desktop.padding = "0 0 32px"
      styles.desktop.borderTop = "none"
      const intro = b.children.find((n) => n.p.text?.startsWith("Build with the pages"))
      if (intro) {
        intro.p.guidePreset = "Lead"
        intro.p.text =
          "Read pages, articles, products and collections from a published site. Try this request on the docs site, then use your project ID from Developer Hub."
      }
      const sample = b.children.find((n) => n.p.code2)
      if (sample) sample.p.label = "cURL"
    }
  }
  return before !== JSON.stringify(page)
}
