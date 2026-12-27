import { node } from "./model"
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
  type Photo,
  type SiteDesign,
} from "./siteBlocks"

const wine = "#571c29",
  cream = "#fff6de",
  olive = "#304a33"
const reserve = () =>
  link("Request a table", "/reserve", { background: wine, color: cream, borderRadius: "2px" })
const paper = { textAlign: "center", alignItems: "center", padding: "7% 6%" }
const arch = (key: Photo) => {
  const img = image(key, "clamp(340px,43cqw,740px)")
  img.p.hover = "Grow"
  return motion(
    stack("Arched photograph", [img], { borderRadius: "50% 50% 6px 6px", overflow: "hidden" }),
    "Rise",
    80,
    960,
  )
}
function mast(title: string, sub: string) {
  return stack(
    "Masthead",
    [
      label("✦    Trastevere    ✦"),
      motion(heading(title, "1", { fontSize: "clamp(54px,8cqw,132px)" }), "Focus"),
      copy(sub),
    ],
    paper,
  )
}
function menu(title: string, items: string[][]) {
  return motion(
    stack(
      title,
      [
        heading(title, "2", { textAlign: "center" }),
        ...items.map(([name, description, price]) =>
          stack(
            name,
            [
              heading(name + "   ·   " + price, "3", { fontSize: "clamp(23px,2.4cqw,36px)" }),
              copy(description),
            ],
            {
              borderTop: "1px solid #aa927366",
              padding: "20px 0 0",
              gap: "8px",
              alignItems: "center",
              textAlign: "center",
            },
          ),
        ),
      ],
      { maxWidth: "850px", margin: "auto", padding: "4% 5%" },
    ),
    "Rise",
  )
}
const primi = () =>
  menu("Pasta fatta a mano", [
    ["Tonnarelli cacio e pepe", "Pecorino Romano, toasted black pepper", "€16"],
    ["Pappardelle al ragù", "Slow-braised beef, red wine, rosemary", "€21"],
    ["Ravioli di ricotta", "Sheep’s milk ricotta, lemon, brown butter and sage", "€19"],
    ["Penne all’arrabbiata", "San Marzano tomatoes, garlic, dried chilli", "€15"],
  ])
const hours = () =>
  stack(
    "Opening hours",
    [
      label("Via della Scala 18   /   Roma"),
      heading("At the table"),
      copy(
        "Tuesday – Saturday   ·   18:00–23:00\nSunday lunch   ·   12:30–16:00\nClosed on Mondays",
      ),
      reserve(),
    ],
    { ...paper, background: olive, color: cream },
  )
const cellar = () =>
  grid(
    "Cellar",
    [
      stack("Pairings", [
        label("From the cellar"),
        heading("By the glass"),
        copy(
          "Our list follows small growers from the volcanic hills of Lazio to the slopes of Etna. Ask for a half glass with each course.",
        ),
        link("Open the wine list", "/wine"),
      ]),
      arch("wine"),
    ],
    "5fr 4fr",
  )
