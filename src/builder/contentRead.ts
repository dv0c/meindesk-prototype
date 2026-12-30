import { byOrder, pathOf, walk, type Doc, type Library } from "./model"
import { specification, v2Endpoints } from "./contentV2"
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}
const missing = () => new ApiError(404, "not_found", "Published resource not found")
export function readContent(
  docs: Library,
  siteId: string,
  version: string,
  segments: string[],
  q: URLSearchParams,
) {
  const [resource = "site", key] = segments
  const endpoint = v2Endpoints.find(([p]) => p === resource + (key ? "/:key" : ""))
  if (!endpoint || segments.length > 2 || key === "") throw missing()
  const invalid = (name: string) => new ApiError(400, "invalid_query", "Check parameter " + name)
  for (const name of q.keys())
    if (
      !name ||
      !endpoint[3].split(" ").includes(name) ||
      q.getAll(name).length !== 1 ||
      q.get(name)!.length > 120
    )
      throw invalid(name)
  const number = (name: string, fallback: number, max: number) => {
    const value = q.get(name)
    if (value === null) return fallback
    if (!/^[1-9]\d*$/.test(value) || Number(value) > max) throw invalid(name)
    return Number(value)
  }
  const meta = { siteId, version }
  if (resource === "openapi.json") return specification(siteId)
  let rows = Object.values(docs).filter((d) =>
    ["page", "article", "product", "item", "collection"].includes(d.kind),
  )
  if (resource === "site")
    return {
      data: {
        title: docs.site.title,
        counts: rows.reduce<Record<string, number>>((a, d) => {
          a[d.kind + "s"] = (a[d.kind + "s"] || 0) + 1
          return a
        }, {}),
      },
      meta,
    }
  const summary = (d: Doc) => ({
    id: d.id,
    type: d.kind,
    title: d.title,
    slug: d.slug,
    path: pathOf(d, docs),
    excerpt: d.data.excerpt,
    cover: d.data.cover,
    ...(d.kind === "article"
      ? { author: d.data.author, tags: d.data.tags, category: d.data.category }
      : {}),
    ...(d.kind === "product" ? { price: d.data.price, currency: d.data.currency } : {}),
    ...(d.kind === "item" ? { collection: d.data.collection } : {}),
  })
  const resolve = (list: Doc[], id: string) => {
    const byId = list.find((d) => d.id === id)
    if (byId) return byId
    const matches = list.filter((d) => d.slug === id)
    if (matches.length > 1) throw new ApiError(409, "ambiguous_slug", "Use a document ID")
    if (!matches[0]) throw missing()
    return matches[0]
  }
  if (q.has("collection")) {
    const parent = resolve(
      rows.filter((d) => d.kind === "collection"),
      q.get("collection")!,
    )
    rows = rows.filter((d) => d.data.collection === parent.id)
  }
  if (resource !== "search") rows = rows.filter((d) => d.kind + "s" === resource)
  if (key) {
    const d = resolve(rows, key)
    return {
      data: {
        ...summary(d),
        ...(d.kind === "collection"
          ? { fields: d.fields.map(({ id, name, type }) => ({ id, name, type })) }
          : d.kind === "item"
            ? {
                values: Object.fromEntries(
                  (docs[d.data.collection]?.fields || []).map((f) => [f.id, d.data[f.id] ?? null]),
                ),
              }
            : {
                text: walk(d.nodes)
                  .filter((n) => ["Text", "Heading", "List", "Quote", "Button"].includes(n.type))
                  .map((n) => n.p.text)
                  .filter(Boolean)
                  .join("\n"),
              }),
      },
      meta,
    }
  }
  const page = number("page", 1, 100000),
    limit = number("limit", 20, 100),
    sort = q.get("sort") ?? "order",
    term = q.get("q")?.trim().toLowerCase()
  if (resource === "search" && !term) throw invalid("q")
  if (!["title", "-title", "order"].includes(sort)) throw invalid("sort")
  if (term)
    rows = rows.filter((d) => [d.title, d.slug, d.data.excerpt].join(" ").toLowerCase().includes(term))
  rows.sort(
    (a, b) =>
      (sort === "order" ? byOrder(a, b) : a.title.localeCompare(b.title) * (sort === "title" ? 1 : -1)) ||
      a.id.localeCompare(b.id),
  )
  const total = rows.length
  return {
    data: rows.slice((page - 1) * limit, page * limit).map(summary),
    meta: { ...meta, total, page, limit, pages: Math.ceil(total / limit), hasMore: page * limit < total },
  }
}
