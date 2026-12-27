import {
  node as n,
  doc,
  uid,
  type Library,
  type Doc,
  walk,
  type Type,
  type Block,
  type Dict,
  type Kind,
} from "./model"
import { articleIndex } from "./blog"
import { expandClassic } from "./classicContent"
import { portfolio } from "./showcase"
import { fullSite, recommended } from "./fullSites"
export const starters = [
  ...recommended.map((entry) => entry.name),
  "Studio",
  "Blog",
  "Business",
  "Portfolio",
  "Landing",
  "Directory",
  "Store",
  "Blank",
]
export const cover = "/images/milos.svg",
  harbour = "/images/harbour.svg",
  notebook = "/images/journal.svg"
const storyStyle = {
  maxWidth: "720px",
  margin: "0 auto",
  padding: "32px 6%",
  fontFamily: "Georgia, serif",
  fontSize: "19px",
  lineHeight: "1.6",
}
const intro = {
  padding: "7% 8%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: "20px",
}
export function hero(title: string, sub: string, image = cover) {
  const h = n(
    "Grid",
    {},
    { background: "#f9f3e5", gridTemplateColumns: "1fr 1fr", gap: "0px" },
    [
      n(
        "Stack",
        {},
        intro,
        [
          n(
            "Text",
            { text: "GREECE   /   ISLAND GUIDE" },
            {
              fontSize: "11px",
              color: "#b33611",
              fontWeight: "700",
              letterSpacing: "2px",
              textTransform: "uppercase",
            },
            [],
            "Category",
            title ? {} : { text: "category" },
          ),
          n(
            "Heading",
            { text: title, level: "1" },
            {
              fontSize: "clamp(34px, 6cqw, 88px)",
              lineHeight: "1.02",
              fontFamily: "var(--heading)",
              letterSpacing: "-0.055em",
            },
            [],
            "Headline",
            title ? {} : { text: "title" },
          ),
          n(
            "Text",
            { text: sub },
            { fontSize: "15px", lineHeight: "1.5" },
            [],
            "Byline",
            title ? {} : { text: "author" },
          ),
        ],
        "Introduction",
      ),
      n(
        "Image",
        { src: image, alt: title },
        { height: "100%", minHeight: "260px", aspectRatio: "1.18", objectFit: "cover" },
        [],
        "Cover art",
        title ? {} : { src: "cover", alt: "title" },
      ),
    ],
    "Cover",
  )
  h.styles.phone = { gridTemplateColumns: "1fr" }
  h.children[1].styles.phone = { order: "-1", minHeight: "0px", aspectRatio: "1.8" }
  return h
}
export function listing(source = "article") {
  const block = n(
    "Collection",
    { source, limit: "6", search: "yes", sort: "Newest" },
    { padding: "5%" },
    [
      n(
        "Stack",
        {},
        { gap: "12px" },
        [
          n(
            "Image",
            { src: source === "product" ? "" : cover },
            { aspectRatio: "1.6", objectFit: "cover", borderRadius: "8px" },
            [],
            "Thumbnail",
            { src: "cover", alt: "title", href: "url" },
          ),
          n("Heading", { level: "3" }, { fontSize: "28px" }, [], "Title", {
            text: "title",
            href: "url",
          }),
          n("Text", {}, {}, [], "Summary", { text: "excerpt" }),
          n("Button", { text: "View →" }, { alignSelf: "flex-start" }, [], "Open", { href: "url" }),
        ],
        "Card",
      ),
    ],
    "Results",
  )
  if (source === "article") {
    const card = block.children[0].children
    card[0].bind.alt = "coverAlt"
    card[0].p.when = "cover"
    card.splice(
      1,
      0,
      n("Text", {}, { fontSize: "13px", opacity: "0.74" }, [], "Byline", { text: "postMeta" }),
    )
    card.at(-1)!.p.text = "Read article →"
    block.p.empty = "No articles found."
  }
  if (source === "product") {
    block.name = "Product grid"
    block.p.empty = "No products available yet."
    block.children[0].children.splice(
      3,
      0,
      n("Text", {}, { fontSize: "18px", fontWeight: "600" }, [], "Price", {
        text: "formattedPrice",
      }),
    )
  }
  return block
}

