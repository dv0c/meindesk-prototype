import type { Block, Doc, Library } from "./model"

// Flatten only editorial copy. URLs, IDs and internal CMS settings are not searchable text.
export function articleText(nodes: Block[]): string {
  return nodes
    .map((b) =>
      [b.p.text || b.p.html?.replace(/<[^>]*>/g, " "), articleText(b.children)]
        .filter(Boolean)
        .join(" "),
    )
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/gu, " ")
    .trim()
}
export function articleStats(d: Doc) {
  const text = articleText(d.nodes)
  const words = text ? text.split(" ").length : 0
  return {
    text,
    words,
    characters: Array.from(text).length,
    minutes: Math.max(1, Math.ceil(words / 220)),
  }
}
export function articleExcerpt(d: Doc) {
  if (d.data.excerpt) return d.data.excerpt
  const body = articleText(d.nodes)
  return body.length <= 170 ? body : body.slice(0, 170).replace(/\s+\S*$/, "") + "…"
}
export const articleTags = (tags = "") => [
  ...new Set(
    tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  ),
]
export function articleMeta(d: Doc) {
  const date = new Date(d.data.date)
  return [
    d.data.author?.replace(/\s*·\s*\d+ min read$/i, ""),
    Number.isFinite(date.getTime())
      ? date.toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" })
      : "",
    articleStats(d).minutes + " min read",
  ]
    .filter(Boolean)
    .join(" · ")
}
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ς", "σ").trim()
export function queryArticles(
  posts: Doc[],
  q: string,
  filters: Record<string, string>,
  sort: string,
) {
  const query = normalize(q)
  return posts
    .filter((d) => {
      if (d.kind !== "article") return false
      if (filters.category && !articleTags(d.data.category).includes(filters.category)) return false
      if (filters.author && filters.author !== d.data.author) return false
      if (filters.tags && !articleTags(d.data.tags).includes(filters.tags)) return false
      if (!query) return true
      const { category, tags, author, excerpt } = d.data
      return normalize(
        [d.title, category, tags, author, excerpt, articleText(d.nodes)].join(" "),
      ).includes(query)
    })
    .sort((a, b) => {
      if (sort === "Title") return a.title.localeCompare(b.title, "en")
      const sticky = Number(b.data.featured === "yes") - Number(a.data.featured === "yes")
      return (
        sticky || (b.data.date || "").localeCompare(a.data.date || "") || a.id.localeCompare(b.id)
      )
    })
}
export function articleIndex(docs: Library) {
  function hasFeed(nodes: Block[]): boolean {
    return nodes.some(
      (n) =>
        (n.type === "Collection" && n.p.source === "article" && !n.p.filter) || hasFeed(n.children),
    )
  }
  const candidates = Object.values(docs).filter((d) => d.kind === "page" && hasFeed(d.nodes))
  return (
    candidates.find((d) => d.data.blogIndex === "yes" || ["blog", "journal"].includes(d.slug)) ||
    candidates[0]
  )
}
