import { interiors } from "./interiors"
import { node, type Library, type Block, type Dict } from "./model"
import {
  columns,
  answers,
  invitation,
  motion,
  composition,
  label,
  heading,
  copy,
  link,
  image,
  stack,
  grid,
  feature,
  page,
  intro,
  contact,
  type Photo,
  type SiteDesign,
} from "./siteBlocks"
import { stride } from "./stride"
import { pulse } from "./pulse"
import { offset } from "./offset"
import { luna } from "./luna"
export { photoURL } from "./siteBlocks"

function cove() {
  function spread(photo: Photo, title: string, kicker: string, description: string, action: Block) {
    const text = stack("Postcard", [label(kicker), heading(title), copy(description), action], {
      padding: "6% 8%",
      background: "var(--paper)",
      boxShadow: "0 12px 60px #482a1212",
      zIndex: "1",
      margin: "0 0 0 -18%",
    })
    text.styles.phone = { margin: "-44px 5% 0", padding: "28px 6%" }
    const section = grid(
      title,
      [motion(image(photo, "clamp(320px,44cqw,780px)"), "Curtain"), text],
      "3fr 2fr",
      { gap: "0", alignItems: "center", padding: "6% 6% 3%" },
    )
    section.styles.phone = { gridTemplateColumns: "1fr", gap: "0", padding: "6% 0" }
    return section
  }
  const rooms = () => link("Explore the rooms  ↗", "/rooms")
  const book = () => link("Request a stay  ↗", "/stay")
  const linen = { background: "#eee5d5", color: "#413426" }
  const inclusions = () =>
    columns(
      "Included in your stay",
      [
        [
          "At the table",
          "Breakfast until noon",
          "Order thyme honey, warm bread, eggs and local cheese on your terrace. Tell us about dietary preferences before you arrive.",
        ],
        [
          "At the pool",
          "A seat in the shade",
          "Each room has a pair of loungers and a basket of cotton towels. The pool is open from eight until dusk.",
        ],
        [
          "On arrival",
          "A lift from the port",
          "Send your ferry number the evening before. Our driver meets the boat and brings luggage to the garden gate.",
        ],
      ],
      linen,
    )
  const policies = () =>
    answers("Before arrival", [
      [
        "When can we check in?",
        "Rooms are ready from 15:00. Leave bags at reception and use the pool if you arrive earlier. Check-out is at 11:00.",
      ],
      [
        "What are the deposit terms?",
        "A one-night deposit holds the room after we agree dates. Cancel up to fourteen days before arrival for a full refund.",
      ],
      [
        "Are the rooms step-free?",
        "The entrance is down a flight of stone steps. We can send a short video of the route and arrange luggage assistance.",
      ],
    ])
  const hero = composition(
    "caldera",
    stack(
      "Caldera at dusk",
      [
        motion(
          image("sea", "100%", { position: "absolute", top: "0", left: "0", width: "100%" }),
          "Drift",
          0,
          4400,
        ),
        stack(
          "Horizon",
          [
            label("Oia   /   Santorini      ·      36°27′ N"),
            motion(
              heading("On island *time.*", "1", {
                fontSize: "clamp(70px,9.3cqw,180px)",
                lineHeight: "1.04",
                letterSpacing: "-.065em",
              }),
              "Rise",
              200,
              1100,
            ),
            copy(
              "Six rooms above the Aegean. A garden, a terrace and the whole morning to yourself.",
            ),
          ],
          { gap: "16px" },
        ),
        composition(
          "stay-strip",
          stack(
            "Check availability",
            [
              stack(
                "Season",
                [
                  label("Open season"),
                  node(
                    "Text",
                    { text: "May – October" },
                    { fontFamily: "var(--heading)", fontSize: "24px" },
                  ),
                ],
                { gap: "4px" },
              ),
              stack(
                "Rate",
                [
                  label("Double room"),
                  node(
                    "Text",
                    { text: "From €190 per night" },
                    { fontFamily: "var(--heading)", fontSize: "24px" },
                  ),
                ],
                { gap: "4px" },
              ),
              link("View rooms   ↗", "/rooms", {
                color: "#fff",
                background: "transparent",
                padding: "12px 0",
              }),
              link("Request a stay   →", "/stay", {
                color: "#352715",
                background: "#fff9eb",
                borderRadius: "0",
                padding: "18px 30px",
              }),
            ],
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "24px 0 0",
              borderTop: "1px solid #ffffff99",
            },
          ),
        ),
      ],
      {
        justifyContent: "flex-end",
        gap: "4.4cqw",
        minHeight: "clamp(610px,59cqw,1040px)",
        padding: "15% 6% 3%",
        overflow: "hidden",
        color: "#fff",
        background: "#10223c",
      },
    ),
  )
  return {
    theme: {
      ink: "#383326",
      paper: "#faf6ed",
      accent: "#794327",
      heading: "DM Serif Display, serif",
    },
    home: [
      hero,
      spread(
        "pool",
        "A house above the sea",
        "Six rooms • One terrace",
        "Follow the steps down from the village bakery. Behind a blue gate, breakfast runs until noon and the pool stays open until the stars come out.",
        link("Life on the island  ↗", "/island"),
      ),
      inclusions(),
      composition(
        "suites",
        grid(
          "Choose a room",
          [
            stack("Double", [
              motion(image("room", "clamp(300px,32cqw,510px)"), "Curtain"),
              heading("Courtyard double"),
              copy("26 m²   /   Two guests   /   From €190"),
              rooms(),
            ]),
            stack("Suite", [
              motion(image("suite", "clamp(380px,44cqw,740px)"), "Curtain", 120),
              heading("Garden suite"),
              copy("42 m²   /   Private terrace   /   From €285"),
              book(),
            ]),
          ],
          "4fr 5fr",
          { gap: "9cqw", padding: "7% 9%" },
        ),
      ),
      invitation(
        "Supper under the vines",
        "On Fridays the garden becomes a single long table. Join our neighbours for tomato fritters, grilled catch and a tasting of three island wines.",
        link("Plan an evening", "/island"),
        linen,
      ),
      policies(),
      stack("Arrival", [heading("May through October"), book()], {
        alignItems: "center",
        textAlign: "center",
        padding: "8% 5%",
        borderTop: "1px solid #98876f66",
      }),
    ],
    pages: [
      page("Rooms", "rooms", [
        intro("The rooms", "Breakfast and port transfers included"),
        spread(
          "room",
          "The double",
          "2 guests • 26 m² • From €190",
          "Linen sheets, a deep window seat and a shaded courtyard for your first coffee of the day.",
          book(),
        ),
        spread(
          "suite",
          "Garden suite",
          "2 guests • 42 m² • From €285",
          "A separate sitting room opens onto a planted terrace. Ask for breakfast under the vines.",
          book(),
        ),
        inclusions(),
        answers("Room details", [
          [
            "Which room is quietest?",
            "Choose a garden suite for more distance from the pool. The courtyard doubles are closest to breakfast.",
          ],
          [
            "Can we request twin beds?",
            "The doubles can be prepared with two single beds. Garden suites have a fixed king bed.",
          ],
          [
            "What should we bring?",
            "We supply robes, beach towels, a hairdryer, bath products and a refillable water bottle for each guest.",
          ],
        ]),
        invitation(
          "Find a date",
          "Our six rooms are open from May to October. Send a second date if your plans are flexible.",
          book(),
          linen,
        ),
      ]),
      page("Island", "island", [
        intro("A day in Oia", "Our village guide"),
        spread(
          "sea",
          "The morning walk",
          "08:00 • Village lanes",
          "Walk east toward the marble square while the shutters are still closed. Pick up a sesame ring and return by the path above the caldera.",
          rooms(),
        ),
        columns(
          "Afternoon itinerary",
          [
            [
              "11:30",
              "A pottery stop",
              "Take the back lanes to the workshop and watch the morning firing. We can reserve a wheel for a private lesson.",
            ],
            [
              "13:00",
              "Lunch by the water",
              "Walk down to the little harbour for grilled fish. Ask the host which boats have come in that day.",
            ],
            [
              "16:30",
              "Along the ridge",
              "Return through the upper village. Pause at the old windmill for the view across the caldera.",
            ],
          ],
          linen,
        ),
        spread(
          "pool",
          "Back for blue hour",
          "19:00 • Pool terrace",
          "Join us for chilled Assyrtiko and tomato fritters as the lights come on along the ridge.",
          book(),
        ),
        spread(
          "wine",
          "Friday supper",
          "20:00   /   The garden",
          "Dinner is served family style. A local grower brings three bottles and tells the story of each vineyard. Request a seat with your room enquiry.",
          book(),
        ),
        invitation(
          "Let us arrange the day",
          "Share your interests and the time you have. We can organise transfers, a guide or an early breakfast for a coastal walk.",
          book(),
          linen,
        ),
      ]),
      contact(
        "Stay",
        "stay",
        "Plan your stay",
        "Tell us your arrival and departure dates, room choice and number of guests. We’ll reply with availability and a quote.",
        "Request availability",
        columns(
          "Room rates",
          [
            [
              "From €190",
              "The double",
              "Two guests, a courtyard and the option of twin beds. Breakfast and port pickup are included.",
            ],
            [
              "From €285",
              "Garden suite",
              "A king bed, separate lounge and private terrace. Rates are per night for two.",
            ],
            [
              "May – October",
              "Flexible dates",
              "For stays of five nights or longer, ask us to include a cellar tasting in your quote.",
            ],
          ],
          linen,
        ),
        policies(),
        spread(
          "sea",
          "Getting here",
          "Oia • Santorini",
          "From the bus square, follow the bakery lane towards the caldera. We send a map and the driver’s details with every confirmation.",
          link("Read our village guide", "/island"),
        ),
      ),
    ],
  }
}

