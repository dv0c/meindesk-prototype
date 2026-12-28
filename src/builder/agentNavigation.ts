import { mobileNavigation, sharedLayers } from "./siteLayers"
import { pathOf, walk, type Library } from "./model"

export function wantsMobileNav(prompt: string) {
  return /\b(?:add|create|build|make|fix|install)\b/i.test(prompt) &&
    /\b(?:mobile|phone)\b/i.test(prompt) && /\b(?:nav|navigation|navbar)\b/i.test(prompt) &&
    /\bbottom\b/i.test(prompt) && /\b(?:all|every)\s+pages?\b/i.test(prompt) &&
    !/\b(?:except|without|avoid|never|not|don't|remove|delete)\b/i.test(prompt)
}

export type NavCheck = { id: string; pages: string[]; paths: string[] }

export function existingNavTargets(docs: Library) {
  const links = new Set<string>()
  for (const owner of Object.values(docs)) {
    if (owner.kind !== "page") continue
    for (const b of owner.nodes) {
      const widget = docs[b.p.widget]
      const nodes = b.p.navigationLabel === "Mobile navigation" ? b.children :
        b.type === "Widget" && /^mobile (bottom )?nav(igation)?$/i.test(widget?.title || "") ? widget.nodes : []
      for (const item of walk(nodes)) {
        const id = item.p.link || (item.p.href && Object.values(docs).find(d =>
          d.kind === "page" && pathOf(d, docs) === item.p.href)?.id)
        if (id && docs[id]?.kind === "page") links.add(id)
      }
    }
  }
  return [...links].slice(0, 5)
}

export function installMobileNav(docs: Library, targets: string[]) {
  const pages = Object.values(docs).filter(d => d.kind === "page")
  const home = docs.home
  if (home?.kind !== "page" || targets.some(id => docs[id]?.kind !== "page") ||
      new Set(targets).size !== targets.length)
    throw Error("Use distinct existing page IDs for mobileNav.")
  const destinations = targets.map(id => docs[id])
  const existing = pages.flatMap(owner => walk(owner.nodes)
    .filter(b => b.p.navigationLabel === "Mobile navigation" ||
      (b.type === "Widget" && /^mobile (bottom )?nav(igation)?$/i.test(docs[b.p.widget]?.title || "")))
    .map(block => ({ owner, block })))
  if (existing.length > 1 || (existing.length && !existing[0].owner.nodes.includes(existing[0].block)))
    throw Error("Multiple or nested mobile menus found. Select the menu to update first.")
  const bar = mobileNavigation(destinations, targets.map(() => "Grid"))
  const used = new Set<string>()
  for (const item of bar.children) {
    const page = docs[item.p.link]
    const slug = page.slug.toLowerCase()
    const icon = page.id === "home" ? "Home" : /cart|basket/.test(slug) ? "Cart" :
      /shop|store|products/.test(slug) ? "Bag" : /help|support|contact/.test(slug) ? "Chat" :
      /blog|news/.test(slug) ? "Bookmark" : /user|account/.test(slug) ? "User" : "Grid"
    item.children = item.children.slice(0, 1)
    const glyph = [icon, "Grid", "Explore", "Star", "Heart", "Bookmark"].find(name => !used.has(name))!
    used.add(glyph)
    item.children[0].p.icon = glyph
    item.p.label = page.title
    item.p.activeMotion = "Dot"
    item.p.activeColor = "#ffad78"
  }
  bar.styles.desktop!.padding = "4px 10px"
  const previous = existing[0]
  if (previous) {
    // Replace the placement only. Keep the original reusable widget and all other layers.
    bar.id = previous.block.id
    for (const item of bar.children) {
      const old = previous.block.children.find(child => child.p.link === item.p.link)
      if (old?.children[0]?.type === "Image") {
        item.id = old.id
        item.children[0].id = old.children[0].id
      }
    }
    previous.owner.nodes[previous.owner.nodes.indexOf(previous.block)] = bar
  } else home.nodes.push(bar)
  for (const page of pages) {
    if (sharedLayers(docs, page).filter(x => x.block.id === bar.id).length !== 1)
      throw Error("Mobile navigation coverage failed for " + page.title)
  }
  return {
    review: !!previous,
    check: { id: bar.id, pages: pages.map(p => p.id), paths: bar.children.map(i => pathOf(docs[i.p.link], docs)) },
  }
}

export function verifyMobileNav(frame: HTMLElement, check: NavCheck, mobile: boolean, page: string) {
  const fail = (why: string) => { throw Error("Mobile navigation · " + page + " · " + why) }
  const bars = [...frame.querySelectorAll<HTMLElement>('[role="navigation"]')]
    .filter(el => el.closest("[data-shared-layer]")?.getAttribute("data-shared-layer") === check.id)
  if (bars.length !== 1) fail("Missing or repeated navigation")
  const bar = bars[0]
  const rect = bar.getBoundingClientRect()
  if (!mobile) {
    if (rect.height) fail("Visible outside phone layout")
    return
  }
  const style = frame.ownerDocument.defaultView!.getComputedStyle(bar)
  const bounds = frame.getBoundingClientRect()
  if (style.position !== "fixed" || Math.abs(rect.bottom - bounds.bottom) > 2 ||
      Math.abs(rect.width - bounds.width) > 2 || rect.height < 44 || rect.height > 76 ||
      style.visibility !== "visible" || style.opacity === "0") fail("Check fixed position and height")
  const links = [...bar.querySelectorAll("a[href]")]
  const icons = [...bar.querySelectorAll("svg")]
  if (new Set(icons.map(icon => icon.innerHTML)).size !== icons.length) fail("Repeated SVG icons")
  if (links.length !== check.paths.length || icons.length !== links.length) fail("Missing links or SVGs")
  links.forEach((link, index) => {
    const hit = link.getBoundingClientRect()
    const icon = icons[index].getBoundingClientRect()
    if (link.getAttribute("href") !== check.paths[index] || !link.getAttribute("aria-label") ||
        hit.width < 44 || hit.height < 44 || hit.left < bounds.left - 1 || hit.right > bounds.right + 1 ||
        icon.width < 18 || icon.width > 26 || icon.height < 18 || icon.height > 26 ||
        icon.left < hit.left || icon.right > hit.right || icon.top < hit.top || icon.bottom > hit.bottom)
      fail("Check icon and tap target for " + check.paths[index])
  })
}
