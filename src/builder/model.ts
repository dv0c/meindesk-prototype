import { articleMeta, articleExcerpt } from "./blog"
import { nanoid } from "nanoid"

export const types = [
  "Section",
  "Stack",
  "Grid",
  "Heading",
  "Text",
  "Image",
  "Button",
  "Quote",
  "List",
  "Table",
  "Audio",
  "Gallery",
  "Shortcode",
  "Archives",
  "Component",
  "Video",
  "Divider",
  "Form",
  "Navigation",
  "Collection",
  "Widget",
  "Tabs",
  "Accordion",
  "Slider",
  "Popup",
  "Body",
  "HTML",
  "Buy",
  "Cart",
] as const
export const kinds = [
  "page",
  "article",
  "template",
  "widget",
  "collection",
  "item",
  "product",
  "site",
] as const
export type Kind = (typeof kinds)[number]
export type Type = (typeof types)[number]
export type Dict = Record<string, string>
export type Device = "desktop" | "tablet" | "phone"
export type Patch = { p?: Dict; bind?: Dict; styles?: Partial<Record<Device, Dict>> }
export type Block = {
  id: string
  type: Type
  name: string
  p: Dict
  bind: Dict
  styles: Partial<Record<Device, Dict>>
  children: Block[]
  overrides?: Record<string, Patch>
}
export type Field = { id: string; name: string; type: string; target?: string; required?: boolean }
export type Doc = {
  id: string
  kind: Kind
  title: string
  slug: string
  data: Dict
  nodes: Block[]
  fields: Field[]
  overrides: Record<string, Patch>
}
export type Library = Record<string, Doc>
export type Workspace = {
  docs: Library
  draft: Dict
  live: Dict
  generation: number
  release?: string | null
}
export const uid = () => nanoid(12)
export const slugify = (s: string) =>
  s
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")
export const node = (
  type: Type,
  p: Dict = {},
  style: Dict = {},
  children: Block[] = [],
  name: string = type,
  bind: Dict = {},
): Block => ({ id: uid(), name, type, p, bind, styles: { desktop: style }, children })
export const doc = (
  kind: Kind,
  title: string,
  nodes: Block[] = [],
  data: Dict = {},
  id = uid(),
  slug = slugify(title),
): Doc => ({ id, kind, title, slug, data, nodes, fields: [], overrides: {} })
export function walk(nodes: Block[]): Block[] {
  return nodes.flatMap((n) => [n, ...walk(n.children)])
}
export const find = (nodes: Block[], id: string) => walk(nodes).find((n) => n.id === id)
export function parent(nodes: Block[], id: string): Block | undefined {
  return walk(nodes).find((n) => n.children.some((c) => c.id === id))
}
export function copy(nodes: Block[]) {
  const out = structuredClone(nodes)
  const all = walk(out)
  const ids = new Map(all.map((n) => [n.id, uid()]))
  for (const n of all) {
    n.id = ids.get(n.id)!
    if(n.p.triggerLayer && n.p.triggerLayer!=="@builtin") n.p.triggerLayer=ids.get(n.p.triggerLayer)||""
    const original = ids.get(n.p.abOriginal)
    if (original) n.p.abOriginal = original
    else delete n.p.abOriginal
  }
  return out
}
export function move(nodes: Block[], id: string, to: string, index: number) {
  const item = find(nodes, id),
    target = to ? find(nodes, to)?.children : nodes
  if (item?.p.abOriginal || !item || !target || find([item], to)) return
  const from = parent(nodes, id)?.children || nodes
  const i = from.indexOf(item)
  from.splice(i, 1)
  target.splice(from === target && i < index ? index - 1 : index, 0, item)
}
export const containers: Type[] = [
  "Section",
  "Stack",
  "Grid",
  "Gallery",
  "Collection",
  "Tabs",
  "Accordion",
  "Slider",
  "Popup",
]
export function mergeNodes(nodes: Block[], changes: Record<string, Patch> = {}): Block[] {
  return nodes.map((n) => {
    const patch = changes[n.id]
    const styles = { ...n.styles }
    for (const key of Object.keys(patch?.styles || {}) as Device[])
      styles[key] = { ...styles[key], ...patch.styles![key] }
    return {
      ...n,
      p: { ...n.p, ...patch?.p },
      bind: { ...n.bind, ...patch?.bind },
      styles,
      children: mergeNodes(n.children, changes),
    }
  })
}
// Variant roots stay in the document for native editing, validation and undo.
export const testableLayers: Type[] = ["Section", "Button", "Widget"]
export function layerPairs(d: Doc) {
  if (d.kind !== "page") return []
  const originals = walk(d.nodes.filter((n) => !n.p.abOriginal))
  return d.nodes.flatMap((b) => {
    if (!b.p.abOriginal || !testableLayers.includes(b.type)) return []
    const a = originals.find((n) => n.id === b.p.abOriginal && n.type === b.type)
    return a ? [{ a, b }] : []
  })
}
export function variantNodes(d: Doc, activeB?: string | string[]) {
  const selected = new Set(Array.isArray(activeB) ? activeB : [activeB])
  const replacements = new Map(
    activeB
      ? layerPairs(d)
          .filter(({ b }) => selected.has(b.id))
          .map(({ a, b }) => [a.id, b])
      : [],
  )
  function visible(nodes: Block[]): Block[] {
    return nodes.flatMap((n) => {
      if (n.p.abOriginal) return []
      const item = replacements.get(n.id) ?? n
      return [{ ...item, children: visible(item.children) }]
    })
  }
  return d.kind === "page" && walk(d.nodes).some((n) => n.p.abOriginal) ? visible(d.nodes) : d.nodes
}
export function layout(d: Doc & { activeB?: string | string[] }, docs: Library) {
  const content = variantNodes(d, d.activeB)
  const template = docs[d.data.template]
  if (!template || template.kind !== "template") return content
  function insert(nodes: Block[]): Block[] {
    return nodes.flatMap((n) =>
      n.type === "Body" ? content : [{ ...n, children: insert(n.children) }],
    )
  }
  return insert(mergeNodes(template.nodes, d.overrides))
}
export function pathOf(d: Doc, docs: Library): string {
  const s = d.slug
  switch (d.kind) {
    case "page":
      return "/" + s
    case "article":
      return "/article/" + s
    case "product":
      return "/product/" + s
    case "collection":
      return "/c/" + s
    case "item":
      return "/c/" + docs[d.data.collection]?.slug + "/" + s
    default:
      return ""
  }
}
export function value(d: Doc, key: string, docs: Library): string {
  if (!key) return ""
  const [k, rel] = key.split(".")
  if (rel) {
    const other = docs[d.data[k]]
    return other ? value(other, rel, docs) : ""
  }
  if (d.kind === "article") {
    if (k === "postMeta") return articleMeta(d)
    if (k === "excerpt") return articleExcerpt(d)
    if (k === "coverAlt") return d.data.coverAlt || d.title
  }
  if (k === "formattedPrice" && d.kind === "product")
    return currency(Number(d.data.price), docs.site.data.currency)
  return k === "title"
    ? d.title
    : k === "slug"
      ? d.slug
      : k === "url"
        ? pathOf(d, docs)
        : d.data[k] || ""
}
export function props(n: Block, d: Doc, docs: Library) {
  const p = { ...n.p }
  const source = docs[p.record] || d
  for (const [k, v] of Object.entries(n.bind)) if (v) p[k] = value(source, v, docs) || p[k] || ""
  return p
}
export const safeURL = (s?: string) =>
  s &&
  /^(\.\/assets\/\d+-[\w.-]+$|https?:\/\/|\/(?![\/\\])|#|mailto:|tel:)/i.test(s.trim()) &&
  !/[\s\\\u0000-\u001f]/.test(s)
    ? s
    : ""
export const devices: Device[] = ["desktop", "tablet", "phone"]
export function effective(n: Block, device: Device) {
  return Object.assign(
    {},
    ...devices.slice(0, devices.indexOf(device) + 1).map((k) => n.styles[k]),
  ) as Dict
}
export function refs(d: Doc) {
  return [
    ...new Set(
      [
        d.data.template,
        d.data.detail,
        d.data.collection,
        d.data.parent,
        ...d.fields.map((f) => f.target),
        ...[
          ...walk(d.nodes),
          ...Object.values(d.overrides),
          ...walk(d.nodes).flatMap((n) => Object.values(n.overrides || {})),
        ].flatMap(({ p }) =>
          p
            ? [
                p.widget,
                p.record,
                p.link,
                p.source && !["article", "product", "page"].includes(p.source) ? p.source : "",
              ]
            : [],
        ),
      ].filter(Boolean) as string[],
    ),
  ]
}
export function releaseMap(docs: Library, draft: Dict, live: Dict, ids: string[]) {
  const result = { ...live }
  function add(id: string, required = false) {
    if (required && result[id]) return
    if (!draft[id]) {
      delete result[id]
      return
    }
    if (result[id] === draft[id]) return
    result[id] = draft[id]
    for (const dep of refs(docs[id])) add(dep, true)
    if (docs[id].kind === "product") {
      const cart = Object.values(docs).find((x) => x.kind === "page" && x.slug === "cart")
      if (cart) add(cart.id, true)
    }
    for (const f of docs[docs[id].data.collection]?.fields || [])
      if (f.type === "relation" && docs[id].data[f.id]) add(docs[id].data[f.id], true)
  }
  for (const id of ["site", "header", "footer", "home"]) if (draft[id] && !live[id]) add(id)
  ids.forEach((id) => add(id))
  return result
}
export function validateRelease(docs: Library) {
  const paths = new Map<string, string>()
  const complete = new Set<string>()
  function check(id: string, chain: string[]) {
    if (chain.includes(id))
      throw Error("Circular widget or navigation reference in " + docs[id].title)
    if (complete.has(id)) return
    const d = docs[id]
    if (d.data.parent && docs[d.data.parent]?.data.parent)
      throw Error("Use one submenu level for " + d.title)
    for (const b of walk(d.nodes)) {
      if (b.type === "Widget" && docs[b.p.widget]?.kind !== "widget")
        throw Error("Select a widget for " + d.title)
      if (
        b.type === "Collection" &&
        !["article", "page", "product"].includes(b.p.source) &&
        docs[b.p.source]?.kind !== "collection"
      )
        throw Error("Select a collection for " + d.title)
      for (const key of Object.values(b.bind).filter(Boolean)) {
        const field = key.split(".")[0]
        if (
          ![
            "url",
            "title",
            "slug",
            "author",
            "postMeta",
            "tags",
            "coverAlt",
            "category",
            "excerpt",
            "summary",
            "cover",
            "date",
            "price",
            "formattedPrice",
          ].includes(field) &&
          !Object.values(docs).some((doc) => doc.fields.some((f) => f.id === field))
        )
          throw Error("Missing CMS field on " + d.title)
      }
    }
    for (const dep of refs(d)) {
      if (!docs[dep])
        throw Error(d.title + " needs a missing dependency. Update links or include its source.")
      if (docs[dep].kind === "widget" || d.data.parent === dep) check(dep, [...chain, id])
    }
    complete.add(id)
  }
  if (!docs.home || docs.home.slug || !docs.site) throw Error("A site needs a home page at /")
  for (const d of Object.values(docs)) {
    check(d.id, [])
    const path = pathOf(d, docs)
    if (path) {
      if (
        (d.id !== "home" && !d.slug) ||
        d.slug.split("/").some((s) => s && slugify(s) !== s && !(d.data.preservePath === "yes" && /^[a-zA-Z0-9_!"':-]+$/.test(s))) ||
        d.slug.includes("//") ||
        d.slug.startsWith("/") ||
        d.slug.endsWith("/") ||
        /^\/(api|admin|dashboard|images|assets|font-debug|tenant-not-found)(\/|$)/.test(path)
      )
        throw Error("Check the path for " + d.title)
      if (paths.has(path))
        throw Error("Duplicate path " + path + " for " + d.title + " and " + paths.get(path))
      paths.set(path, d.title)
    }
    const schema = docs[d.data.collection]
    for (const f of schema?.fields || []) {
      if (f.required && !d.data[f.id]) throw Error(d.title + " needs " + f.name)
      if (f.type === "relation" && d.data[f.id] && docs[d.data[f.id]]?.data.collection !== f.target)
        throw Error("Broken relationship on " + d.title)
    }
    if (
      d.kind === "product" &&
      !Object.values(docs).some(
        (x) =>
          x.kind === "page" && x.slug === "cart" && walk(x.nodes).some((n) => n.type === "Cart"),
      )
    )
      throw Error("Include a cart page at /cart to sell products")
    if (d.kind === "template" && walk(d.nodes).filter((n) => n.type === "Body").length !== 1)
      throw Error(d.title + " needs exactly one Body block.")
    if (
      d.kind === "product" &&
      (!Number.isSafeInteger(Number(d.data.price)) ||
        Number(d.data.price) < 1 ||
        (d.data.digital === "yes" && !d.data.file))
    )
      throw Error("Check the price and file for " + d.title)
  }
}
export const currency = (n: number, code = "EUR") =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(code) ? code : "EUR",
  }).format(n / 100)
export const byOrder = (a: Doc, b: Doc) => Number(a.data.order || 0) - Number(b.data.order || 0)

export function variantLayers(w: Doc, instance: Block) {
  const layers = mergeNodes(w.nodes, instance.overrides)
  if (w.data.variants !== "yes") return layers
  const chosen = layers.find((n) => n.id === instance.p.variant) || layers[0]
  return chosen ? [chosen] : []
}
export function widgetLayers(w: Doc, instance: Block, p: Dict = instance.p) {
  const layers = variantLayers(w, instance)
  for (const part of walk(layers))
    if (part.p.expose && Object.hasOwn(p, part.id)) {
      const k = part.type === "Image" ? "src" : "text"
      part.p[k] = p[part.id]
      delete part.bind[k]
    }
  return layers
}
export function groupWidget(d: Doc, ids: string[], name: string): Doc {
  const par = parent(d.nodes, ids[0])
  const list = par?.children || d.nodes
  const nodes = list.filter((n) => ids.includes(n.id))
  if (!nodes.length || nodes.length !== ids.length)
    throw Error("Choose sibling layers from the same layout.")
  const w = doc("widget", name, nodes)
  for (const b of walk(nodes)) if (b.p.text || b.type === "Image") b.p.expose ||= b.name
  const link = node("Widget", { widget: w.id }, {}, [], name)
  const position = list.indexOf(nodes[0])
  list.splice(0, list.length, ...list.filter((b) => !ids.includes(b.id)))
  list.splice(position, 0, link)
  return w
}