function indexRows(name: string, rows: [string, string, string][], style: Dict = {}) {
  return stack(
    name,
    [
      label(name),
      ...rows.map(([number, title, text]) => {
        const row = grid(
          title,
          [label(number), heading(title, "3", { fontSize: "clamp(28px,3cqw,52px)" }), copy(text)],
          "2fr 3fr 5fr",
          { borderTop: "1px solid currentColor", padding: "2% 0", gap: "2cqw" },
        )
        row.styles.phone = { gridTemplateColumns: "1fr", gap: "10px", padding: "24px 0" }
        return motion(row, "Curtain")
      }),
    ],
    { padding: "6% 4%", ...style },
  )
}

function frame() {
  const work = () => link("View the index  ↗", "/work", { borderRadius: "0" })
  const contactUs = () => link("Commission a shoot  ↗", "/contact")
  const blush = { background: "#efefed", color: "#191616" }
  const services = () =>
    indexRows(
      "Commissions",
      [
        [
          "01   /   Campaign",
          "Fashion",
          "From casting and location scouting to a campaign library for outdoor, print and social placements.",
        ],
        [
          "02   /   Editorial",
          "Portraiture",
          "A half day with a small lighting crew. We deliver colour proofs and a selection of retouched portraits.",
        ],
        [
          "03   /   Product",
          "Beauty",
          "Macro details, texture studies and a consistent set of crops for each shade in a collection.",
        ],
      ],
      blush,
    )
  const workflow = () =>
    indexRows("Production", [
      [
        "Week one",
        "Treatment",
        "We turn the brief into a location shortlist, lighting references, casting direction and a costed shot list.",
      ],
      [
        "Shoot day",
        "On set",
        "A shared monitor lets your art director check the hero images before the crew moves to the next setup.",
      ],
      [
        "Delivery",
        "Final selects",
        "Review a private contact sheet within 48 hours. Approved frames arrive as print masters and web exports.",
      ],
    ])
  const shoots: [string, Photo, Photo, string, string][] = [
    [
      "01   Afterglow",
      "sun",
      "style",
      "Paris  /  Beauty",
      "Soft light, one painted wall and a single roll of film.",
    ],
    [
      "02   High noon",
      "red",
      "face",
      "Marseille  /  Campaign",
      "Hard midday shadows and the primary colours of the promenade.",
    ],
    [
      "03   Off duty",
      "face",
      "sun",
      "Milan  /  Street",
      "Between trams on the steps of the cathedral.",
    ],
    [
      "04   On sale",
      "style",
      "red",
      "Paris  /  Editorial",
      "Colour studies made in the last ten minutes of daylight.",
    ],
  ]
  const cover = composition(
    "contact-sheet",
    stack(
      "Contact sheet",
      [
        stack(
          "Issue",
          [
            heading("Photographic index", "1", {
              fontSize: "clamp(22px,2.4cqw,48px)",
              letterSpacing: "-.04em",
            }),
            label("VOL. 04    /    PARIS + MILAN"),
          ],
          {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid",
            padding: "12px 0",
          },
        ),
        composition(
          "negatives",
          node(
            "Tabs",
            {},
            {},
            shoots.map(([name, main, second, tag, note]) => {
              const portrait = motion(image(main, "clamp(485px,46cqw,840px)"), "Curtain", 0, 730)
              const detail = motion(image(second, "clamp(180px,23cqw,430px)"), "Rise", 90)
              portrait.p.href = "/work"
              detail.p.href = "/work"
              return node(
                "Grid",
                {},
                { gridTemplateColumns: "5fr 3fr", gap: "2cqw" },
                [
                  portrait,
                  stack(
                    "Contact print",
                    [
                      detail,
                      label(tag),
                      heading(name.slice(5), "2", {
                        fontSize: "clamp(33px,4cqw,82px)",
                        letterSpacing: "-.06em",
                      }),
                      copy(note),
                      work(),
                    ],
                    { justifyContent: "flex-end", gap: "1.2cqw" },
                  ),
                ],
                name,
              )
            }),
            "Choose a series",
          ),
        ),
      ],
      { padding: "2% 3% 6%", gap: "1.6cqw" },
    ),
  )
  const series = (key: Photo, title: string, type: string) =>
    stack(
      title,
      [
        motion(image(key, "clamp(390px,52cqw,860px)"), "Curtain"),
        label(type),
        heading(title, "2", { fontWeight: "700", fontSize: "clamp(34px,4cqw,64px)" }),
      ],
      { gap: "12px" },
    )
  return {
    theme: {
      ink: "#191616",
      paper: "#f8f8f6",
      accent: "#ce3019",
      heading: "Arial, sans-serif",
      font: "Courier New, monospace",
    },
    home: [
      cover,
      stack(
        "Commission desk",
        [
          label("Production diary   /   Now booking"),
          heading("In Paris this month.\nIn Milan next."),
          contactUs(),
        ],
        { background: "#d9311d", color: "white", padding: "6%" },
      ),
      services(),
      feature(
        "style",
        "Window shopping",
        "On sale    /    Paris",
        "We timed the shoot for the ten minutes when the last light bounces off the opposite windows. The bags and glasses carry the only colour in the frame.",
        work(),
      ),
      workflow(),
      stack(
        "Practice",
        [
          heading("Based in Paris.\nOn location everywhere."),
          link("About the studio  ↗", "/studio"),
        ],
        { padding: "7% 5%", background: "#211b1b", color: "#ffc4af" },
      ),
      invitation(
        "Booking the next season",
        "Send a rough date, city and intended use. We’ll confirm crew availability and a production window.",
        contactUs(),
      ),
    ],
    pages: [
      page("Work", "work", [
        intro("Selected work", "Index   /   01 — 04"),
        grid("Portfolio", [
          series("red", "High noon", "Campaign / Marseille"),
          series("style", "On sale", "Editorial / Paris"),
          series("face", "Off duty", "Street / Milan"),
          series("sun", "Afterglow", "Beauty / Paris"),
        ]),
        indexRows(
          "Production notes",
          [
            [
              "High noon",
              "Marseille",
              "One body, a wide lens and midday sun. We matched the saturated red wardrobe to the hard shadow under the promenade.",
            ],
            [
              "Off duty",
              "Milan",
              "We followed the morning commuters around the cathedral, shooting between trams to hold the architecture still.",
            ],
            [
              "Afterglow",
              "Paris",
              "A single soft source, a painted grey wall and a long portrait lens. The final set ran as six full-page beauty plates.",
            ],
          ],
          blush,
        ),
        answers("Image rights", [
          [
            "Are prints available?",
            "The portrait series is available on matte cotton paper in 30 × 40 and 50 × 70 cm editions.",
          ],
          [
            "Can an image run in a campaign?",
            "Share the territory, media, term and frame title so we can check releases and quote usage.",
          ],
          [
            "Can we commission a related series?",
            "Yes. Tell us which lighting or location you like and we’ll propose a new direction for your brand.",
          ],
        ]),
        stack("Bookings", [contactUs()], { padding: "0 5% 7%" }),
      ]),
      page("Studio", "studio", [
        intro("Behind the lens", "Photography + art direction"),
        feature(
          "sun",
          "A small crew",
          "Paris, 11th arrondissement",
          "We shoot portraits and fashion on film and digital. Our producer handles casting, locations and styling from the first treatment through the final selects.",
          contactUs(),
        ),
        workflow(),
        services(),
        stack(
          "Licensing",
          [
            heading("Prints & licensing"),
            copy(
              "For an existing image, send its title, intended use and territory. Signed prints are available in editions of ten.",
            ),
            work(),
          ],
          { padding: "6% 5%" },
        ),
      ]),
      contact(
        "Contact",
        "contact",
        "Send a brief",
        "Include your shoot dates, location, budget range and where the photographs will appear.",
        "Send brief",
        workflow(),
        answers("Working together", [
          [
            "What does a quote include?",
            "We itemise creative fees, production, travel, post-production and the requested usage period.",
          ],
          [
            "Can our team join remotely?",
            "We can arrange a live review link and a producer to collect notes during the shoot.",
          ],
          [
            "What files will we receive?",
            "Print-ready TIFFs and web JPEGs in your agreed crops. Additional formats can be specified in the brief.",
          ],
        ]),
        invitation(
          "Looking for an existing image?",
          "Find the series name and include it in your message for a print or licensing quote.",
          work(),
          blush,
        ),
      ),
    ],
  }
}

