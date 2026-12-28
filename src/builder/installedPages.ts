import { marketSite, type MarketTemplate } from "./marketTemplate"
import { starter } from "./starters"
import { uid, walk, slugify, type Library } from "./model"

// Keep the site's identity and chrome. Namespace imported documents and local links.
export function installedPages(name: string, current: Library, template?: MarketTemplate) {
  const source = template
    ? marketSite(template, current.site.title)
    : starter(name, current.site.title)
  const docs = Object.values(source).filter((d) => !["site", "header", "footer"].includes(d.id))
  const ids = new Map(docs.map((d) => [d.id, uid()]))
  const paths = new Map<string, string>()
  const used = new Set(Object.values(current).map((d) => d.slug))
  const result: Library = {}
  for (const d of docs) {
    const base = slugify(name + " " + (d.slug || "home"))
    let slug = base
    for (let n = 2; used.has(slug); n++) slug = base + "-" + n
    if (d.slug === "cart" && !used.has("cart")) slug = "cart"
    used.add(slug)
    if (d.kind === "page") paths.set("/" + d.slug, "/" + slug)
    d.slug = slug
    d.id = ids.get(d.id)!
    d.title = name + " · " + d.title
    d.data.nav = "no"
    result[d.id] = d
  }
  for (const d of docs) {
    for (const key of ["template", "parent", "detail", "collection"])
      if (ids.has(d.data[key])) d.data[key] = ids.get(d.data[key])!
    for (const f of d.fields) if (f.target && ids.has(f.target)) f.target = ids.get(f.target)
    for (const node of walk(d.nodes)) {
      for (const key of ["widget", "record", "link", "source"])
        if (ids.has(node.p[key])) node.p[key] = ids.get(node.p[key])!
      if (node.p.href) {
        const path = node.p.href.split(/[?#]/)[0]
        if (paths.has(path)) node.p.href = paths.get(path) + node.p.href.slice(path.length)
      }
    }
  }
  return { docs: result, home: result[ids.get("home")!] }
}
