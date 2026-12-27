import { node, type Library } from "./model"
import {
  columns,
  invitation,
  answers,
  feature,
  link,
  heading,
  copy,
  stack,
  grid,
  image,
  label,
} from "./siteBlocks"

export function expandClassic(docs: Library, type: string) {
  const home = docs.home.nodes
  const journal = () => link("Browse the journal", "/journal")
  const enquire = () => link("Get in touch", "/contact")
  const visit = () =>
    columns("Visit the studio", [
      [
        "Weekdays",
        "At the harbour",
        "Our front door faces the fishing boats in Adamas. Follow the quay past the bakery and look for the painted shutters.",
      ],
      [
        "10:00–17:00",
        "By appointment",
        "Send us your preferred time before visiting. For video calls, include your time zone and two possible dates.",
      ],
      [
        "Within two days",
        "A personal reply",
        "A member of our team reads every note. Include any deadlines in your first message so we can confirm availability.",
      ],
    ])
  if (type === "Studio") {
    home[0].children.splice(
      -1,
      0,
      grid("Selected projects", [
        image("music", "clamp(280px,35cqw,540px)"),
        stack("Stage work", [
          label("Live   /   Athens"),
          heading("Light on stage"),
          copy(
            "A set of looping light studies for a summer tour. We mapped the colours of the set to each song and delivered a cue sheet for the touring crew.",
          ),
        ]),
      ]),
      columns("Creative services", [
        [
          "01",
          "Direction",
          "Treatments, campaign concepts and a visual system that carries across a shoot, a book and a live set.",
        ],
        [
          "02",
          "Editorial",
          "Portraits and location stories, from the first scouting trip to a print-ready sequence.",
        ],
        [
          "03",
          "Stage visuals",
          "Art direction for projections, screen tests and rehearsal support for touring productions.",
        ],
      ]),
      invitation(
        "Read the location diary",
        "Notes from the ferry, the studio and the stretches of coast where we work.",
        journal(),
      ),
      stack(
        "Commissions",
        [
          heading("Commission a project"),
          copy(
            "Include your dates, location and final formats. We’ll reply with a proposed team and schedule.",
          ),
          node("Form", { text: "Send a brief" }),
        ],
        { padding: "6%" },
      ),
    )
    docs.journal.nodes.push(
      invitation(
        "From the field",
        "Our journal follows the people and places behind each shoot. Visit the studio page for selected commissions.",
        link("Studio", "/"),
      ),
    )
    return docs
  }
  if (type === "Landing") {
    home.splice(
      2,
      0,
      columns("Weekend plan", [
        [
          "Friday",
          "Meet in Adamas",
          "Join the group on the harbour at six for dinner, a route briefing and a first look at the weekend map.",
        ],
        [
          "Saturday",
          "High ground",
          "Follow the old path from Plaka to the ridge. After a picnic, descend to the coast for a swim.",
        ],
        [
          "Sunday",
          "The fishing villages",
          "Walk through the small coves around Klima. We’ll return to the port at three for the afternoon departures.",
        ],
      ]),
      feature(
        "trail",
        "A small walking group",
        "Eight guests   /   Two nights",
        "The €380 weekend includes a guide, a shared twin room, two breakfasts and trail transfers. Arrange your own ferry and evening meals.",
        link("Ask about dates", "#contact"),
      ),
    )
  }
  if (type === "Blog") {
    home.push(
      feature(
        "sea",
        "Letters from the Aegean",
        "From the editor",
        "We follow the island calendar from the first spring crossings to the last autumn market. Start with a harbour walk or choose a story by subject.",
        journal(),
      ),
      invitation(
        "How we report",
        "Meet the people behind our field guides and read about our editing process.",
        link("About the journal", "/about"),
      ),
    )
    docs.journal.nodes.unshift(
      stack(
        "Archive",
        [
          heading("Field notes", "1"),
          copy(
            "Search places, authors and topics from our archive of independent island reporting.",
          ),
        ],
        { padding: "6% 5% 0" },
      ),
    )
    docs.journal.nodes.push(
      invitation(
        "Behind the stories",
        "Learn how our writers check routes, collect photographs and revisit places as the seasons change.",
        link("Meet the editors", "/about"),
      ),
    )
    docs.about.nodes.push(
      columns("Editorial standards", [
        [
          "Reporting",
          "On the ground",
          "We walk each itinerary and speak with local hosts before recommending a stop.",
        ],
        [
          "Photography",
          "Original frames",
          "Our photographers keep a record of the season and light so readers know when each scene was made.",
        ],
        [
          "Updates",
          "Second visits",
          "We revisit the routes every spring and mark changes to access, transport and opening hours.",
        ],
      ]),
      invitation("Explore the archive", "Browse by island, author or subject.", journal()),
    )
    for (const story of Object.values(docs).filter((d) => d.kind === "article")) {
      const west = story.id === "milos"
      story.nodes.push(
        stack(
          "Notebook",
          [
            heading(west ? "Down to the boats" : "Breakfast on the quay"),
            copy(
              west
                ? "The last bend opens onto a row of painted doors. Each hides a boat shed, wide enough to pull a small fishing boat onto the floor when winter winds arrive."
                : "The square fills gradually. A baker carries a tray of warm cheese pies across the road and the first tables move out into the sun.",
            ),
            copy(
              west
                ? "We stayed above the waterline and watched the colours change from the public path. On the way back the lights in Plaka came on one by one."
                : "Follow the water past the last café and the view opens towards Kimolos. We sat on the harbour wall until the little ferry turned into the channel.",
            ),
            journal(),
          ],
          { padding: "4% 6%", maxWidth: "760px", margin: "auto" },
        ),
      )
    }
  }
  if (type === "Business") {
    const practice = () =>
      columns("Services", [
        [
          "01",
          "Site visits",
          "A half day with your team to map guest arrivals, signage and the questions visitors ask most often.",
        ],
        [
          "02",
          "Guest guides",
          "We write and design a welcome booklet, local map and practical room notes in Greek and English.",
        ],
        [
          "03",
          "Seasonal updates",
          "Before opening week we confirm local listings and refresh digital guides, menus and printed inserts.",
        ],
      ])
    home.push(
      practice(),
      feature(
        "pool",
        "A six-room retreat",
        "Hospitality project",
        "A family hotel needed a better way to explain the village to guests. We drew a pocket map, tested it on foot and translated the route notes.",
        link("See our services", "/services"),
      ),
      invitation(
        "Preparing for opening day?",
        "Send the number of rooms, opening date and languages you need.",
        enquire(),
      ),
    )
    docs.services.nodes = [
      stack(
        "Offer",
        [
          heading("Guest communications", "1"),
          copy(
            "From first booking to the walk back to the ferry, we help visitors find their way around the island.",
          ),
        ],
        { padding: "6%" },
      ),
      practice(),
      answers("Project planning", [
        [
          "How long does a guide take?",
          "Allow four weeks for interviews, writing, design and proofing, plus printing time.",
        ],
        [
          "Can you update an existing map?",
          "Yes. Share the source files and a list of changes so we can quote a revision.",
        ],
        [
          "Do you arrange printing?",
          "We can coordinate proofs and delivery with the island print shop.",
        ],
      ]),
      invitation(
        "Request a proposal",
        "Tell us where your property is and when you welcome your first guests.",
        enquire(),
      ),
    ]
  }
  if (type === "Portfolio" || type === "Directory") {
    const places = type === "Directory"
    const list = Object.values(docs).find((d) => d.kind === "collection")!
    const explore = () => link(places ? "All places" : "All projects", "/c/" + list.slug)
    const guide = () =>
      columns(
        places ? "A day on Milos" : "Our process",
        places
          ? [
              [
                "08:30",
                "Adamas",
                "Pick up a loaf and olives at the morning market. The bus stop is just behind the quay.",
              ],
              [
                "12:00",
                "Plaka",
                "Follow the lanes past the museum and stop for lunch in the shaded square.",
              ],
              [
                "17:30",
                "Klima",
                "Walk down to the boathouses for the last light, leaving time to return before dark.",
              ],
            ]
          : [
              [
                "01",
                "Fieldwork",
                "We collect colours, lettering and textures from the buildings and boats around each project.",
              ],
              [
                "02",
                "First proofs",
                "We compare two directions on real maps, packaging or signs before choosing one with the client.",
              ],
              [
                "03",
                "Handover",
                "The final set includes artwork, print specifications and practical examples for the next season.",
              ],
            ],
      )
    home.push(
      guide(),
      invitation(
        places ? "Share a local tip" : "Commission a series",
        places
          ? "Help us keep the guide current with a new opening or a correction."
          : "We take on three illustration projects each season. Share your brief and print date.",
        enquire(),
      ),
    )
    list.nodes.unshift(
      stack(
        "Index",
        [
          heading(list.title, "1"),
          copy(
            places
              ? "Search by village and open a listing for directions and timing."
              : "Explore our island identities and illustrated commissions.",
          ),
        ],
        { padding: "6% 5% 0" },
      ),
    )
    list.nodes.push(
      guide(),
      invitation(
        "Talk to the team",
        places ? "Send feedback on a listing." : "Ask about availability for your project.",
        enquire(),
      ),
    )
    for (const item of Object.values(docs).filter((d) => d.kind === "item")) {
      const klima = item.data.excerpt === "Klima"
      item.nodes.push(
        grid("Notes", [
          heading(places ? "Plan a visit" : "The commission"),
          stack("Notes", [
            label(item.data.excerpt),
            copy(
              places
                ? klima
                  ? "The village sits below Trypiti. Leave the car above the harbour and follow the lane to the water. The painted boathouses are private homes."
                  : "Start near the ferry quay in the early morning. Follow the fruit stalls towards the bakery and bring a bag for cheese and preserves."
                : klima
                  ? "We translated the colours of the boathouse doors into a family of marks for an island guesthouse. The identity runs across keys, room cards and linen tags."
                  : "A hand-drawn map traces the harbour from the ferry ramp to the fishing boats. We printed the first run in two inks on recycled stock.",
            ),
            explore(),
          ]),
        ]),
        guide(),
      )
    }
  }
  if (docs.contact && docs.about) {
    docs.about.nodes.push(
      visit(),
      invitation(
        "Come by the studio",
        "Tell us what you’re planning and we’ll arrange a time to meet.",
        enquire(),
      ),
    )
    docs.contact.nodes.push(
      visit(),
      invitation(
        "Meet the team",
        "Find out where we work and how to arrange a visit.",
        link("About us", "/about"),
      ),
    )
  }
  if (type === "Store") {
    const shipping = () =>
      answers("Orders & delivery", [
        [
          "Where do you ship?",
          "We dispatch from Milos to Greece and other EU destinations. Check the fee in your cart.",
        ],
        [
          "Can I send a gift?",
          "Send a message with your order number and a short note for the recipient before dispatch.",
        ],
        [
          "What if a print arrives damaged?",
          "Keep the packaging and send us the order number so we can arrange a replacement.",
        ],
      ])
    home.push(
      feature(
        "sea",
        "Made from the shore",
        "Small editions",
        "We sketch each harbour by hand. Our printer tests the colour on uncoated stock before numbering the edition.",
        link("Visit the shop", "/shop"),
      ),
      shipping(),
    )
    docs.shop.nodes.unshift(
      stack(
        "Shop",
        [
          heading("Island editions", "1"),
          copy("Choose a linen journal or a numbered print from the latest run."),
        ],
        { padding: "6% 5% 0" },
      ),
    )
    docs.shop.nodes.push(
      shipping(),
      invitation(
        "Buying for a shop?",
        "Ask about minimum quantities, samples and lead times.",
        enquire(),
      ),
    )
    docs.contact.nodes.push(visit(), shipping())
    docs.cart.nodes.push(
      shipping(),
      invitation(
        "Need help with an order?",
        "Include your order reference so we can find the parcel.",
        enquire(),
      ),
    )
    docs.productTemplate.nodes.push(shipping())
    for (const d of Object.values(docs).filter((d) => d.kind === "product"))
      d.nodes = [
        stack(
          "Materials",
          [
            heading("Materials & finish"),
            copy(
              d.data.cover === "/images/journal.svg"
                ? "A stitched spine opens flat for drawing across the spread. Choose a sand or ocean linen cover with 120 blank pages."
                : "Choose A4 or A3. Each print is signed in pencil and packed flat with a backing board. Frame sold separately.",
            ),
            link("Back to the shop", "/shop"),
          ],
          { padding: "5%" },
        ),
      ]
  }
  return docs
}
