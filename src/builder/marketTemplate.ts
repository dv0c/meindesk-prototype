import { visualLibrary } from "./visualTemplate"
import { z } from "zod"
import { starter } from "./starters"
import { doc, node, walk, validateRelease, type Block, type Dict } from "./model"

const text = (max: number) => z.string().trim().min(1).max(max)
const color = z.string().regex(/^#[0-9a-f]{6}$/i)
const slug = text(48).regex(/^[a-z][a-z0-9-]*$/)
export const templateImages = [
  "camp",
  "dinner",
  "face",
  "headphones",
  "lake",
  "music",
  "neon",
  "pasta",
  "peak",
  "pizza",
  "pool",
  "room",
  "runner",
  "sea",
  "shoe",
  "team",
  "wine",
] as const
const section = z
  .object({
    layout: z.enum(["hero", "story", "cards", "contact", "quote"]),
    title: text(140),
    body: text(1200),
    eyebrow: text(60).optional(),
    tone: z.enum(["paper", "ink", "accent"]).default("paper"),
    items: z
      .array(z.object({ title: text(70), body: text(400) }).strict())
      .min(2)
      .max(6)
      .optional(),
    button: z
      .object({ label: text(40), to: slug })
      .strict()
      .optional(),
    image: z.enum(templateImages).optional(),
  })
  .strict()
export const marketSchema = z
  .object({
    name: text(70),
    description: text(500),
    brand: text(60),
    ink: color,
    paper: color,
    accent: color,
    font: z.enum(["modern", "editorial", "mono"]),
    canvas: visualLibrary.optional(),
    pages: z
      .array(
        z.object({ slug, title: text(48), sections: z.array(section).min(1).max(10) }).strict(),
      )
      .min(2)
      .max(8),
  })
  .strict()
  .superRefine((t, ctx) => {
    const pages = new Set(t.pages.map((p) => p.slug))
    const fail = (message: string) => ctx.addIssue({ code: "custom", message })
    if (t.pages[0].slug !== "home" || pages.size !== t.pages.length)
      fail("Start with home and use unique page slugs.")
    if (t.pages[0].sections.length < 2) fail("Add at least two homepage sections.")
    if (t.paper.toLowerCase() === t.ink.toLowerCase()) fail("Choose distinct paper and ink colors.")
    for (const s of t.pages.flatMap((p) => p.sections)) {
      if (s.button && !pages.has(s.button.to)) fail("Link buttons to template pages.")
      if (s.layout === "cards" && !s.items) fail("Add cards to the cards section.")
    }
  })
export type MarketTemplate = z.infer<typeof marketSchema>
export type Listing = { id: string; template: MarketTemplate }
export const marketId = /^community:[a-f0-9-]{36}$/
const pageId = (slug: string) => (slug === "home" ? "home" : "page-" + slug)
function responsive(b: Block, phone: Dict, tablet: Dict = {}) {
  b.styles.tablet = tablet
  b.styles.phone = phone
  return b
}
function contrast(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#101010" : "#ffffff"
}
// Construct a fresh native library from public content only. Never copy a workspace snapshot.
export function marketSite(t: MarketTemplate, brand = t.brand) {
  if (t.canvas) {
    const docs = structuredClone(t.canvas)
    docs.site.title = brand
    return docs
  }
  const docs = starter("Blank", brand)
  const heading = { modern: "Arial, sans-serif", editorial: "Georgia, serif", mono: "monospace" }[
    t.font
  ]
  Object.assign(docs.site.data, { ink: t.ink, paper: t.paper, accent: t.accent, heading })
  for (const [index, page] of t.pages.entries()) {
    const blocks = page.sections.map((s, i) => {
      const bg = t[s.tone],
        fg = s.tone === "paper" ? t.ink : s.tone === "ink" ? t.paper : contrast(bg)
      const hero = s.layout === "hero"
      const content: Block[] = []
      if (s.eyebrow)
        content.push(
          node(
            "Text",
            { text: s.eyebrow },
            { fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase" },
          ),
        )
      content.push(
        responsive(
          node(
            "Heading",
            { text: s.title, level: i ? "2" : "1" },
            {
              fontFamily: heading,
              fontSize: hero ? "80px" : "46px",
              lineHeight: "1.08",
              maxWidth: "18ch",
              fontWeight: "600",
            },
          ),
          { fontSize: hero ? "40px" : "30px" },
          { fontSize: hero ? "56px" : "36px" },
        ),
      )
      content.push(
        node(
          s.layout === "quote" ? "Quote" : "Text",
          { text: s.body },
          { maxWidth: "64ch", fontSize: "18px", lineHeight: "1.6" },
        ),
      )
      if (s.image)
        content.push(
          node(
            "Image",
            { src: "/images/templates/" + s.image + ".webp", alt: s.title },
            { width: "100%", maxHeight: "500px", objectFit: "cover" },
          ),
        )
      if (s.items)
        content.push(
          responsive(
            node(
              "Grid",
              {},
              {
                display: "grid",
                width: "100%",
                gap: "24px",
                gridTemplateColumns: "repeat(" + Math.min(s.items.length, 3) + ", minmax(0, 1fr))",
              },
              s.items.map((item) =>
                node(
                  "Stack",
                  {},
                  { padding: "24px 0", borderTop: "1px solid currentColor", gap: "12px" },
                  [
                    node("Heading", { text: item.title, level: "3" }, { fontSize: "24px" }),
                    node("Text", { text: item.body }),
                  ],
                ),
              ),
            ),
            { gridTemplateColumns: "1fr" },
            { gridTemplateColumns: "1fr 1fr" },
          ),
        )
      if (s.layout === "contact")
        content.push(node("Form", { text: "Send" }, { width: "100%", maxWidth: "540px" }))
      if (s.button)
        content.push(
          node(
            "Button",
            { text: s.button.label, link: pageId(s.button.to) },
            {
              background: fg,
              color: bg,
              padding: "14px 22px",
              borderRadius: "8px",
              width: "fit-content",
            },
          ),
        )
      return responsive(
        node(
          "Section",
          {},
          {
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "22px",
            background: bg,
            color: fg,
            padding: hero ? "108px 7%" : "72px 7%",
          },
          content,
          s.title,
        ),
        { padding: "44px 6%", gap: "16px" },
      )
    })
    const id = pageId(page.slug)
    docs[id] = doc(
      "page",
      page.title,
      blocks,
      { nav: "yes", order: String(index), description: page.sections[0].body.slice(0, 160) },
      id,
      index ? page.slug : "",
    )
  }
  validateRelease(docs)
  return docs
}

export function marketCover(t: MarketTemplate) {
  const first = t.pages[0].sections[0]
  if (!t.canvas)
    return {
      title: first.title,
      image: first.image && "/images/templates/" + first.image + ".webp",
    }
  const layers = walk(t.canvas.home.nodes)
  return {
    title: layers.find((b) => b.type === "Heading")?.p.text || t.name,
    image: layers.find((b) => b.type === "Image")?.p.src,
  }
}
