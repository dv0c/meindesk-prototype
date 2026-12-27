import { node } from "./model"
import {
  columns,
  invitation,
  composition,
  label,
  heading,
  copy,
  link,
  image,
  stack,
  grid,
  page,
  faq,
  motion,
  type Photo,
  type SiteDesign,
} from "./siteBlocks"

const ink = "#151513",
  lemon = "#faff45",
  lilac = "#c3a9ff"
const projects: {
  slug: string
  title: string
  photo: Photo
  type: string
  brief: string
  idea: string
  delivery: string
  tone: string
}[] = [
  {
    slug: "mono",
    title: "Mono Audio",
    photo: "headphones",
    type: "Identity + packaging",
    brief:
      "A headphone maker needed customers to hear the difference between three models before trying them on.",
    idea: "Each model got a colour and a waveform drawn from a different instrument. We printed the pattern across the box seams so a stack of boxes forms one continuous score.",
    delivery:
      "Naming, a three-colour identity, six packaging formats and an in-store listening guide.",
    tone: lemon,
  },
  {
    slug: "afterhours",
    title: "After Hours",
    photo: "music",
    type: "Festival campaign",
    brief:
      "A night festival was moving into four venues. Visitors needed to find the next stage on foot, often in the dark.",
    idea: "We turned the city grid into a set of giant luminous arrows. Each stage got its own pattern, carried from the first poster to the last wristband.",
    delivery: "Street posters, stage projections, a pocket map, ticketing pages and launch films.",
    tone: "#ff795c",
  },
  {
    slug: "soft",
    title: "Soft Index",
    photo: "cream",
    type: "Art direction + digital",
    brief:
      "A skincare lab wanted an online shop that explained texture as clearly as its retail testers.",
    idea: "We put the product and a single swipe of cream on the same plane. Shifting the light across the surface made the difference between a gel and a balm immediately visible.",
    delivery: "Still life photography, a texture library, product pages and a retail display kit.",
    tone: lilac,
  },
]
function button(text: string, href: string) {
  const b = link(text + "   ↗", href, {
    background: ink,
    color: "#fff",
    borderRadius: "0",
    textTransform: "uppercase",
    fontWeight: "700",
  })
  b.p.hover = "Lift"
  return b
}
const big = (text: string, level = "1") =>
  motion(
    heading(text, level, {
      fontSize: "clamp(54px,10.5cqw,170px)",
      fontWeight: "900",
      letterSpacing: "-0.085em",
      lineHeight: "0.92",
    }),
    "Draw",
    70,
  )
const poster = (text: string, tag: string, tone = lemon) =>
  stack("Poster", [label(tag), big(text)], { background: tone, color: ink, padding: "6% 4%" })
function tile(project: (typeof projects)[number], i: number) {
  const photo = image(project.photo, "clamp(300px,38cqw,690px)")
  Object.assign(photo.p, { href: "/" + project.slug, hover: "Grow", duration: "500" })
  return motion(
    stack(
      project.title,
      [
        stack("Frame", [photo], { overflow: "hidden" }),
        label("0" + (i + 1) + "   /   " + project.type),
        heading(project.title),
        button("Case study", "/" + project.slug),
      ],
      { gap: "15px" },
    ),
    "Curtain",
    i * 90,
  )
}
const invite = () =>
  stack(
    "Invitation",
    [
      label("Open for commissions"),
      big("Have a brief?", "2"),
      button("Start a project", "/contact"),
    ],
    { background: lilac, color: ink, padding: "7% 5%" },
  )
const process = () =>
  grid("How we work", [
    heading("Three acts."),
    stack("Process", [
      label("01   /   Listen"),
      copy("We spend the first week interviewing the people who make, sell and use your product."),
      label("02   /   Make"),
      copy("Two creative directions, tested on the smallest and largest formats you need."),
      label("03   /   Hand over"),
      copy("Your team gets the working files, a practical playbook and a live walkthrough."),
    ]),
  ])
