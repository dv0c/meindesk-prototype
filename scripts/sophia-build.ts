import { matchShareLayout, matchArticleNavigation } from "./sophia-share"
// Build an isolated Studio library from the captured public DOM and CMS inventory.
import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import postcss from "postcss"
import { doc, node, walk, type Block, type Library, type Dict } from "../src/builder/model"
const dir = process.argv[2]
const read = (name: string) => fs.readFileSync(path.join(dir, name), "utf8")
const json = (name: string) => JSON.parse(read(name + ".json"))
const paths: string[] = json("paths"),
  assets: Dict = json("map"),
  articles = json("articles"),
  categories = json("categories")
type Tree = [string, Dict, (Tree | string)[]]
const hash = (v: string) => createHash("sha256").update(v).digest("hex").slice(0, 20)
const out = "public/sophia/"
const css = postcss.parse(
  read("site.css").replace(/url\(([^)]+)\)/g, (_, s) => "url(" + assets[s] + ")") +
    "\n" +
    fs.readFileSync("scripts/sophia-swiper.css", "utf8"),
)
css.walkAtRules("media", (rule) => {
  if (rule.params.includes("min-width")) {
    rule.name = "container"
    rule.params = "site " + rule.params
  }
})
const prefix = ".md-site .md-sophia"
css.walkRules((rule) => {
  if (rule.parent?.type === "atrule" && rule.parent.name.includes("keyframes")) return
  rule.selectors = rule.selectors.map((s) =>
    /^(html|body|:root)(?![\w-])/.test(s)
      ? s.replace(/^(html|body|:root)/, prefix)
      : prefix + (s.startsWith(".__") ? "" : " ") + s,
  )
})
fs.writeFileSync(
  out + "site.css",
  css.toString() +
    `
.md-site .md-sophia{overflow-wrap:normal}
.md-sophia [data-doc]{display:contents}
.md-site .md-sophia .md-Slider{display:contents}
.md-site .md-sophia .swiper-slide img{cursor:zoom-in}
.md-site .md-sophia article > div > img.port-fill.object-center{color:transparent}
/* The source reserves an empty slot on failure for wide cover requests.
   Cards switch from viewport sizing to a fixed 260px slot above 768px.
   Opacity leaves the image alt accessible and never affects loaded artwork. */
@container site (width > 640px) {
  .md-site .md-sophia article > div > img.object-center[data-cover-unavailable]{opacity:0}
}
@container site (640px < width <= 768px) {
  .md-site .md-sophia .port-list img[data-cover-unavailable]{opacity:0}
}
.md-site .md-sophia .port-fill{position:absolute;height:100%;width:100%;inset:0}
.md-site .md-sophia .port-pre{white-space:pre-wrap}
.md-site .md-sophia .port-inline{display:contents}
.md-site .md-sophia .port-icon{display:inline-block}
.md-site .md-sophia [data-submenu]{display:none}
.md-site .md-sophia li[data-expanded]>[data-submenu],.md-site .md-sophia li:hover>[data-submenu="desktop"]{display:block;opacity:1;visibility:visible;pointer-events:auto;transform:none}
.md-site .md-sophia [data-drawer]{transform:translateX(100%);transition:transform 300ms cubic-bezier(.4,0,.2,1),visibility 0s 300ms}
.md-site .md-sophia [data-overlay]{opacity:0;transition:opacity 150ms cubic-bezier(.4,0,.2,1),visibility 0s 150ms}
.md-site:not([data-menu-open]) .md-sophia :is([data-drawer],[data-overlay]){visibility:hidden;pointer-events:none}
.md-site[data-menu-open] .md-sophia [data-drawer]{transform:none;transition:transform 500ms cubic-bezier(.4,0,.2,1)}
.md-site[data-menu-open] .md-sophia [data-overlay]{opacity:1;transition-delay:0s}
@media(prefers-reduced-motion:reduce){.md-site.md-site .md-sophia :is([data-drawer],[data-overlay]){transition:none}}
.md-site .md-sophia [data-message]::after{content:attr(data-message);padding:4px}
.md-site .md-sophia .md-picked{outline:2px solid #337aff}
.md-site .md-sophia .md-Collection{display:contents}
.md-site .md-sophia .port-list>div:not([data-more]){display:contents}
.md-site .md-sophia .port-list [data-more]{display:flex;justify-content:center;padding-top:.5rem}
.md-site .md-sophia .port-list [data-more] button{font-size:.7rem;font-weight:500;text-transform:uppercase;letter-spacing:.14em;color:var(--warm-accent)}
`,
)
function icon(svg: string) {
  if (/<script|<foreignObject|\son\w+=|href=/i.test(svg)) throw Error("Unsafe icon")
  const file = out + hash(svg) + ".svg"
  if (!svg.includes("xmlns="))
    svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" ')
  const white = svg.includes("fill-white") || svg.includes('fill-current"')
  const color = white
    ? "#fff"
    : svg.includes("ink-soft")
      ? "#8a8474"
      : svg.includes("h-3 w-3")
        ? "#6b6654"
        : "#54483c"
  if (svg.includes("fill-white")) svg = svg.replace('fill="none"', 'fill="#fff"')
  fs.writeFileSync(file, svg.replaceAll("currentColor", color))
  return "/" + file.slice(7)
}
function convert(t: Tree | string): Block {
  if (typeof t === "string") return node("Text", { tag: "span", classes: "port-inline", text: t })
  let [tag, a, kids] = t
  let classes = (a.class || "").replace(/\bnav-link-active\b/g, "")
  if (a["data-carousel-id"]) {
    const slides = (kids[0] as Tree)[2] as Tree[]
    return node(
      "Slider",
      { presentation: "coverflow" },
      {},
      slides.map((slide) => convert(slide[2][0])),
      "Φωτογραφίες",
    )
  }
  const p: Dict = { tag, classes }
  if (a.style?.includes("absolute")) p.classes += " port-fill"
  if (a.style?.includes("pre-wrap")) p.classes += " port-pre"
  if (a.href) p.href = a.href
  if (a["aria-label"]) p.label = a["aria-label"]
  if (tag === "svg") {
    p.tag = "img"
    p.src = icon(String(kids[0]))
    p.classes += " port-icon"
    kids = []
  }
  if (a.src) {
    p.src = assets[a.src] || a.src
    if (a.sizes) p.sizes = a.sizes
    if (a.src.startsWith("data:image/svg+xml,"))
      p.src = icon(decodeURIComponent(a.src.split(",").slice(1).join(",")))
    if (a.alt) p.alt = a.alt
    if (a.width) p.width = a.width
    if (a.height) p.height = a.height
  }
  if (tag === "button")
    p.control =
      ({ facebook: "facebook", twitter: "twitter", "Share link": "copy" } as Dict)[p.label] ||
      (classes.includes("nav-link") ? "submenu" : "menu")
  if (classes.includes("top-full") || classes.includes("mt-1 pl-2 hidden"))
    p.submenu = classes.includes("top-full") ? "desktop" : "mobile"
  if (kids.length && kids.every((v) => typeof v === "string")) {
    p.text = kids.join("")
    kids = []
  }
  const type =
    p.tag === "img"
      ? "Image"
      : p.text !== undefined
        ? /^h\d$/.test(tag)
          ? "Heading"
          : tag === "a"
            ? "Button"
            : "Text"
        : ["section", "main", "header", "footer", "article"].includes(tag)
          ? "Section"
          : "Stack"
  return node(type, p, {}, kids.map(convert), p.text?.slice(0, 42) || p.alt || tag)
}
const source = json("0").tree as Tree
const docs: Library = {}
docs.site = doc(
  "site",
  "Σοφία Πλατανησιώτη",
  [],
  {
    importKey: "sophia-preview-v1",
    language: "el",
    themeSheet: "sophia",
    bodyClass: source[1].class,
    tabletBelow: "1024",
    phoneBelow: "640",
    paper: "#fff",
  },
  "site",
  "",
)
const mobile = json("mobile").tree[2].slice(5, 7).map(convert)
mobile[0].p.overlay = "yes"
mobile[0].p.control = "menu"
mobile[1].p.drawer = "yes"
docs.header = doc("widget", "Κεφαλίδα", [convert(source[2][0]), ...mobile], {}, "header")
docs.footer = doc("widget", "Υποσέλιδο", [convert(source[2][2])], {}, "footer")
for (const category of categories) {
  const id = "category" + hash(category.slug)
  docs[id] = doc(
    "collection",
    category.name,
    [],
    { description: category.description || "" },
    id,
    category.slug,
  )
}
for (const [i, url] of paths.entries()) {
  const raw = json(String(i)),
    root = convert(raw.tree[2][1])
  const data: Dict = { seo: raw.title, description: raw.description || "" }
  const slug = url.slice(1)
  if (slug.startsWith("article")) data.tone = "articles"
  if (url.startsWith("/article/")) {
    const a = articles.find((a: { slug: string }) => a.slug === url.slice(9))
    const id = "article" + hash(a.slug)
    const section = root.children.at(-1)!.children[0]
    const [header, body] = section.children
    const category = a.categories[0]
    Object.assign(data, {
      template: "articleTemplate",
      category: category.name,
      categorySlug: category.slug,
      date: a.createdAt,
      cover: assets[a.cover] || "",
      coverAlt: a.title,
      excerpt: a.excerpt || "",
      summary:
        (a.excerpt || "").length > 160 ? a.excerpt.slice(0, 160).trimEnd() + "…" : a.excerpt || "",
    })
    docs[id] = doc("article", a.title, body.children, data, id, a.slug)
    if (!docs.articleTemplate) {
      const image = root.children[0].children[0]
      image.bind = { src: "cover", alt: "coverAlt" }
      delete image.p.src
      header.children[0].bind.text = "category"
      header.children[1].bind.text = "title"
      body.children = [node("Body")]
      docs.articleTemplate = doc("template", "Άρθρο", [root], { sample: id }, "articleTemplate")
    }
  } else if (slug === "pages/pages-values-template") {
    docs.valuesTemplate = doc(
      "template",
      "PAGES_VALUES Detail",
      [node("Body")],
      {
        sourceLayout: JSON.stringify(
          json("pages").find((p: { slug: string }) => p.slug === "pages-values-template").layout,
        ),
      },
      "valuesTemplate",
    )
  } else {
    if ([2, 6, 9, 10, 11].includes(i)) {
      const list = root.children[0].children[1],
        card = list.children[0]
      if (card?.p.tag === "a") {
        card.bind.href = "url"
        for (const n of walk([card])) {
          if (n.p.tag === "h2") n.bind.text = "title"
          if (n.p.tag === "p") {
            n.bind.text = "summary"
            n.p.text = ""
          }
          if (n.type === "Image") {
            n.bind = { src: "cover", alt: "coverAlt" }
            delete n.p.src
          }
        }
        root.children[0].children[1] = node(
          "Collection",
          {
            source: "article",
            limit: "5",
            pagination: "scroll",
            filter: i === 6 ? "" : "categorySlug",
            equals: slug.split("/")[1] || "",
            firstSlugs:
              i === 6
                ? list.children
                    .filter((c) => c.p.href)
                    .map((c) => c.p.href.slice(9))
                    .join(",")
                : "",
            resultClass: list.p.classes + " port-list",
          },
          {},
          [card],
          "Άρθρα",
        )
      }
    }
    const id = slug ? "page" + hash(slug) : "home"
    docs[id] = doc("page", i ? raw.title.split(" | ")[0] : "Αρχική", [root], data, id, slug)
  }
}
docs.site.data.redirects = articles
  .map((a: { slug: string }) => "/" + a.slug + " /article/" + a.slug)
  .join("\n")
for (const d of Object.values(docs)) if (/[^a-z0-9/-]/.test(d.slug)) d.data.preservePath = "yes"
for (const d of Object.values(docs)) walk(d.nodes).forEach((n, i) => (n.id = "b" + hash(d.id + "-" + i)))
matchArticleNavigation(docs)
matchShareLayout(docs, "/sophia/f4144223f7781decf6aa.webp")
for (const file of fs.readdirSync(out)) {
  const match = file.match(/^([a-f0-9]+)-(\d+)\.webp$/)
  if (!match) continue
  const key = "variants_" + match[1]
  docs.site.data[key] = [docs.site.data[key], "/sophia/" + file + " " + match[2] + "w"]
    .filter(Boolean)
    .join(",")
}
fs.writeFileSync(path.join(dir, "docs.json"), JSON.stringify(docs))
console.log(
  Object.keys(docs).length,
  "documents",
  Object.values(docs).reduce((sum, d) => sum + walk(d.nodes).length, 0),
  "blocks",
)
