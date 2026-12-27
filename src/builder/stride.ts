import { doc, node, slugify, type Block } from "./model"
import {
  columns,
  invitation,
  answers,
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
  photoURL,
  type SiteDesign,
} from "./siteBlocks"

const tones = {
  scarlet: "#ff5539",
  white: "#ffbd88",
  nike: "#dcff35",
  runner: "#c5c6cf",
  blue: "#a7d8ff",
  sneaker: "#eabb88",
}
const models: [keyof typeof tones, string, string, number, string, string][] = [
  [
    "scarlet",
    "Tempo 01",
    "Road",
    145,
    "Scarlet mesh / white sole",
    "A flexible forefoot and open knit upper for short, fast sessions. A snug heel keeps the shoe in place through corners.",
  ],
  [
    "white",
    "Arc 90",
    "Street",
    120,
    "Bone / mandarin",
    "A structured midsole with a soft collar. Smooth leather wipes clean and a second set of orange laces comes in the box.",
  ],
  [
    "nike",
    "Volt 02",
    "Road",
    165,
    "Electric lime / black",
    "Light foam under the heel softens long runs. The ribbed upper stretches across the toes without loosening at the ankle.",
  ],
  [
    "runner",
    "Court Low",
    "Court",
    110,
    "Graphite / smoke",
    "A flat cupsole with a broad base for lateral movement. Perforations in the toe box keep air circulating.",
  ],
  [
    "blue",
    "Baseline",
    "Court",
    95,
    "Chalk / black",
    "A low-cut everyday court shoe. Double stitching at the toe and a padded tongue stand up to daily wear.",
  ],
  [
    "sneaker",
    "Dune",
    "Street",
    135,
    "Caramel suede / gum",
    "Soft suede panels wrap a firm rubber sole. Brush dry after wear and protect the nap before heading out in the rain.",
  ],
]
const title = (text: string, level = "1") =>
  motion(
    heading(text, level, {
      fontSize: "clamp(42px,6.6cqw,110px)",
      fontWeight: "400",
      letterSpacing: "-0.02em",
      textTransform: "uppercase",
    }),
    "Curtain",
  )
function action(text: string, path: string) {
  const b = link(text + "   ↗", path, {
    background: "#171717",
    color: "#fff",
    borderRadius: "2px",
    fontWeight: "700",
  })
  b.p.hover = "Lift"
  return b
}
const banner = (text: string, tag: string) =>
  stack(text, [label(tag), title(text)], { padding: "5% 5% 2%" })
const sizes = () =>
  node("Table", {
    text: "EU | Foot length (cm) | UK\n37 | 23.5 | 4\n38 | 24 | 5\n39 | 24.5 | 6\n40 | 25 | 6.5\n41 | 26 | 7.5\n42 | 26.5 | 8\n43 | 27.5 | 9\n44 | 28 | 9.5\n45 | 29 | 10.5",
  })