function ridge() {
  const highlight = { background: "#d9fa82", color: "#12251f" }
  const dates = () =>
    stack(
      "Departure calendar",
      [
        heading("Upcoming departures"),
        ...[
          [
            "14–15 June",
            "Lake loop",
            "Two days beside the water. Start at the boathouse at 09:00 and return after lunch on Sunday. €320.",
          ],
          [
            "7–11 July",
            "High traverse",
            "Five days over the passes with four nights in mountain huts. Meet at the valley station at 07:30. €960.",
          ],
          [
            "5–6 September",
            "Lake loop",
            "Our autumn departure follows the same circuit with a longer stop for photography on the second morning. €320.",
          ],
        ].map(([date, name, summary]) =>
          grid(
            date,
            [
              stack(name, [
                label(date),
                heading(name, "3", { fontSize: "clamp(25px,2.7cqw,50px)" }),
              ]),
              copy(summary),
              link("Join   ↗", "/join", { alignSelf: "center" }),
            ],
            "3fr 5fr 2fr",
            { padding: "2% 0", alignItems: "center", borderTop: "1px dashed #183f31" },
          ),
        ),
      ],
      { ...highlight, padding: "6% 5%" },
    )
  const logistics = () =>
    answers("Trail logistics", [
      [
        "What does the fee cover?",
        "A guide, shared rooms, breakfast and dinner. Bring money for lunches, transport to the meeting point and personal extras.",
      ],
      [
        "What if conditions change?",
        "Your guide reviews the forecast each evening. We may use a lower trail or shorten the day and will explain changes at breakfast.",
      ],
      [
        "Can I come alone?",
        "Yes. We organise shared rooms and introduce the group by email a week before departure.",
      ],
    ])
  const trips = () => link("Find a route  ↗", "/routes")
  const join = () => link("Join a trek  ↗", "/join")
  return {
    theme: {
      ink: "#edf4e8",
      paper: "#12251f",
      accent: "#376643",
      heading: "Space Grotesk, sans-serif",
    },
    home: [
      composition(
        "trail-guide",
        stack(
          "Route finder",
          [
            stack(
              "Expedition desk",
              [
                label("▲   DOLOMITES   /   FIELD GUIDE     № 08"),
                heading("Pick a trail.", "1", {
                  fontSize: "clamp(58px,7cqw,124px)",
                  fontWeight: "700",
                  letterSpacing: "-.07em",
                }),
              ],
              { gap: "12px" },
            ),
            composition(
              "trail-map",
              node(
                "Tabs",
                {},
                {},
                [
                  ["Lake loop", "lake", "2 days", "Easy", "€320", "Lago di Braies", "01"],
                  ["High traverse", "trail", "5 days", "Challenging", "€960", "Alta Via 1", "02"],
                ].map(([route, photo, days, grade, price, location, num]) =>
                  stack(
                    route,
                    [
                      motion(
                        image(photo as Photo, "100%", {
                          position: "absolute",
                          width: "100%",
                          left: "0",
                          top: "0",
                        }),
                        "Drift",
                        0,
                        2200,
                      ),
                      composition(
                        "track",
                        node(
                          "Image",
                          {
                            src: "/assets/editions/track-" + num + ".svg",
                            alt: "Illustrated trail profile",
                          },
                          {
                            position: "absolute",
                            width: "58%",
                            top: "6%",
                            left: "3%",
                            height: "85%",
                            objectFit: "fill",
                          },
                        ),
                      ),
                      motion(
                        composition(
                          "permit",
                          stack(
                            "Route card",
                            [
                              label("TREK  " + num + "    /    " + location),
                              heading(route, "2", {
                                fontWeight: "700",
                                fontSize: "clamp(32px,3.8cqw,74px)",
                              }),
                              node(
                                "Text",
                                { text: days + "     •     " + grade + "     •     " + price },
                                { fontSize: "15px", fontWeight: "600" },
                              ),
                              node(
                                "Text",
                                {
                                  text:
                                    num === "01"
                                      ? "Forest paths and a night at a lakeside lodge. Four hours on foot each day."
                                      : "Link three mountain huts along high ridges. Six-hour stages and up to 900 m of climbing.",
                                },
                                { lineHeight: "1.5" },
                              ),
                              link("Route details   ↗", "/routes", {
                                background: "#183f31",
                                borderRadius: "6px",
                              }),
                            ],
                            {
                              background: "#f8f7e9",
                              color: "#163729",
                              padding: "3cqw",
                              gap: "18px",
                              width: "33%",
                              borderRadius: "12px",
                              boxShadow: "0 16px 46px #0f271e55",
                            },
                          ),
                        ),
                        "Rise",
                        120,
                      ),
                    ],
                    {
                      alignItems: "flex-end",
                      overflow: "hidden",
                      padding: "4%",
                      minHeight: "clamp(420px,39cqw,740px)",
                      borderRadius: "14px",
                    },
                  ),
                ),
                "Compare routes",
              ),
            ),
          ],
          { padding: "3% 4% 4%", background: "#f0efdc", color: "#163729", gap: "2cqw" },
        ),
      ),
      grid(
        "Departures",
        [
          heading("Small groups.\nBig climbs."),
          stack("Season", [
            copy(
              "From the shores of Lago di Braies to the high passes of Alta Via 1. Six hikers per guide, June to September.",
            ),
            trips(),
          ]),
        ],
        "1fr 1fr",
        { background: "#d9fa82", color: "#12251f" },
      ),
      grid(
        "Trek comparison",
        [
          stack("Lake loop", [
            motion(image("lake", "clamp(270px,34cqw,540px)", { borderRadius: "16px" }), "Rise"),
            label("01   /   2 days   /   June & September"),
            heading("Two days by the lake"),
            copy(
              "Follow the edge of the forest to a family-run lodge, then spend the second morning exploring the quiet end of the lake.",
            ),
            trips(),
          ]),
          stack("High traverse", [
            motion(
              image("trail", "clamp(270px,34cqw,540px)", { borderRadius: "16px" }),
              "Rise",
              140,
            ),
            label("02   /   5 days   /   July"),
            heading("Above the timberline"),
            copy(
              "Carry a light pack between huts over five days. The longest stage climbs 900 metres before lunch.",
            ),
            join(),
          ]),
        ],
        "1fr 1fr",
        { alignItems: "start" },
      ),
      dates(),
      feature(
        "camp",
        "Nights outside",
        "The field guide",
        "What to carry, how we cook and where we sleep after a long day on the trail.",
        link("Get prepared  ↗", "/guide"),
      ),
      logistics(),
      invitation(
        "Meet your group",
        "Choose a route and send us a recent hike. We’ll help match your pace to a departure.",
        join(),
        highlight,
      ),
    ],
    pages: [
      page("Routes", "routes", [
        intro("Pick your pace", "Guiding and accommodation included"),
        feature(
          "lake",
          "Lake loop",
          "2 days • Easy • €320",
          "Start beside the boathouse and follow forest paths to a lakeside lodge. Expect four hours on foot each day and a long lunch by the water.",
          join(),
        ),
        feature(
          "trail",
          "High traverse",
          "5 days • Challenging • €960",
          "Link three mountain huts along exposed ridges. For experienced hikers comfortable with six-hour days and 900 metres of ascent.",
          join(),
        ),
        dates(),
        logistics(),
        invitation(
          "Not sure which route fits?",
          "Tell us the longest walk you’ve enjoyed recently and how much climbing you’d like to do.",
          join(),
        ),
      ]),
      page("Field guide", "guide", [
        intro("Before you go", "Packing & logistics"),
        feature(
          "camp",
          "Camp life",
          "Dinner at 18:30",
          "We share supper at the hut and carry lunch for the next day. Let us know about dietary needs when you request a place.",
          trips(),
        ),
        feature(
          "trail",
          "Pack light",
          "30 L • Day pack",
          "Bring broken-in boots, rain gear, a warm layer, a headlamp and two water bottles. We send the meeting point and route notes a week before departure.",
          join(),
        ),
        columns(
          "Departure checklist",
          [
            [
              "Two weeks out",
              "Travel",
              "Book a night in the valley before the trek. Check the meeting point in your route notes before booking the bus.",
            ],
            [
              "The day before",
              "Equipment",
              "Pack a hut liner, small towel and spare socks. Keep waterproof layers near the top of your pack.",
            ],
            [
              "At the start",
              "Group briefing",
              "Meet the guide, check the route together and agree on regrouping points for the first stage.",
            ],
          ],
          highlight,
        ),
        logistics(),
        invitation(
          "Choose your trail",
          "Compare distance, daily climb and overnight stops before choosing a trip.",
          trips(),
        ),
      ]),
      contact(
        "Join",
        "join",
        "Walk with us",
        "Send your route, preferred month, group size and a little about your hiking experience. We’ll confirm dates and places by email.",
        "Request a place",
        dates(),
        columns("Booking process", [
          [
            "01",
            "Route check",
            "We review your experience and talk through the daily climbs before offering a place.",
          ],
          [
            "02",
            "Hold a bed",
            "We send the departure details and a deposit request. Your booking is confirmed when the deposit arrives.",
          ],
          [
            "03",
            "Meet the guide",
            "Receive the trip pack and join a short group call to cover equipment and arrival plans.",
          ],
        ]),
        logistics(),
        invitation(
          "Before you pack",
          "See what the huts provide, what to bring and how a day on the route runs.",
          link("Field guide", "/guide"),
          highlight,
        ),
      ),
    ],
  }
}