export function ensureBlog(docs: Library) {
  const existing = articleIndex(docs)
  if (existing) return existing
  const blog = doc(
    "page",
    "Blog",
    [
      n(
        "Heading",
        { text: "Blog", level: "1" },
        { padding: "6% 5% 0", fontFamily: "var(--heading)", fontSize: "clamp(36px,6cqw,76px)" },
      ),
      listing(),
    ],
    { nav: "yes", blogIndex: "yes" },
  )
  let suffix = 1
  while (Object.values(docs).some((d) => d.kind === "page" && d.slug === blog.slug))
    blog.slug = "blog-" + ++suffix
  docs[blog.id] = blog
  return blog
}
export function storePages(docs: Library) {
  const page = (slug: string) =>
    Object.values(docs).find((x) => x.kind === "page" && x.slug === slug)
  let cart = page("cart")
  if (!cart) {
    cart = doc("page", "Cart", [], { nav: "yes" })
    docs[cart.id] = cart
  }
  if (!walk(cart.nodes).some((b) => b.type === "Cart")) cart.nodes.push(n("Cart"))
  let shop =
    page("shop") ||
    Object.values(docs).find(
      (x) =>
        x.kind === "page" &&
        walk(x.nodes).some((b) => b.type === "Collection" && b.p.source === "product"),
    )
  if (!shop) {
    shop = doc("page", "Shop", [], { nav: "yes" })
    docs[shop.id] = shop
  }
  if (!walk(shop.nodes).some((b) => b.type === "Collection" && b.p.source === "product"))
    shop.nodes.push(listing("product"))
  return { shop, cart }
}