export function luna(): SiteDesign {
  const hero = composition(
    "trattoria",
    stack(
      "Trattoria sign",
      [
        label("Cucina romana    •    Trastevere    •    dal 1986"),
        motion(
          heading("*A tavola!*", "1", {
            fontSize: "clamp(83px,15cqw,264px)",
            letterSpacing: "-.065em",
            lineHeight: "1.03",
          }),
          "Focus",
        ),
        copy("Pasta rolled by hand. Wine by the carafe.\nA corner of Rome to call your own."),
        link("View tonight’s menu", "/menu", {
          background: "#a32a1e",
          color: cream,
          padding: "15px 28px",
          fontSize: "17px",
        }),
        ...(["dough", "wine"] as const).map((photo, i) =>
          motion(
            composition(
              "postcard",
              stack(
                i ? "Vino" : "Pasta",
                [
                  image(photo, "clamp(130px,21cqw,416px)"),
                  node(
                    "Text",
                    { text: i ? "Vino della casa" : "Fatto a mano" },
                    { fontSize: "clamp(14px,1.6cqw,32px)", fontFamily: "DM Serif Display,serif" },
                  ),
                ],
                {
                  position: "absolute",
                  top: i ? "28%" : "13%",
                  [i ? "right" : "left"]: "-2%",
                  width: "25%",
                  transform: i ? "rotate(10deg)" : "rotate(-10deg)",
                  gap: "8px",
                  padding: "1%",
                  background: "#fffdf3",
                  boxShadow: "0 3px 25px #6c411f38",
                },
              ),
            ),
            "Spring",
            170 + i * 150,
            940,
          ),
        ),
      ],
      {
        ...paper,
        gap: "2cqw",
        background: "#fff4d9",
        color: "#a32a1e",
        padding: "7% 0 8%",
        overflow: "hidden",
      },
    ),
  )
  const carte = () =>
    composition(
      "menu-book",
      node(
        "Tabs",
        {},
        { padding: "3% 5% 5%" },
        [
          primi(),
          menu("Dal forno", [
            ["Margherita", "Fior di latte, tomato, basil", "€14"],
            ["Pollo al limone", "Roast chicken, potatoes, rosemary and lemon", "€24"],
          ]),
          menu("Dolci", [
            ["Tiramisù", "Espresso, mascarpone and bitter cocoa", "€9"],
            ["Panna cotta", "Vanilla cream and sour cherries", "€8"],
          ]),
        ],
        "Browse dishes",
      ),
    )
  return {
    theme: {
      ink: wine,
      paper: cream,
      accent: wine,
      heading: "DM Serif Display, serif",
      font: "Georgia, serif",
    },
    home: [
      hero,
      composition(
        "service-times",
        stack(
          "Service times",
          [
            label("Tue – Sat   /   18:00–23:00"),
            label("Via della Scala 18, Roma"),
            label("Sunday lunch   /   12:30–16:00"),
          ],
          {
            background: olive,
            color: cream,
            flexDirection: "row",
            justifyContent: "space-around",
            flexWrap: "wrap",
            padding: "24px 4%",
            textAlign: "center",
          },
        ),
      ),
      carte(),
      grid(
        "Kitchen",
        [
          arch("pasta"),
          stack("Family kitchen", [
            label("Our kitchen"),
            heading("Rolled every morning."),
            copy(
              "At nine, the wooden boards come out. By noon, the first sheets of egg pasta are hanging above the table where our grandmother taught us to roll.",
            ),
            link("Meet the family", "/story"),
          ]),
        ],
        "4fr 5fr",
      ),
      cellar(),
      invitation(
        "Sunday at half past twelve",
        "We bring the antipasti to the middle of the table, carve roast chicken in the room and finish with espresso over gelato. Ask for the long table for eight or more.",
        link("Plan a family lunch", "/events"),
        { background: "#f0e2c3", color: wine },
      ),
      grid("Gatherings", [
        arch("dinner"),
        stack("Groups", [
          label("Behind the courtyard"),
          heading("A table for twenty."),
          copy(
            "Bring the family together for a four-course supper in the back room. Choose the menu with our kitchen and leave the flowers and place cards to us.",
          ),
          link("Private dining", "/events"),
        ]),
      ]),
      hours(),
    ],
    pages: [
      page("Menu", "menu", [
        mast("La carta", "Our menu changes with the morning market. Prices include service."),
        menu("Antipasti", [
          ["Carciofi alla romana", "Artichokes braised with mint, parsley and garlic", "€12"],
          ["Burrata e pesche", "Yellow peaches, basil oil, grilled bread", "€14"],
          ["Supplì", "Fried rice croquettes with melting mozzarella", "€9"],
        ]),
        primi(),
        grid("Kitchen gallery", [image("tomato", "30cqw"), image("pizza", "30cqw")], "1fr 1fr", {
          padding: "4% 5%",
          gap: "14px",
        }),
        menu("Dal forno", [
          ["Margherita", "Fior di latte, tomato, basil", "€14"],
          ["Pollo al limone", "Roast chicken, potatoes, rosemary and lemon", "€24"],
        ]),
        menu("Dolci", [
          ["Tiramisù", "Espresso, mascarpone and bitter cocoa", "€9"],
          ["Panna cotta", "Vanilla cream and sour cherries", "€8"],
        ]),
        hours(),
      ]),
      page("Wine", "wine", [
        mast("La cantina", "The first price is for a glass, the second for a bottle."),
        menu("Bianchi", [
          [
            "Frascati Superiore",
            "Lazio · citrus and white flowers · try with artichokes",
            "€8 / €36",
          ],
          ["Etna Bianco", "Sicilia · saline finish · try with ricotta ravioli", "€11 / €52"],
        ]),
        motion(image("wine", "clamp(260px,32cqw,540px)"), "Curtain"),
        menu("Rossi", [
          ["Cesanese", "Lazio · sour cherry and pepper · try with ragù", "€9 / €42"],
          ["Chianti Classico", "Toscana · plum and thyme · try with roast chicken", "€12 / €56"],
        ]),
        menu("Senza alcol", [
          ["Cedrata", "Sparkling citron and rosemary", "€6"],
          ["Mosto rosso", "Pressed grapes, black tea and verjus", "€7"],
        ]),
        hours(),
      ]),
      page("Our story", "story", [
        mast("La famiglia", "Three generations, one corner of Rome."),
        grid("Origins", [
          arch("dinner"),
          stack("1986", [
            label("1986   /   The first service"),
            heading("Six tables."),
            copy(
              "Elena and Carlo opened with a chalkboard menu, six tables and a single copper pot. Their neighbours brought chairs from home on busy evenings.",
            ),
          ]),
        ]),
        grid("Today", [
          stack("Today", [
            label("Today   /   The next generation"),
            heading("Sunday lunch."),
            copy(
              "Their granddaughters now run the kitchen and cellar. Every Sunday the family still sits down together after the last plate leaves the pass.",
            ),
            link("Gather around", "/events"),
          ]),
          arch("table"),
        ]),
        columns(
          "People of the house",
          [
            [
              "06:30   /   Campo de’ Fiori",
              "Lucia",
              "She picks out artichokes, herbs and the ripest tomatoes at the market before crossing the river to open the kitchen.",
            ],
            [
              "10:00   /   Pasta room",
              "Elena",
              "She checks the dough by touch and decides how many trays of ravioli to fill before lunch.",
            ],
            [
              "17:00   /   Cantina",
              "Anna",
              "She opens two bottles for the team to taste with the evening specials before setting the tables.",
            ],
          ],
          { background: "#f0e2c3", color: wine },
        ),
        hours(),
      ]),
      page("Private dining", "events", [
        mast(
          "A room of your own",
          "Celebrate a birthday, a family lunch or a long-awaited reunion.",
        ),
        grid("Events", [
          arch("dinner"),
          stack("Gatherings", [
            label("8–22 guests"),
            heading("The back room"),
            copy(
              "A single oak table, a courtyard entrance and a dedicated host. Choose a shared menu and let us know about dietary requirements in advance.",
            ),
            reserve(),
          ]),
        ]),
        menu("Group menus", [
          ["Pranzo", "Three shared starters, two pastas and tiramisù", "€55 per person"],
          [
            "Festa",
            "Welcome spritz, antipasti, ravioli, roast chicken and dessert",
            "€78 per person",
          ],
        ]),
        answers("Hosting your evening", [
          [
            "Can we bring a cake?",
            "Tell us when booking. We can refrigerate a small cake or make a tiramisù for the whole table.",
          ],
          [
            "What is included?",
            "The room, printed menus, seasonal flowers, still and sparkling water and a dedicated host. Wine is priced separately.",
          ],
          [
            "When do you need a headcount?",
            "We agree the menu a week ahead and ask for the final guest list and dietary notes three days before the meal.",
          ],
        ]),
        hours(),
      ]),
      page("Reserve", "reserve", [
        mast(
          "Prenotazioni",
          "We’ll reply by email to confirm availability. Your table is held once you receive confirmation.",
        ),
        grid("Reservation", [
          stack("Visit", [
            label("Via della Scala 18, Trastevere"),
            heading("Plan your visit"),
            copy("Dinner Tuesday to Saturday from 18:00. Sunday lunch from 12:30."),
            faq([
              [
                "Can we sit outside?",
                "Mention the courtyard when booking. Outdoor seating depends on the weather.",
              ],
              [
                "Do you accommodate allergies?",
                "Please describe any allergies in your request so the kitchen can discuss options with you.",
              ],
              [
                "More than eight guests?",
                "Include your preferred group menu and occasion. We’ll send a private dining proposal.",
              ],
            ]),
          ]),
          node(
            "Form",
            {
              text: "Send reservation request",
              extra: "Preferred date and time",
              messageLabel: "Party size, occasion and dietary needs",
            },
            { padding: "8%", background: "#f0e2c3", color: wine, borderRadius: "12px" },
          ),
        ]),
        motion(image("table", "clamp(260px,36cqw,590px)"), "Curtain"),
        columns("At the restaurant", [
          [
            "Getting here",
            "The green door",
            "From Piazza Trilussa follow the lane towards Santa Maria della Scala. Look for the green door and brass bell at number 18.",
          ],
          [
            "Arrival",
            "Your table",
            "We hold confirmed tables for fifteen minutes. If you’re delayed, reply to your confirmation so we can adjust the seating.",
          ],
          [
            "Changes",
            "Party size",
            "For a change of date or additional guests, reply with the name on the booking and your new headcount.",
          ],
        ]),
        invitation(
          "Make a night of it",
          "Pick a glass to go with the first course or ask Anna to choose a bottle for the table.",
          link("Browse the cellar", "/wine"),
          { background: "#f0e2c3", color: wine },
        ),
      ]),
    ],
  }
}