export function stride(listing: (source: string) => Block): SiteDesign {
  const products = models.map(([photo, name, category, price, excerpt, description], index) =>
    doc(
      "product",
      name,
      [
        composition(
          "study-" + photo,
          grid(
            "Colour study",
            [
              composition("macro", image(photo, "clamp(240px,29cqw,500px)")),
              stack(
                "Colourway",
                [
                  label("S / 0" + (index + 1) + "   —   " + category),
                  heading(excerpt, "2", { fontSize: "clamp(32px,5cqw,82px)" }),
                ],
                { padding: "8%", background: tones[photo], color: "#111" },
              ),
            ],
            "2fr 3fr",
            { padding: "0", gap: "0" },
          ),
        ),
        grid(
          "Construction",
          [
            stack("Details", [label("01 / Construction"), copy(description)]),
            stack("Fit", [
              label("02 / Fit & care"),
              copy(
                "Regular width. Between sizes? Choose the larger size. Air dry at room temperature and avoid machine washing.",
              ),
              action("Size guide", "/fit"),
            ]),
          ],
          "1fr 1fr",
          { borderTop: "1px solid #ccc" },
        ),
      ],
      {
        template: "productTemplate",
        cover: photoURL(photo),
        category,
        excerpt,
        price: String(price * 100),
        variants: Array.from({ length: 9 }, (_, i) => "EU " + (37 + i)).join("\n"),
        digital: "no",
      },
      "shoe-" + slugify(name),
    ),
  )
  function collection(featured = false) {
    const b = listing("product")
    Object.assign(b.p, { search: featured ? "no" : "yes", limit: featured ? "3" : "6" })
    const card = b.children[0]
    card.children[0].styles.desktop = { height: "clamp(220px,23cqw,360px)", objectFit: "cover" }
    card.children[0].p.hover = "Tilt"
    card.children[1].styles.desktop!.fontWeight = "400"
    card.children[4].p.text = "Choose size  ↗"
    card.children[4].styles.desktop!.borderRadius = "0"
    return motion(b, "Rise")
  }
  const delivery = () =>
    columns("Delivery promise", [
      [
        "01   /   Dispatch",
        "Packed in Athens",
        "Orders placed before 13:00 leave on the next working day. Your dispatch email includes a courier tracking link.",
      ],
      [
        "02   /   Delivery",
        "Greece & EU",
        "Allow 2–4 business days in Greece (€5) and 5–8 in other EU countries (€12). Check the final fee in your bag.",
      ],
      [
        "03   /   Returns",
        "30 days to decide",
        "Try your pair indoors. Keep the original box and labels and include your order number when requesting an exchange.",
      ],
    ])
  const finder = () =>
    columns(
      "Find your pair",
      [
        [
          "Road",
          "Tempo or Volt?",
          "For short intervals, try Tempo’s close heel. For longer outings, Volt adds cushioning and extra room through the forefoot.",
        ],
        [
          "Court",
          "Low and steady",
          "Court Low has a wide platform for lateral movement. Baseline has a softer tongue for walking between sessions.",
        ],
        [
          "Street",
          "Leather or suede?",
          "Arc wipes clean after a wet commute. For dry days, Dune pairs brushed suede with a flexible gum sole.",
        ],
      ],
      { background: "#202020", color: "#fff" },
    )
  const returns = () =>
    answers("Fit & exchanges", [
      [
        "How do I check the fit?",
        "Lace both shoes, stand up and walk across a clean floor. Check for heel movement and pressure on the sides.",
      ],
      [
        "Can I swap sizes?",
        "Send the order number and preferred size through Help. We’ll confirm stock before you send the first pair back.",
      ],
      [
        "What do I put in the box?",
        "Include both shoes, spare laces, tags and the packing slip. Use an outer carton to protect the shoebox.",
      ],
    ])
  const support = () =>
    stack(
      "Support",
      [
        label("Customer care"),
        heading("Need a hand?"),
        copy("Send your order number and size. Our team replies Monday to Friday, 10:00–18:00."),
        action("Shipping & returns", "/help"),
      ],
      { padding: "5%", background: "#ebeae5", color: "#171717" },
    )
  const drop = composition(
    "drop",
    node(
      "Grid",
      {},
      { gap: "3px", background: "#141414" },
      products.slice(0, 3).map((product, i) => {
        const pic = node(
          "Image",
          { record: product.id },
          {
            position: "absolute",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            objectFit: "cover",
          },
          [],
          "Open product",
          { src: "cover", href: "url", alt: "title" },
        )
        const productLink = node(
          "Heading",
          { record: product.id, level: "2" },
          {
            fontSize: "clamp(28px,3.8cqw,76px)",
            textTransform: "uppercase",
            letterSpacing: "-.02em",
          },
          [],
          "Model",
          { text: "title", href: "url" },
        )
        return motion(
          stack(
            product.title,
            [
              pic,
              label("0" + (i + 1) + "   /   " + product.data.category),
              stack(
                "Product label",
                [
                  productLink,
                  node("Text", { record: product.id }, { fontWeight: "700" }, [], "Price", {
                    text: "formattedPrice",
                  }),
                ],
                { gap: "10px" },
              ),
              node(
                "Button",
                { record: product.id, text: "↗" },
                {
                  fontSize: "24px",
                  borderRadius: "50%",
                  padding: "0",
                  background: "#fff",
                  color: "#141414",
                },
                [],
                "Select size",
                { href: "url" },
              ),
            ],
            {
              overflow: "hidden",
              padding: "2.2cqw",
              justifyContent: "space-between",
              color: "#fff",
            },
          ),
          "Curtain",
          i * 110,
          740,
        )
      }),
      "Featured drops",
    ),
  )
  const hero = composition(
    "race",
    stack(
      "Season opening",
      [
        heading("Fresh drops", "1", {
          fontSize: "clamp(51px,10.6cqw,195px)",
          lineHeight: "1.08",
          letterSpacing: "-.035em",
          textTransform: "uppercase",
          transform: "skewX(-9deg)",
        }),
        stack("Shop index", [label("Season 01    /    Six styles"), action("Shop all", "/shop")], {
          alignItems: "flex-end",
          gap: "12px",
        }),
      ],
      {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "2.2% 4%",
        gap: "6px",
      },
    ),
  )
  const look = () =>
    grid("Style notes", [
      motion(image("shoe", "clamp(360px,41cqw,680px)"), "Curtain"),
      stack("Street styling", [
        label("Lookbook   /   01"),
        heading("Off the track."),
        copy(
          "Pair a cropped hem with a cushioned runner. Leave a finger of space above the collar to keep the ankle free.",
        ),
        action("Browse all pairs", "/shop"),
      ]),
    ])
  return {
    theme: { ink: "#181818", paper: "#faf9f6", accent: "#bf1125", heading: "Anton, sans-serif" },
    products,
    productLayout: [
      grid("Product", [
        motion(
          node(
            "Image",
            {},
            { height: "clamp(340px,46cqw,780px)", objectFit: "cover" },
            [],
            "Product image",
            { src: "cover", alt: "title" },
          ),
          "Curtain",
        ),
        stack("Order", [
          node("Text", {}, { fontSize: "13px", textTransform: "uppercase" }, [], "Category", {
            text: "category",
          }),
          node("Heading", { level: "1" }, { fontWeight: "800" }, [], "Product name", {
            text: "title",
          }),
          node("Text", {}, {}, [], "Colour", { text: "excerpt" }),
          node("Buy", {}, { padding: "0" }),
          node("Text", { text: "Delivery and returns", href: "/help" }),
        ]),
      ]),
      node("Body"),
      returns(),
      stack(
        "More styles",
        [
          label("Keep exploring"),
          heading("Other pairs"),
          collection(true),
          action("All sneakers", "/shop"),
        ],
        { padding: "4% 5%" },
      ),
      delivery(),
    ],
    home: [
      hero,
      drop,
      composition(
        "ticker",
        node(
          "Text",
          {
            text: "✦   STREET     /     COURT     /     ROAD     ✦     EU 37 – 45     ✦     DISPATCH FROM ATHENS",
          },
          {
            background: "#dcff44",
            color: "#101010",
            fontSize: "clamp(12px,1.4cqw,22px)",
            textAlign: "center",
            padding: "12px",
            fontWeight: "700",
            letterSpacing: "1.5px",
          },
        ),
      ),
      stack(
        "Full lineup",
        [
          label("The collection   /   01—06"),
          title("The lineup", "2"),
          action("Shop all", "/shop"),
        ],
        { padding: "5% 5% 0" },
      ),
      collection(true),
      look(),
      finder(),
      invitation(
        "Check your size",
        "Compare EU and UK sizes against your actual foot length before ordering.",
        action("Open size guide", "/fit"),
      ),
      delivery(),
      support(),
    ],
    pages: [
      page("Shop", "shop", [
        banner("All sneakers", "Road  /  Street  /  Court"),
        collection(),
        finder(),
        delivery(),
        support(),
      ]),
      page("Lookbook", "lookbook", [
        banner("City miles", "The styling journal"),
        look(),
        grid("Material pairings", [
          stack("Suede", [
            label("02   /   Neutral layers"),
            heading("Sand on sand."),
            copy(
              "Match caramel suede to washed canvas. A white sock picks up the edge of the sole.",
            ),
            action("See Dune", "/product/dune"),
          ]),
          motion(image("sneaker", "clamp(300px,38cqw,600px)"), "Curtain"),
        ]),
        grid("Contrast", [
          image("nike", "clamp(300px,38cqw,600px)"),
          stack("Neon", [
            heading("Night shift."),
            copy("Keep the rest of the kit charcoal and bring the colour down to the pavement."),
            action("See Volt", "/product/volt-02"),
          ]),
        ]),
        invitation(
          "Build your rotation",
          "Explore all six models by surface, colour and size.",
          action("Browse sneakers", "/shop"),
        ),
      ]),
      page("Size guide", "fit", [
        banner("Find your fit", "EU 37–45"),
        grid("Sizing", [
          stack("Measuring", [
            heading("Heel to toe"),
            copy(
              "Stand on a sheet of paper with your heel against the wall. Mark the longest toe. Measure both feet and use the longer result.",
            ),
            action("Choose a pair", "/shop"),
          ]),
          sizes(),
        ]),
        finder(),
        returns(),
        support(),
      ]),
      page("Help", "help", [
        banner("Customer care", "Orders  /  Exchanges"),
        grid("Questions", [
          faq([
            [
              "When will it arrive?",
              "Allow 2–4 business days in Greece and 5–8 within the EU. Shipping is €5 in Greece and €12 elsewhere in the EU.",
            ],
            [
              "Can I exchange a size?",
              "Send the order number and preferred size within 30 days. Keep the shoes unworn and in the original box.",
            ],
            [
              "How do I track a parcel?",
              "Use the tracking link in your dispatch confirmation. If it has not updated in three days, contact our team.",
            ],
          ]),
          stack("Contact", [
            heading("Ask the team"),
            node(
              "Form",
              { text: "Send request", extra: "Order number (optional)" },
              { padding: "0" },
            ),
          ]),
        ]),
        delivery(),
        columns(
          "Looking after your pair",
          [
            [
              "Mesh",
              "After a run",
              "Loosen the laces, remove the insoles and lift dry dirt with a soft brush. Let both shoes air out between sessions.",
            ],
            [
              "Leather",
              "Day to day",
              "Wipe the upper with a damp cloth, then dry it with a towel. Keep coloured polish away from white stitching.",
            ],
            [
              "Suede",
              "Keep the texture",
              "Wait until the upper is completely dry. Brush in one direction with a suede brush and store away from direct sun.",
            ],
          ],
          { background: "#ebeae5", color: "#171717" },
        ),
        invitation(
          "Between sizes?",
          "Use the conversion table before ordering a replacement pair.",
          action("Compare sizes", "/fit"),
        ),
      ]),
      page("Cart", "cart", [
        banner("Your bag", "Order summary"),
        node("Cart"),
        delivery(),
        returns(),
        support(),
      ]),
    ],
  }
}