type Entry = {
  name: "Stride" | "Pulse" | "Offset" | "Luna" | "Cove" | "Frame" | "Ridge"
  category: string
  cover: Photo
  count: number
  build: (listing: (source: string) => Block) => SiteDesign
}
export const recommended: Entry[] = [
  { name: "Stride", category: "Sneaker e-shop", cover: "scarlet", count: 12, build: stride },
  { name: "Pulse", category: "Workflow SaaS", cover: "pulse", count: 6, build: pulse },
  { name: "Offset", category: "Creative agency", cover: "headphones", count: 8, build: offset },
  { name: "Luna", category: "Italian restaurant", cover: "dough", count: 6, build: luna },
  { name: "Cove", category: "Boutique hotel", cover: "sea", count: 4, build: cove },
  { name: "Frame", category: "Fashion photography", cover: "red", count: 4, build: frame },
  { name: "Ridge", category: "Outdoor adventures", cover: "peak", count: 4, build: ridge },
]

export function fullSite(docs: Library, entry: Entry, listing: (source: string) => Block) {
  const design = entry.build(listing)
  interiors(entry.name, design)
  const { theme, home, pages, products, productLayout } = design
  if (productLayout) docs.productTemplate.nodes = productLayout
  for (const product of products || []) docs[product.id] = product
  Object.assign(docs.site.data, theme, { edition: entry.name })
  docs.home.nodes = home
  pages.forEach((p, index) => {
    p.data.order = String(index + 1)
    docs[p.id] = p
  })
  const links = [docs.home, ...pages.filter((p) => p.data.nav === "yes")].map((p) =>
    node("Text", { text: p.title, href: "/" + p.slug }, { fontSize: "14px" }),
  )
  const copyright = label("© " + docs.site.title)
  const directory = stack("Site links", links, {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: "20px",
  })
  const signature = heading(docs.site.title, "2", {
    fontSize: "clamp(52px,9cqw,160px)",
    lineHeight: "1.12",
  })
  switch (entry.name) {
    case "Luna":
      docs.footer.nodes = [
        stack(
          "House address",
          [label("✦    Trastevere    ✦"), signature, copy("Via della Scala 18, Roma"), directory],
          { padding: "6%", textAlign: "center", alignItems: "center" },
        ),
      ]
      break
    case "Pulse":
      docs.footer.nodes = [
        grid(
          "Workspace",
          [
            stack("Product", [copyright, copy("Workflows for design, engineering and support.")]),
            directory,
          ],
          "1fr 1fr",
          { borderTop: "1px solid #474661", alignItems: "center" },
        ),
      ]
      break
    case "Offset":
      docs.footer.nodes = [
        stack(
          "Colophon",
          [directory, signature, label("Amsterdam    /    Independent design office")],
          { padding: "4% 5%" },
        ),
      ]
      break
    case "Cove":
      docs.footer.nodes = [
        grid(
          "Hotel directory",
          [
            stack("Location", [signature, label("Oia   /   Santorini")]),
            stack("Discover", links, { alignItems: "flex-start" }),
          ],
          "3fr 1fr",
        ),
      ]
      break
    case "Ridge":
      docs.footer.nodes = [
        stack("Trailhead", [label("▲   " + docs.site.title + "    /    Dolomites"), directory], {
          padding: "4% 5%",
          borderTop: "1px dashed #82978c",
          flexDirection: "row",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }),
      ]
      break
    case "Stride":
      docs.footer.nodes = [
        stack("Store directory", [directory, signature], {
          textTransform: "uppercase",
          padding: "4% 5%",
        }),
      ]
      break
    case "Frame":
      docs.footer.nodes = [
        stack("Credits", [copyright, link("Back to index  ↑", "/")], {
          padding: "4%",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid currentColor",
        }),
      ]
  }
  return docs
}