export function offset(): SiteDesign {
  const expertise = () =>
    columns(
      "Studio disciplines",
      [
        [
          "01   /   Direction",
          "Before the sketch",
          "Interviews, audience mapping and a positioning workshop. We agree what the work needs to change before we draw it.",
        ],
        [
          "02   /   Design",
          "On the wall",
          "A typographic system, a colour palette and working prototypes tested at poster scale and on a phone.",
        ],
        [
          "03   /   Production",
          "Out in the world",
          "Press checks, motion exports and a launch kit. We stay through rollout to see how the identity performs.",
        ],
      ],
      { background: ink, color: "#fff" },
    )
  const studies = projects.map((p, i) => {
    const next = projects[(i + 1) % projects.length]
    const d = page(p.title, p.slug, [
      poster(p.title, p.type, p.tone),
      motion(image(p.photo, "clamp(350px,57cqw,920px)"), "Curtain"),
      grid("Brief", [heading("The brief"), copy(p.brief)]),
      grid("Concept", [heading("The idea"), copy(p.idea)], "1fr 1fr", {
        background: ink,
        color: "#fff",
      }),
      columns(
        "Production notebook",
        [
          [
            "01   /   Research",
            "First test",
            [
              "We laid all three boxes on a shelf and covered the names. Shoppers could still pick the model by colour.",
              "We walked all four routes after dark, photographing the places people stopped to check their phones.",
              "We photographed the same cream on glass, steel and paper. Frosted glass held the most detail.",
            ][i],
          ],
          [
            "02   /   Craft",
            "In production",
            [
              "We adjusted the waveform at every fold so the line continues across adjacent boxes.",
              "We cut full-scale stencils and checked each arrow under sodium streetlights.",
              "A narrow strip of light revealed the edge of each sample without bleaching out the label.",
            ][i],
          ],
          [
            "03   /   Delivery",
            "In use",
            [
              "A one-sheet guide shows retail staff how to build a display with any number of units.",
              "The venue crew received a numbered install map and print files for last-minute route changes.",
              "The shop team received a crop guide and a reusable lighting diagram for the next product launch.",
            ][i],
          ],
        ],
        { background: p.tone, color: ink },
      ),
      grid("Launch", [
        heading("Delivered"),
        stack("Scope", [copy(p.delivery), button("Next   /   " + next.title, "/" + next.slug)]),
      ]),
      invite(),
    ])
    d.data.nav = "no"
    return d
  })
  const swatches = projects.map((project, i) => {
    const print = image(project.photo, "clamp(170px,20cqw,430px)")
    print.p.href = "/" + project.slug
    const card = stack(
      project.title,
      [
        print,
        node(
          "Text",
          {
            text: "0" + (i + 1) + "    /    " + project.title + "     ↗",
            href: "/" + project.slug,
          },
          { fontSize: "clamp(12px,1.3cqw,20px)", fontWeight: "700" },
        ),
      ],
      {
        background: project.tone,
        color: ink,
        padding: "1cqw",
        gap: "1cqw",
        boxShadow: "0 10px 24px #29164033",
        transform: "rotate(" + [-11, 6, 14][i] + "deg)",
      },
    )
    return motion(card, "Spring", 120 + i * 110)
  })
  const hero = composition(
    "print-wall",
    stack(
      "Print wall",
      [
        label("Amsterdam     ✳     Independent design office"),
        motion(
          heading("Good trouble.", "1", {
            fontSize: "15.4cqw",
            fontWeight: "700",
            lineHeight: "1",
            letterSpacing: "-.095em",
          }),
          "Draw",
        ),
        composition(
          "prints",
          stack("Open a case study", swatches, {
            flexDirection: "row",
            alignItems: "center",
            gap: "0",
            margin: "-2cqw 0 2cqw",
          }),
        ),
        node(
          "Text",
          { text: "Brand identities, loud campaigns and things you can touch." },
          { fontWeight: "700", fontSize: "clamp(16px,1.8cqw,30px)", textAlign: "center" },
        ),
      ],
      {
        alignItems: "center",
        background: "#ffb8d7",
        color: "#2513bd",
        padding: "2% 2% 3%",
        overflow: "hidden",
        gap: "1.3cqw",
      },
    ),
  )
  return {
    theme: {
      ink,
      paper: "#f6f5ee",
      accent: "#602fc9",
      heading: "Space Grotesk, sans-serif",
      font: "Space Grotesk, sans-serif",
    },
    home: [
      hero,
      composition(
        "press",
        node(
          "Text",
          {
            text: "✳    ART DIRECTION    ✳    IDENTITY    ✳    PACKAGING    ✳    DIGITAL    ✳    MOTION",
          },
          {
            fontSize: "2.65cqw",
            fontWeight: "700",
            letterSpacing: "-.06em",
            background: "#2416ba",
            color: lemon,
            textAlign: "center",
            padding: "1%",
          },
        ),
      ),
      grid(
        "Studio",
        [
          motion(image("neon", "clamp(290px,32cqw,560px)"), "Spring"),
          stack("Practice", [
            heading("Strategy, type & moving image."),
            copy(
              "We build identities for products you can hold and events you can hear from the street.",
            ),
            button("Our practice", "/services"),
          ]),
        ],
        "1fr 1fr",
        { background: lemon, color: ink, overflow: "hidden" },
      ),
      grid(
        "Latest project",
        [
          tile(projects[2], 2),
          stack("Case notes", [
            label("Inside the shoot"),
            heading("How do you photograph texture?"),
            copy(projects[2].idea),
            button("See the process", "/soft"),
          ]),
        ],
        "5fr 4fr",
      ),
      expertise(),
      process(),
      invite(),
    ],
    pages: [
      page("Work", "work", [
        poster("Work index", "Three selected commissions"),
        ...projects.map((p, i) =>
          grid(
            p.title,
            [
              tile(p, i),
              stack("Summary", [
                label("The challenge"),
                copy(p.brief),
                label("Scope"),
                copy(p.delivery),
              ]),
            ],
            i === 1 ? "4fr 6fr" : "6fr 4fr",
            { borderTop: "1px solid #8886" },
          ),
        ),
        invite(),
      ]),
      page("Services", "services", [
        poster("What we do", "Strategy to production", lilac),
        ...projects.map((p, i) =>
          grid(p.type, [
            stack("Practice", [
              label("0" + (i + 1)),
              heading(p.type),
              copy(
                [
                  "We name brands and give them a type system, colour palette and packaging that works on a crowded shelf.",
                  "We turn a programme into a visual language for ticket sales, moving posters and navigation at the venue.",
                  "We plan the shoot, build prototypes and carry the campaign into the product experience.",
                ][i],
              ),
              button("See " + p.title, "/" + p.slug),
            ]),
            motion(image(p.photo, "clamp(260px,28cqw,500px)"), "Curtain"),
          ]),
        ),
        process(),
        invite(),
      ]),
      page("Studio", "studio", [
        poster("The office", "Amsterdam   /   Since 2017", "#ff795c"),
        motion(image("team", "clamp(350px,45cqw,700px)"), "Curtain"),
        grid("People", [
          heading("Eight desks. One table."),
          copy(
            "Four designers, a strategist, a developer and two producers share a former printing workshop beside the IJ. For shoots and sound we bring in independent collaborators.",
          ),
        ]),
        columns(
          "Life at the office",
          [
            [
              "Monday",
              "Open critiques",
              "The entire team pins up work in progress. Each project leaves the table with one decision to test.",
            ],
            [
              "Wednesday",
              "Print room",
              "We run colour proofs with our local printer and keep a library of uncoated stock for clients to handle.",
            ],
            [
              "Friday",
              "Visiting makers",
              "A photographer, sound designer or type artist shares an unfinished project over lunch.",
            ],
          ],
          { background: lilac, color: ink },
        ),
        process(),
        invite(),
      ]),
      page("Contact", "contact", [
        poster("Say hello.", "New projects   /   Collaborations"),
        grid("Enquiries", [
          stack("Before you write", [
            heading("Start with a date."),
            copy(
              "Tell us when the work goes live, who it needs to reach and the budget you have in mind.",
            ),
            faq([
              [
                "How long does an identity take?",
                "Allow eight to twelve weeks from research to production files.",
              ],
              [
                "Can you work remotely?",
                "Yes. We use weekly video critiques and share prototypes between sessions.",
              ],
              [
                "Do you take smaller projects?",
                "We reserve one week each month for short print and poster commissions.",
              ],
            ]),
          ]),
          node(
            "Form",
            { text: "Send brief", extra: "Launch date", messageLabel: "Project & budget" },
            { padding: "8%", background: lilac, color: ink },
          ),
        ]),
        columns(
          "Ways to work together",
          [
            [
              "Projects",
              "First call",
              "Our producer reviews your scope and schedules a 30-minute call with the designer who would lead the work.",
            ],
            [
              "Collaborations",
              "Send a folio",
              "Include two relevant pieces, your role on each and your availability. A link in the message is ideal.",
            ],
            [
              "Press",
              "Request a kit",
              "Name the project, publication, deadline and image format so we can clear the right credits.",
            ],
          ],
          { background: ink, color: "#fff" },
        ),
        invitation(
          "Visit the workshop",
          "Client visits run Tuesday through Thursday by appointment. We share directions to the print room with your meeting invitation.",
          button("Inside the studio", "/studio"),
          { background: lemon, color: ink },
        ),
      ]),
      ...studies,
    ],
  }
}