export function productCard(product: Doc) {
  const card = listing("product").children[0]
  card.name = product.title
  card.styles.desktop = {
    ...card.styles.desktop,
    padding: "24px",
    width: "100%",
    maxWidth: "560px",
    margin: "auto",
  }
  card.children = card.children.slice(0, 3)
  card.children.push(n("Buy", {}, { padding: "0" }, [], "Add to cart"))
  for (const block of card.children) block.p.record = product.id
  return card
}
export function makeBlock(type: Type): Block {
  switch (type) {
    case "Collection":
      return listing()
    case "Section":
      return n(type, {}, { padding: "6%" }, [makeBlock("Heading"), makeBlock("Text")])
    case "Grid":
      return n(type, {}, {}, [makeBlock("Text"), makeBlock("Text")])
    case "Stack":
      return n(type, {}, {}, [makeBlock("Text")])
    case "Image":
      return n(type, { src: cover, alt: "Milos" })
    case "Gallery":
      return n(type, {}, { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }, [
        makeBlock("Image"),
        n("Image", { src: "/images/harbour.svg", alt: "Harbour" }),
      ])
    case "Shortcode":
      return n(type, { text: "[title]" })
    case "Component":
      return n(type, { component: "Newsletter", version: "1", properties: '{"label":"Subscribe"}' })
    case "Audio":
    case "Video":
      return n(type, { src: "", alt: "Video" })
    case "Heading":
      return n(type, { text: "New heading", level: "2" })
    case "List":
      return n(type, { text: "First item\nSecond item" })
    case "Table":
      return n(type, { text: "Name | Description\nMilos | Greece" })
    case "Quote":
      return n(type, { text: "A few words to remember." })
    case "Button":
      return n(type, { text: "Learn more", href: "/" })
    case "Form":
      return n(type, { text: "Send message" })
    case "Tabs":
    case "Slider":
    case "Accordion":
    case "Popup":
      return n(type, { text: "Open" }, {}, [
        n("Section", {}, {}, [makeBlock("Text")], "First panel"),
        ...(type === "Popup" ? [] : [n("Section", {}, {}, [makeBlock("Text")], "Second panel")]),
      ])
    case "Text":
      return n(type, { text: "Write something…" })
    default:
      return n(type)
  }
}
export function newDoc(kind: Kind, title: string, collection = "") {
  const d = doc(kind, title)
  d.data.date = new Date().toISOString()
  if (kind === "article") {
    d.data.template = "articleTemplate"
    d.nodes = [n("Text", { text: "" })]
  }
  if (kind === "product") {
    d.data = {
      ...d.data,
      price: "2500",
      variants: "Standard",
      digital: "no",
      template: "productTemplate",
    }
    d.nodes = [n("Text", { text: "Product details" }, storyStyle)]
  }
  if (kind === "item") {
    d.data.collection = collection
    d.nodes = [hero("", "")]
  }
  if (kind === "collection") {
    d.nodes = [listing(d.id)]
    d.fields = [{ id: uid(), name: "Location", type: "text" }]
  }
  if (kind === "template") d.nodes = [hero("", ""), n("Body")]
  if (kind === "widget") d.nodes = [makeBlock("Section")]
  return d
}
export function starter(type: string, brand: string): Library {
  const site = doc(
    "site",
    brand,
    [],
    {
      type,
      ink: "#143330",
      paper: "#ffffff",
      accent: "#18594f",
      heading: "Georgia, serif",
      font: "Arial, sans-serif",
      currency: "EUR",
      vat: "0",
      shipping: "GR 500\nEU 1200",
    },
    "site",
  )
  const palettes: Record<string, string[]> = {
    Store: ["#302821", "#faf8f3", "#674422"],
    Business: ["#17314f", "#fcfbf7", "#1b5388"],
    Portfolio: ["#1b2549", "#f4f4ff", "#2c3999"],
    Landing: ["#472c28", "#fff8ee", "#b54128"],
    Directory: ["#102d44", "#f7fbfa", "#136771"],
  }
  if (palettes[type]) {
    const [ink, paper, accent] = palettes[type]
    Object.assign(site.data, {
      ink,
      paper,
      accent,
      heading: ["Portfolio", "Directory", "Business"].includes(type)
        ? "Arial, sans-serif"
        : "Georgia, serif",
    })
  }
  const header = doc(
    "widget",
    "Header",
    [n("Navigation", { text: brand }, { padding: "16px 5%" })],
    {},
    "header",
  )
  const footer = doc(
    "widget",
    "Footer",
    [
      n(
        "Text",
        { text: "© " + brand },
        { padding: "36px 5%", borderTop: "1px solid #ddd", fontSize: "14px" },
      ),
    ],
    {},
    "footer",
  )
  const template = doc(
    "template",
    "Article template",
    [
      hero("", ""),
      n("Body"),
      n("Heading", { text: "Related stories" }, { padding: "4% 5% 0" }),
      listing(),
    ],
    {},
    "articleTemplate",
  )
  template.nodes[3].p.search = "no"
  const intro = template.nodes[0].children[0]
  intro.children[0].p.text = ""
  intro.children[2].bind.text = "postMeta"
  template.nodes[0].children[1].bind.alt = "coverAlt"
  template.nodes[0].children[1].p.when = "cover"
  const product = doc(
    "template",
    "Product template",
    [hero("", ""), n("Buy"), n("Body")],
    {},
    "productTemplate",
  )
  product.nodes[0].children[1].p.src = ""
  product.nodes[0].children[0].children[0].p.text = "SHOP"
  product.nodes[0].children[0].children[2].bind.text = "excerpt"
  const page = (name: string, slug: string, nodes: Block[], order = 0) =>
    doc("page", name, nodes, { nav: "yes", order: String(order) }, slug || "home", slug)
  const home = page("Home", "", [])
  const out: Library = {
    site,
    header,
    footer,
    home,
    articleTemplate: template,
    productTemplate: product,
  }
  const entry = recommended.find((item) => item.name === type)
  if (entry) return fullSite(out, entry, listing)
  if (type === "Studio") {
    out.journal = doc(
      "page",
      "Journal",
      [
        n("Text", { text: brand, href: "/" }, { padding: "32px 5%", fontWeight: "600" }),
        n("Heading", { text: "Journal", level: "1" }, { padding: "24px 5%", fontSize: "52px" }),
        listing(),
      ],
      { nav: "yes" },
      "journal",
      "journal",
    )
    return expandClassic(portfolio(out, brand), type)
  }
  const add = (...docs: ReturnType<typeof doc>[]) => docs.forEach((d) => (out[d.id] = d))
  const about = page(
    "About",
    "about",
    [
      hero("Based in the Cyclades", "An independent team working across the islands."),
      n(
        "Text",
        { text: "Our studio is open Monday to Friday, overlooking the harbour in Adamas." },
        storyStyle,
      ),
    ],
    3,
  )
  const contact = page(
    "Contact",
    "contact",
    [n("Heading", { text: "Get in touch" }, { padding: "6% 6% 0" }), makeBlock("Form")],
    4,
  )
  const head = (title: string, subtitle: string, tag: string) => {
    const h = hero(
      title,
      subtitle,
      type === "Store" ? notebook : type === "Business" || type === "Directory" ? harbour : cover,
    )
    if (palettes[type]) {
      h.styles.desktop!.background =
        type === "Portfolio"
          ? "#dcdfff"
          : type === "Landing"
            ? "#ffe9d0"
            : type === "Business"
              ? "#e4f0f3"
              : "var(--paper)"
      h.children[0].children[0].styles.desktop!.color = "var(--accent)"
      h.children[0].children[1].styles.desktop!.fontWeight =
        type === "Business" || type === "Portfolio" ? "700" : "400"
    }
    h.children[0].children[0].p.text = tag
    return h
  }
  if (type === "Blog") {
    home.nodes = [
      head(
        "Notes from the islands",
        "Field guides, interviews and slow journeys in Greece.",
        "THE JOURNAL",
      ),
      listing(),
    ]
    const story = newDoc("article", "The quiet side of Milos after summer")
    story.id = "milos"
    story.slug = "milos"
    story.data = {
      ...story.data,
      category: "Greece   /   Island guide",
      author: "By Elena Costa",
      cover,
      excerpt: "A late ferry and a walk to Klima.",
    }
    story.nodes = [
      n(
        "Text",
        {
          text: "By October, the last ferries leave before sunset. The road to Klima winds past olive groves and ends at a row of blue doors, just a step from the water.",
        },
        storyStyle,
      ),
      n(
        "Heading",
        { text: "Along the western shore" },
        { ...storyStyle, padding: "0 6%", fontSize: "34px", lineHeight: "1.15" },
      ),
      n(
        "Text",
        {
          text: "We started at the harbor in Adamantas. From there, it was a short ride to the fishing village, with time for coffee along the way.",
        },
        storyStyle,
      ),
    ]
    const second = newDoc("article", "A morning in Pollonia")
    second.data = {
      ...second.data,
      category: "Greece",
      author: "By Elena Costa",
      cover: harbour,
      excerpt: "Coffee and a walk to the fishing boats.",
    }
    second.nodes = [
      n(
        "Text",
        {
          text: "Before the village wakes up, the bakers open their doors. Follow the smell of sesame bread to the little square above the beach.",
        },
        storyStyle,
      ),
    ]
    add(story, second, page("Journal", "journal", [listing()], 1), about)
  } else if (type === "Directory" || type === "Portfolio") {
    const isDir = type === "Directory"
    const list = newDoc("collection", isDir ? "Places" : "Projects")
    list.data.nav = "yes"
    for (const [i, title] of (isDir
      ? ["Klima harbour", "Adamas market"]
      : ["Island identity", "Harbour illustrations"]
    ).entries()) {
      const item = newDoc("item", title, list.id)
      item.data = {
        ...item.data,
        cover: i ? harbour : cover,
        category: isDir ? "Destinations" : "Design",
        excerpt: i ? "Adamas" : "Klima",
        [list.fields[0].id]: i ? "Adamas" : "Klima",
      }
      item.nodes[0].children[0].children[2].bind.text = "excerpt"
      add(item)
    }
    home.nodes = [
      head(
        isDir ? "Explore Milos" : "Selected work",
        isDir
          ? "An independent guide to local places."
          : "Illustration and visual identities from Greece.",
        list.title,
      ),
      listing(list.id),
    ]
    add(list, about, contact)
  } else if (type === "Store") {
    const book = newDoc("product", "Milos travel journal")
    book.data = {
      ...book.data,
      cover: notebook,
      variants: "Sand\nOcean",
      excerpt: "A linen-bound notebook for the road.",
    }
    home.nodes = [
      head("The island shop", "Small editions from our studio.", "NEW COLLECTION"),
      listing("product"),
    ]
    const print = newDoc("product", "Harbour art print")
    print.data = {
      ...print.data,
      cover: harbour,
      price: "3500",
      variants: "A4\nA3",
      excerpt: "A numbered print on uncoated paper.",
    }
    add(
      book,
      print,
      page("Shop", "shop", [listing("product")], 1),
      page("Cart", "cart", [n("Cart")], 2),
      contact,
    )
  } else if (type !== "Blank") {
    const landing = type === "Landing"
    const h = head(
      landing ? "A weekend in Milos" : "Private island tours",
      landing ? "Join our next guided retreat." : "Plan your own route along the coast.",
      landing ? "RETREATS" : "MILOS / GREECE",
    )
    h.children[0].children.push(
      n("Button", { text: "Request a place", href: landing ? "#contact" : "/contact" }),
    )
    home.nodes = [h, makeBlock("Accordion")]
    home.nodes[1].children.forEach((c, i) => {
      c.name = i ? "What to bring" : "What’s included"
      c.children[0].p.text = i
        ? "Bring walking shoes and a light jacket."
        : "Local guides and transfers from Adamas."
    })
    if (landing) home.nodes.push(makeBlock("Form"))
    else
      add(
        about,
        contact,
        page(
          "Services",
          "services",
          [
            head(
              "Guided walks",
              "Half-day and full-day excursions for groups of up to six.",
              "SERVICES",
            ),
            makeBlock("Form"),
          ],
          1,
        ),
      )
  }
  if (type === "Landing") {
    Object.assign(site.data, {
      paper: "#090b0f",
      ink: "#ffffff",
      font: "Arial, sans-serif",
      heading: "Arial, sans-serif",
      accent: "#367bc2",
    })
    const scene = n(
      "Image",
      { src: "/assets/prototype/summit.svg", alt: "Dawn over the mountains" },
      {
        position: "absolute",
        width: "100%",
        height: "100%",
        top: "0",
        left: "0",
        objectFit: "cover",
      },
      [],
      "Background",
    )
    const headline = n(
      "Heading",
      { text: "Beyond the coast.", level: "1" },
      { fontSize: "90px", fontWeight: "600", letterSpacing: "-4px", lineHeight: "1" },
      [],
      "Title",
    )
    headline.styles.phone = { fontSize: "52px", letterSpacing: "-2px" }
    const hero = n(
      "Section",
      {},
      {
        minHeight: "650px",
        padding: "60px 9%",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        color: "#ffffff",
        overflow: "hidden",
      },
      [
        scene,
        headline,
        n(
          "Text",
          { text: "A guided weekend on the volcanic trails of Milos." },
          { fontSize: "20px" },
        ),
        n(
          "Button",
          { text: "Request a place", href: "#contact" },
          {
            background: "#ffffff",
            color: "#101317",
            borderRadius: "7px",
            fontWeight: "600",
            margin: "12px 0",
          },
        ),
      ],
      "Hero",
    )
    hero.styles.phone = { minHeight: "480px" }
    home.nodes.unshift(hero)
    home.nodes.splice(
      1,
      1,
      n(
        "Heading",
        {
          text: "Two days on foot, from the first light on the ridges to an evening swim at the harbour.",
        },
        {
          fontSize: "clamp(28px, 4cqw, 54px)",
          fontWeight: "600",
          lineHeight: "1.1",
          letterSpacing: "-1px",
          padding: "8% 6%",
        },
        [],
        "About",
      ),
    )
  }
  if (home.nodes[0]?.name === "Cover") home.nodes[0].name = "Hero"
  return expandClassic(out, type)
}
