import { doc, node, type Block, type Dict, type Doc } from "./model"

const photos = {
  scarlet: "Scarlet running shoe on red",
  sneaker: "Caramel suede low top",
  runner: "Black leather court shoe",
  white: "Ivory trainer with orange accents",
  blue: "White leather sneaker on black",
  nike: "Lime running shoe",
  shoe: "Street styling with denim and trainers",
  pasta: "Basil farfalle and fresh tomatoes",
  tomato: "Penne in tomato sauce",
  dinner: "The dining room before service",
  wine: "A toast over dinner",
  pizza: "Pizza straight from the oven",
  table: "Plates arriving at the table",
  dough: "Ribbons of freshly cooked pasta",
  headphones: "Black headphones on vivid yellow",
  cream: "Purple skincare packaging",
  music: "Festival crowd at the front of the stage",
  team: "Designers gathered around a studio table",
  neon: "A collection of retro consoles in neon light",
  pulse: "Workflow analytics",
  sea: "White houses on the Santorini caldera at dusk",
  pool: "Pool terrace at blue hour",
  room: "Double room with a window seat",
  suite: "Warm wood suite with a private terrace",
  red: "Red streetwear against a teal sky",
  face: "Blue tailoring against the cathedral façade",
  sun: "Studio portrait in soft side light",
  style: "Fashion editorial with sunglasses and shopping bags",
  peak: "Alpine valley framed by pine trees",
  lake: "Boathouse on a still mountain lake",
  trail: "Hikers following a rocky mountain trail",
  camp: "Campfire in a pine forest",
}
type Photo = keyof typeof photos
export const photoURL = (key: Photo) =>
  "/images/templates/" + key + (key === "pulse" ? ".svg" : ".webp")

const label = (text: string) =>
  node(
    "Text",
    { text },
    { fontSize: "11px", letterSpacing: "1.7px", fontWeight: "600", textTransform: "uppercase" },
    [],
    "Label",
  )
const heading = (text: string, level = "2", style: Dict = {}) =>
  node("Heading", { text, level }, { lineHeight: "1", ...style }, [], text)
const copy = (text: string) =>
  node(
    "Text",
    { text },
    { maxWidth: "48ch", fontSize: "clamp(16px,1.5cqw,21px)", lineHeight: "1.55" },
  )
const link = (text: string, href: string, style: Dict = {}) =>
  node(
    "Button",
    { text, href },
    { fontSize: "14px", borderRadius: "40px", padding: "14px 24px", ...style },
    [],
    text,
  )
const image = (key: Photo, height: string, style: Dict = {}) =>
  node(
    "Image",
    { src: photoURL(key), alt: photos[key] },
    { height, width: "100%", objectFit: "cover", ...style },
    [],
    photos[key],
  )
const stack = (name: string, children: Block[], style: Dict = {}) =>
  node("Stack", {}, { gap: "22px", justifyContent: "center", ...style }, children, name)
function grid(name: string, children: Block[], columns = "1fr 1fr", style: Dict = {}) {
  const block = node(
    "Grid",
    {},
    { gridTemplateColumns: columns, gap: "4cqw", padding: "6% 5%", ...style },
    children,
    name,
  )
  block.styles.phone = { gridTemplateColumns: "1fr", gap: "28px", padding: "9% 5%" }
  return block
}
function feature(key: Photo, title: string, detail: string, text: string, action: Block) {
  return grid(title, [
    image(key, "clamp(300px,42cqw,650px)"),
    stack(title, [label(detail), heading(title), copy(text), action]),
  ])
}

function page(title: string, slug: string, nodes: Block[]) {
  return doc("page", title, nodes, { nav: "yes" }, slug, slug)
}
function intro(title: string, subtitle: string) {
  return stack(
    "Introduction",
    [label(subtitle), heading(title, "1", { fontSize: "clamp(48px,8cqw,132px)" })],
    { padding: "7% 5% 1%" },
  )
}
function contact(
  title: string,
  slug: string,
  headline: string,
  instructions: string,
  text: string,
  ...details: Block[]
) {
  return page(title, slug, [
    grid(
      "Enquiry",
      [
        stack("Invitation", [heading(headline, "1"), copy(instructions)]),
        node(
          "Form",
          { text },
          { padding: "8%", background: "#f5f4ed", color: "#242421", borderRadius: "16px" },
        ),
      ],
      "1fr 1fr",
      { minHeight: "45cqw" },
    ),
    ...details,
  ])
}

export { label, heading, copy, link, image, stack, grid, feature, page, intro, contact, type Photo }

export type SiteDesign = {
  theme: Dict
  home: Block[]
  pages: Doc[]
  products?: Doc[]
  productLayout?: Block[]
}
export function motion(block: Block, entrance: string, delay = 0, duration = 740) {
  Object.assign(block.p, {
    entrance,
    start: "In view",
    delay: String(delay),
    duration: String(duration),
  })
  return block
}
export function faq(items: string[][]) {
  return node(
    "Accordion",
    {},
    {},
    items.map(([name, text]) => stack(name, [copy(text)], { padding: "18px 0 0" })),
  )
}

// A compact editorial section for schedules, services and practical details.
export function columns(name: string, items: [string, string, string][], style: Dict = {}) {
  return grid(
    name,
    items.map(([tag, title, text], i) =>
      motion(
        stack(
          title,
          [label(tag), heading(title, "3", { fontSize: "clamp(25px,2.7cqw,42px)" }), copy(text)],
          {
            justifyContent: "flex-start",
            borderTop: "1px solid #88888860",
            padding: "22px 0 0",
            gap: "14px",
          },
        ),
        "Rise",
        90 * i,
      ),
    ),
    "repeat(" + items.length + ",minmax(0,1fr))",
    style,
  )
}

export function answers(title: string, items: string[][]) {
  return grid(title, [heading(title), faq(items)], "2fr 3fr", { borderTop: "1px solid #88888855" })
}

export function invitation(title: string, text: string, action: Block, style: Dict = {}) {
  return stack(title, [heading(title), copy(text), action], {
    alignItems: "center",
    textAlign: "center",
    padding: "7% 5%",
    ...style,
  })
}

// Presentation hooks belong to the block, so they follow it when it moves in the editor.
export function composition(name: string, block: Block) {
  block.p.composition = name
  return block
}
