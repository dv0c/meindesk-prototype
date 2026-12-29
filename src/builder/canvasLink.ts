import { pathOf, safeURL, type Library } from "./model"

export function canvasLink(target: Element) {
  const link = target.closest<HTMLElement>("a[href],[data-canvas-link]")
  if (!link?.closest(".fr-current .ms-sheet .md-site")) return
  const href = link.getAttribute("href") || link.dataset.canvasLink
  if (!href) return
  const layer = link.closest<HTMLElement>("[data-layer]")
  return { href, id: layer?.dataset.canvasSource || layer?.dataset.layer || "" }
}

export function canvasDestination(href: string, docs: Library) {
  if (!safeURL(href)) return
  if (/^(https?:|mailto:|tel:)/i.test(href)) return { external: href }
  const [path, hash] = href.split("#")
  const page = path && Object.values(docs).find(d => pathOf(d, docs) === (path.split("?")[0].replace(/\/$/, "") || "/"))
  if (path && !page) return
  return { page: page ? page.id : undefined, hash }
}
