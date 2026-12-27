import { node as n, type Block, type Dict } from "./model"

const text = (text: string, style: Dict = {}, name = "Copy") =>
  n("Text", { text }, { fontSize: "16px", lineHeight: "1.45", ...style }, [], name)
const tag = (s: string) =>
  text(
    s,
    { fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1.5px" },
    "Label",
  )
const title = (text: string, size = 56, serif = false) =>
  n(
    "Heading",
    { text, level: "2" },
    {
      fontFamily: serif ? "Georgia, serif" : "Arial, sans-serif",
      fontWeight: serif ? "400" : "700",
      fontSize: "clamp(" + Math.min(size, 32) + "px, " + size / 10 + "cqw, " + size + "px)",
      letterSpacing: "-0.045em",
      lineHeight: "1.05",
    },
    [],
    "Title",
  )
const photo = (file: string, alt: string, height = 260, radius = 10) =>
  n(
    "Image",
    { src: "/images/templates/" + file + ".webp", alt },
    { width: "100%", height: height + "px", objectFit: "cover", borderRadius: radius + "px" },
    [],
    "Photo",
  )
const stack = (children: Block[], style: Dict = {}, name = "Group") =>
  n(
    "Stack",
    {},
    {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      justifyContent: "center",
      minWidth: "0",
      ...style,
    },
    children,
    name,
  )
function grid(children: Block[], cols = children.length, gap = 20) {
  const row = n(
    "Grid",
    {},
    {
      display: "grid",
      gridTemplateColumns: "repeat(" + cols + ", minmax(0, 1fr))",
      gap: gap + "px",
    },
    children,
    "Columns",
  )
  row.styles.phone = { gridTemplateColumns: "1fr" }
  if (cols > 3) row.styles.tablet = { gridTemplateColumns: "1fr 1fr" }
  return row
}
const cta = (label: string, bg = "#19191c", color = "#fff") =>
  n(
    "Button",
    { text: label, href: "mailto:hello@example.com" },
    {
      background: bg,
      color,
      borderRadius: "40px",
      width: "fit-content",
      padding: "13px 22px",
      fontWeight: "600",
      fontSize: "15px",
    },
    [],
    "Action",
  )
const center = { textAlign: "center", alignItems: "center" }
const card = { padding: "clamp(18px, 3cqw, 38px)", borderRadius: "16px" }
const line = { borderTop: "1px solid currentColor", padding: "20px 0" }
const ui = (group: string, label: string, bg: string, color: string, make: () => Block[]) => ({
  group,
  key: "ui:" + label,
  label,
  make: () =>
    n(
      "Section",
      {},
      {
        background: bg,
        color,
        padding: "clamp(32px, 6cqw, 90px) 6%",
        gap: "28px",
        fontFamily: "Arial, sans-serif",
      },
      make(),
      label,
    ),
})
const ink = "#15171b",
  ivory = "#f5f2ea",
  lime = "#dbff67",
  blue = "#243cf2"
const services = ["Strategy", "Art direction", "Development"]
const details = [
  "Positioning, naming and a clear voice.",
  "Identities and campaigns across print and digital.",
  "Fast, accessible websites built around your content.",
]
const scenes = ["lake", "peak", "trail", "camp"]
const places = ["Still water", "Above the ridge", "The long way", "After dark"]
const faq = [
  "How do we get started?",
  "How long does a project take?",
  "Can we work remotely?",
  "What happens after launch?",
]
const answers = [
  "Send a brief and we’ll arrange a call to discuss your goals.",
  "Most projects take four to eight weeks, depending on scope.",
  "Yes. We share work online and meet for weekly reviews.",
  "You get a handover session and a month of support.",
]
const questions = (count = 4) =>
  n(
    "Accordion",
    {},
    {},
    faq.slice(0, count).map((q, i) => text(answers[i], { padding: "14px 0" }, q)),
    "Questions",
  )
const metric = ["12 years", "34 cities", "86 projects"]
const plans = ["Starter", "Studio", "Agency"]
const price = ["€19", "€49", "€99"]
const quote = "They took a rough idea and turned it into something that feels unmistakably ours."
export const uiSections = [
  ui("Heroes", "Alpine retreat", ivory, ink, () => [
    grid([
      stack([
        tag("North • 46° N"),
        title("A slower kind of escape.", 70, true),
        text("Private cabins on the edge of the forest."),
        cta("Plan a stay"),
      ]),
      photo("lake", "Mountain lake", 420, 2),
    ]),
  ]),
  ui("Heroes", "Type studio", lime, ink, () => [
    tag("Independent design office"),
    title("Make it matter.", 114),
    grid([
      text("Brand systems for people building a different future."),
      stack([cta("Start a project ↗")], { alignItems: "flex-end" }),
    ]),
  ]),
  ui("Heroes", "Sound launch", "#121215", "#fff", () => [
    grid([
      photo("headphones", "Headphones", 370),
      stack(
        [tag("Series 02"), title("Closer to the sound.", 68), cta("Join the waitlist", lime, ink)],
        { padding: "4%" },
      ),
    ]),
  ]),
  ui("Heroes", "Editorial masthead", "#fff", ink, () => [
    stack([tag("Volume 04   /   Field journal"), title("Outside, together.", 78, true)], center),
    photo("trail", "Trail", 300, 0),
  ]),
  ui("Features", "Service cards", "#eeeef3", ink, () => [
    title("What we do", 46),
    grid(
      services.map((s, i) =>
        stack(
          [tag("0" + (i + 1)), title(s, 26), text(details[i])],
          {
            ...card,
            background: i === 1 ? blue : "#fff",
            color: i === 1 ? "white" : ink,
            justifyContent: "flex-start",
          },
          s,
        ),
      ),
    ),
  ]),
  ui("Features", "Capabilities index", ink, "#fff", () => [
    tag("Expertise"),
    ...services.map((s, i) =>
      stack([grid([tag("/ 0" + (i + 1)), title(s, 30), text(details[i])])], line, s),
    ),
  ]),
  ui("Features", "Three steps", "#f7ece4", "#692719", () => [
    title("From brief to launch", 50, true),
    grid(
      ["Discover", "Design", "Deliver"].map((s, i) =>
        stack([title("0" + (i + 1), 66, true), title(s, 24), text(details[i])], line, s),
      ),
    ),
  ]),
  ui("Features", "Studio story", "#e2e8de", "#193728", () => [
    grid([
      photo("team", "The team", 340),
      stack(
        [
          title("Small team. Shared purpose.", 46, true),
          text(
            "Our designers and engineers work side by side from the first sketch to the final release.",
          ),
          cta("Meet us", "#193728"),
        ],
        { padding: "6%" },
      ),
    ]),
  ]),
  ui("Galleries", "Travel stories", "#fff", ink, () => [
    title("Field notes", 44, true),
    grid(
      scenes
        .slice(0, 3)
        .map((s, i) => stack([photo(s, places[i]), title(places[i], 25, true)], {}, places[i])),
    ),
  ]),
  ui("Galleries", "Photo mosaic", ink, "white", () => [
    grid(
      [
        photo("suite", "Suite", 410),
        stack([photo("room", "Interior", 197), photo("pool", "Pool", 197)]),
      ],
      2,
      16,
    ),
  ]),
  ui("Galleries", "Film strip", "#ece9df", ink, () => [
    tag("On the road   /   01 – 04"),
    grid(
      scenes.map((s, i) => photo(s, places[i], 240, 0)),
      4,
      6,
    ),
  ]),
  ui("Galleries", "Restaurant menu", "#401d1a", ivory, () => [
    grid(
      ["pasta", "pizza"].map((s, i) =>
        stack([
          photo(s, s, 245, 0),
          title(i ? "Wood-fired pizza" : "Handmade pasta", 34, true),
          text(i ? "Basil, tomato, fresh mozzarella · €16" : "Sage, brown butter, pecorino · €18"),
        ]),
      ),
    ),
  ]),
  ui("Pricing", "Plan comparison", "#eff1f8", ink, () => [
    title("Choose a plan", 44),
    grid(
      plans.map((s, i) =>
        stack(
          [
            tag(s),
            title(price[i], 46),
            text("Per month · " + [1, 5, 20][i] + " seats"),
            cta("Request plan", i === 1 ? "white" : ink, i === 1 ? ink : "white"),
          ],
          { ...card, background: i === 1 ? blue : "white", color: i === 1 ? "white" : ink },
          s,
        ),
      ),
    ),
  ]),
  ui("Pricing", "Single membership", ink, "white", () => [
    grid([
      stack([tag("Membership"), title("One pass. Every class.", 52)]),
      stack(
        [title("€45 / mo", 42), text("Unlimited sessions. Cancel anytime."), cta("Enquire now")],
        { ...card, background: lime, color: ink },
      ),
    ]),
  ]),
  ui("Pricing", "Rate sheet", ivory, ink, () => [
    title("Packages", 48, true),
    ...plans.map((s, i) =>
      stack(
        [
          grid([
            title(s, 26),
            text(["One person", "Small teams", "Multiple teams"][i]),
            title(price[i] + " / mo", 24),
          ]),
        ],
        line,
        s,
      ),
    ),
  ]),
  ui("Pricing", "Day passes", "#f3dfcf", "#391810", () => [
    grid(
      ["Half day", "Full day"].map((s, i) =>
        stack(
          [
            tag(s),
            title(i ? "€75" : "€40", 66, true),
            text(i ? "Eight hours of studio time" : "Four hours of studio time"),
            cta("Book by email"),
          ],
          { ...card, ...center, background: i ? "#ffab80" : "#fff7ec" },
          s,
        ),
      ),
    ),
  ]),
  ui("Social proof", "Customer quote", blue, "white", () => [
    stack([title("“" + quote + "”", 48, true), tag("Sam Lee   /   Founder")], {
      ...center,
      maxWidth: "820px",
      margin: "auto",
    }),
  ]),
  ui("Social proof", "Portrait review", ivory, ink, () => [
    grid([
      photo("face", "Portrait", 330),
      stack(
        [
          tag("Client stories"),
          title("“" + quote + "”", 32, true),
          text("Alex Reed, studio director"),
        ],
        { padding: "4%" },
      ),
    ]),
  ]),
  ui("Social proof", "By the numbers", ink, lime, () => [
    grid(
      metric.map((s, i) =>
        stack([title(s, 42), text(["In practice", "Around the world", "Delivered"][i])], center, s),
      ),
    ),
  ]),
  ui("Social proof", "Partner wall", "#fafafa", ink, () => [
    stack([tag("Our partners")], center),
    grid(
      ["Orbit", "Forma", "Method", "Nord"].map((s, i) =>
        stack([title(s, 32, !!(i % 2))], center, s),
      ),
    ),
  ]),
  ui("FAQ", "Accordion", "#fff", ink, () => [title("Common questions", 44), questions()]),
  ui("FAQ", "Support split", "#e6eeff", "#142954", () => [
    grid([
      stack([title("Need help?", 54), cta("Ask a question", blue)], {
        justifyContent: "flex-start",
      }),
      questions(),
    ]),
  ]),
  ui("FAQ", "Answer cards", "#eff1eb", "#1d382b", () => [
    grid(
      faq.map((s, i) =>
        stack([title(s, 23, true), text(answers[i])], { ...card, background: "white" }, s),
      ),
      2,
    ),
  ]),
  ui("FAQ", "Quick answers", "#222126", ivory, () => [
    tag("Good to know"),
    ...faq.slice(0, 3).map((s, i) => stack([grid([title(s, 24), text(answers[i])])], line, s)),
  ]),
  ui("Contact", "Project enquiry", blue, "white", () => [
    stack([title("Let’s work together.", 62), cta("Get in touch ↗", "white", ink)], center),
  ]),
  ui("Contact", "Visit the studio", "#f7f4ed", ink, () => [
    grid([
      stack([
        tag("Athens studio"),
        title("Come by.", 60, true),
        text("12 Garden Street, Athens\nMonday – Friday · 10:00 – 18:00"),
        cta("Arrange a visit"),
      ]),
      photo("room", "Studio", 300),
    ]),
  ]),
  ui("Contact", "Launch banner", lime, ink, () => [
    grid([title("Ready for launch?", 40), stack([cta("Talk to us")], { alignItems: "flex-end" })]),
  ]),
  ui("Contact", "Minimal footer", ink, ivory, () => [
    title("Studio North", 70, true),
    grid([text("© Studio North"), text("Athens • Greece"), cta("Contact us", ivory, ink)]),
  ]),
]
