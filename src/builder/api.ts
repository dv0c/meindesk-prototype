import {allowIndex} from "./siteSeo"
import { articleHTML } from "@/article-editor/html"
import { articleStats, articleTags, articleExcerpt, queryArticles } from "./blog"
import { published, cleanHTML } from "./repository"
import { Marked } from "marked"
import {
  props,
  safeURL,
  byOrder,
  slugify,
  pathOf,
  layout,
  walk,
  widgetLayers,
  type Block,
  type Doc,
  type Library,
} from "./model"
import { NextResponse } from "next/server"

const escapeText = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;")
const inline = new Marked({
  async: false,
  renderer: {
    html: ({ raw }) => escapeText(raw),
    image: ({ raw }) => escapeText(raw),
    link({ href, raw, tokens }) {
      if (!raw.startsWith("[")) return escapeText(raw)
      const label = this.parser.parseInline(tokens)
      return safeURL(href) ? '<a href="' + escapeText(href) + '">' + label + "</a>" : label
    },
  },
})
const prose = (text: string) => inline.parseInline(text, { async: false })
function article(d: Doc, docs: Library, siteId: string) {
  function render(nodes: Block[], stack: string[]): string {
    return walk(nodes)
      .map((n) => {
        const p = props(n, d, docs)
        if (n.type === "Widget") {
          const source = docs[p.widget]
          if (source?.kind !== "widget" || stack.includes(source.id) || stack.length > 12) return ""
          return render(widgetLayers(source, n, p), [...stack, source.id])
        }
        if (n.type === "HTML") return p.html
        if (n.type === "Divider") return "<hr>"
        if (n.type === "Image" && safeURL(p.src))
          return '<img src="' + escapeText(p.src) + '" alt="' + escapeText(p.alt || "") + '">'
        if (!p.text) return ""
        if (n.type === "List")
          return (
            "<ul>" +
            p.text
              .split("\n")
              .map((line) => "<li>" + prose(line) + "</li>")
              .join("") +
            "</ul>"
          )
        if (n.type === "Table")
          return (
            "<table>" +
            p.text
              .split("\n")
              .map((row, i) => {
                const tag = i ? "td" : "th"
                return (
                  "<tr>" +
                  row
                    .split("|")
                    .map((cell) => "<" + tag + ">" + escapeText(cell) + "</" + tag + ">")
                    .join("") +
                  "</tr>"
                )
              })
              .join("") +
            "</table>"
          )
        const tag =
          n.type === "Heading"
            ? "h" + (/^[1-6]$/.test(p.level) ? p.level : "2")
            : n.type === "Quote"
              ? "blockquote"
              : "p"
        const text =
          n.type === "Button" && safeURL(p.href)
            ? '<a href="' + escapeText(p.href) + '">' + escapeText(p.text) + "</a>"
            : prose(p.text)
        return "<" + tag + ">" + text + "</" + tag + ">"
      })
      .join("")
  }
  const html = render(d.nodes, [])
  const categories = (d.data.category || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => ({ name, slug: slugify(name), id: slugify(name) }))
  const author = { id: slugify(d.data.author || ""), name: d.data.author || "" }
  return {
    siteId,
    id: d.id,
    title: d.title,
    slug: d.slug,
    status: "PUBLISHED",
    cover: d.data.cover,
    excerpt: articleExcerpt(d),
    coverAlt: d.data.coverAlt || d.title,
    featured: d.data.featured === "yes",
    tags: articleTags(d.data.tags),
    readingMinutes: articleStats(d).minutes,
    author,
    authors: [author],
    categories,
    metadata: {
      title: d.data.seo,
      description: d.data.description,
      noindex: !allowIndex(d),
      image: d.data.social || d.data.cover,
    },
    createdAt: d.data.date,
    html: walk(d.nodes).some((n) => n.p.gutenberg) ? articleHTML(html) : cleanHTML(html),
    content: d.nodes,
    url: pathOf(d, docs),
  }
}
// Existing headless sites continue through their original handlers until an explicit release.
export async function releaseResponse(
  req: Request,
  siteId: string,
  kind: string,
  key?: string,
  related?: string,
) {
  const docs = await published(siteId)
  if (!docs || docs.site.data.api === "legacy") return null
  const query = new URL(req.url).searchParams
  const limit = Math.min(
    Math.max(1, Number(query.get("limit")) || (kind === "articles" ? 10 : 50)),
    500,
  )
  const rows = Object.values(docs).sort(byOrder)
  const json = (data: unknown) =>
    data
      ? NextResponse.json(data, { headers: { "Cache-Control": "no-store" } })
      : NextResponse.json({ error: "Not found" }, { status: 404 })
  const one = (d: { id: string; slug: string }) => d.id === key || d.slug === key
  const listing = kind === "articles" && !key
  const articles = queryArticles(
    rows,
    listing ? query.get("q") || "" : "",
    listing ? { tags: query.get("tag") || "", author: query.get("author") || "" } : {},
    listing && query.get("sort") === "title" ? "Title" : "Newest",
  ).map((d) => article(d, docs, siteId))
  if (kind === "articles") {
    if (key) return json(articles.find(one))
    const page = Math.max(1, Math.floor(Number(query.get("page")) || 1))
    const slug = query.get("category_slug"),
      names = query
        .get("categories")
        ?.toLowerCase()
        .split(",")
        .map((n) => n.trim())
    return json(
      articles
        .filter(
          (a) =>
            (!slug || a.categories.some((c) => c.slug === slug)) &&
            (!names || a.categories.some((c) => names.includes(c.name.toLowerCase()))),
        )
        .slice((page - 1) * limit, page * limit),
    )
  }
  if (kind === "categories")
    return json([...new Map(articles.flatMap((a) => a.categories).map((c) => [c.id, c])).values()])
  if (kind === "authors")
    return json([...new Map(articles.map((a) => [a.author.id, a.author])).values()])
  if (kind === "snippets") {
    const list = rows
      .filter((d) => d.kind === "widget")
      .map((d) => ({ id: d.id, name: d.title, content: d.nodes, siteId, slug: d.slug }))
    return json(key ? list.find(one) : list)
  }
  if (kind === "pages") {
    const pages = rows.filter((d) => d.kind === "page")
    function page(d: Doc): object {
      return {
        id: d.id,
        siteId,
        title: d.title,
        slug: d.slug || "home",
        excerpt: d.data.excerpt,
        status: "PUBLISHED",
        meta: { seo: d.data.seo },
        order: Number(d.data.order || 0),
        parentId: d.data.parent || null,
        layout: layout(d, docs!),
        children: pages.filter((x) => x.data.parent === d.id).map(page),
      }
    }
    return json(key ? pages.map(page).find((p) => one(p as Doc)) : pages.map(page))
  }
  const collections = rows
    .filter((d) => d.kind === "collection")
    .map((d) => ({
      id: d.id,
      slug: d.slug,
      name: d.title,
      fields: d.fields.map((f) => ({
        ...f,
        label: f.name,
        name: d.data["legacy_" + f.id] || f.id,
      })),
    }))
  if (!key) return json(collections)
  const collection = related
    ? collections.find(
        (d) => d.id === query.get("relatedCollection") || d.slug === query.get("relatedCollection"),
      )
    : collections.find(one)
  if (!collection) return json(null)
  const field = query.get("relationField") || ""
  const items = rows
    .filter((d) => d.data.collection === collection.id)
    .map((d) => ({
      id: d.id,
      collectionId: collection.id,
      slug: d.slug,
      status: "PUBLISHED",
      createdAt: d.data.date,
      data: {
        ...d.data,
        ...Object.fromEntries(collection.fields.map((f) => [f.name, d.data[f.id]])),
        title: d.title,
      } as Record<string, string>,
    }))
    .filter((i) => !related || i.data[field] === related)
  return json({ collection, items: items.slice(0, limit), total: items.length })
}
