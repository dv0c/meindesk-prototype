import { walk, type Library } from "../src/builder/model"

// The original reserves a 16px icon plus an 8px gap before the label.
// Keep the recovered artwork in Media for editors, with the live text-only button.
export function matchShareLayout(docs: Library, icon: string) {
  const button = walk(docs.articleTemplate.nodes).find((n) => n.p.control === "facebook")
  const row = button?.children[0]
  if (!row || row.children.length !== 2 || row.children[0].p.src !== icon) return
  row.children.shift()
  row.styles.desktop = { ...row.styles.desktop, padding: "0 16px 0 40px" }
}

export function matchArticleNavigation(docs: Library) {
  const links = walk(docs.header.nodes)
  for (const n of links) {
    if (n.p.href === "/articles/ar8ra") n.p.activePaths = "/articles /articles/Paidia-kai-Efhboi"
  }
}
