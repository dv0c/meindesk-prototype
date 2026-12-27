import type { Block, Dict } from "./model"
import {
  composition as mark,
  grid,
  heading,
  image,
  label,
  link,
  motion,
  stack,
  type Photo,
  type SiteDesign,
} from "./siteBlocks"

function style(block: Block, props: Dict) {
  Object.assign((block.styles.desktop ??= {}), props)
  return block
}
const pin = (block: Block) => mark("pin", block)
const plate = (photo: Photo, height = "42cqw") =>
  mark("plate", image(photo, "clamp(260px," + height + ",760px)"))
const flush = { padding: "0", gap: "0" }
const upright = { alignItems: "flex-start", textAlign: "left", background: "transparent" }
function spread(name: string, left: Block, right: Block, columns = "1fr 1fr") {
  const b = grid(name, [left, right], columns, flush)
  b.styles.phone = { ...flush, gridTemplateColumns: "1fr" }
  return b
}
function cover(title: Block, photo: Block) {
  return mark("cinema", spread("Cover", photo, title, "1fr"))
}
function issue(number: string, text: string) {
  return stack(
    "Issue",
    [label(number), heading(text, "2", { fontSize: "clamp(32px,5cqw,82px)" })],
    { padding: "6%" },
  )
}

// Compose the native blocks once at creation. Reordering or deleting a block later
// doesn't require preserving a particular hierarchy in the renderer.
export function interiors(edition: string, { pages, productLayout }: SiteDesign) {
  const sections = Object.fromEntries(pages.map((d) => [d.slug, d.nodes]))
  switch (edition) {
    case "Stride": {
      const { shop, lookbook, fit, help, cart } = sections
      shop[0] = mark(
        "sprint",
        spread(
          "Track",
          style(shop[0], { padding: "8%", background: "#dbff44" }),
          plate("scarlet", "26cqw"),
          "3fr 2fr",
        ),
      )
      lookbook[0] = cover(lookbook[0], plate("shoe", "53cqw"))
      for (const row of lookbook.slice(1, 4)) {
        pin(row.children.find((x) => x.type === "Stack")!)
        style(
          row.children.find((x) => x.type === "Image")!,
          { height: "clamp(360px,58cqw,900px)" },
        )
      }
      fit[0] = mark("measure", fit[0])
      pin(fit[1].children[0])
      help[0] = mark(
        "service",
        spread("Service desk", help[0], plate("runner", "24cqw"), "2fr 1fr"),
      )
      pin(help[1].children[1])
      cart[0] = mark("receipt", cart[0])
      if (productLayout) {
        const [product] = productLayout
        pin(product.children[1])
        mark("equipment", product)
      }
      break
    }
    case "Pulse": {
      const { teams, integrations, pricing, demo } = sections
      const tour = sections["product-tour"]
      const [intro, steps, board] = tour
      style(board.children[1], { gridTemplateColumns: "2fr 3fr", gap: "2cqw" })
      tour.splice(
        0,
        3,
        mark("console", spread("Live report", style(intro, upright), board, "4fr 5fr")),
        mark("pipeline", steps),
      )
      const [lead, lanes] = teams
      teams.splice(
        0,
        2,
        grid(
          "Team timeline",
          [
            pin(style(lead, { ...upright, padding: "4%" })),
            mark("timeline", stack("Handoffs", lanes.children, { gap: "6cqw" })),
          ],
          "4fr 5fr",
        ),
      )
      integrations[0] = mark("orbit", integrations[0])
      mark("sockets", integrations[1])
      pricing[0] = mark("billing", pricing[0])
      mark("subscriptions", pricing[1])
      pin(pricing[3].children[0])
      const [meeting, request] = demo
      const [agenda, form] = request.children
      demo.splice(
        0,
        2,
        mark(
          "appointment",
          grid(
            "Session",
            [stack("Schedule", [style(meeting, { ...upright, padding: "0" }), agenda]), pin(form)],
            "5fr 4fr",
          ),
        ),
        mark(
          "milestones",
          stack("After the call", [label("After the call  /  Getting started")], {
            padding: "3% 5% 0",
          }),
        ),
      )
      break
    }
    case "Offset": {
      const { work, services, studio, contact, mono, afterhours, soft } = sections
      mark("directory", work[0])
      work
        .slice(1, 4)
        .forEach((b, i) =>
          style(mark("sheet", b), {
            background: ["#ffea44", "#ff785d", "#c9acff"][i],
            color: "#141414",
          }),
        )
      services[0] = mark("stencil", services[0])
      services.slice(1, 4).forEach((b, i) => {
        pin(b.children[0])
        if (i === 1) b.children.reverse()
      })
      studio.splice(
        0,
        2,
        mark("office", spread("Inside Offset", studio[1], studio[0], "3fr 2fr")),
        issue("Amsterdam / Studio visit", "Room for eight."),
      )
      contact[0] = mark("mail", contact[0])
      pin(contact[1].children[0])
      mono.splice(
        0,
        2,
        mark("sleeve", spread("Record sleeve", mono[0], mono[1], "4fr 5fr")),
        stack("Catalogue number", [label("01    /    MONO AUDIO    +    SOUND SYSTEMS")], {
          padding: "2% 5%",
          borderTop: "1px solid",
        }),
      )
      afterhours.splice(
        0,
        2,
        cover(afterhours[0], afterhours[1]),
        mark("ticker", issue("02   /   WAYFINDING", "↗     ↘     ↗     ↘")),
      )
      soft[0] = mark("serum", soft[0])
      mark("bottle", soft[1])
      const [brief, concept, production] = mono.slice(2, 5)
      const single = { gridTemplateColumns: "1fr" }
      mono.splice(
        2,
        3,
        grid(
          "Case notes",
          [
            pin(style(brief, single)),
            stack("Process", [style(concept, single), style(production, single)]),
          ],
          "2fr 3fr",
        ),
      )
      afterhours[4] = mark(
        "set-list",
        stack("Festival production", afterhours[4].children, {
          background: "#151513",
          color: "white",
          padding: "5%",
        }),
      )
      soft.splice(2, 2, grid("Art direction", [style(soft[2], single), style(soft[3], single)]))
      mark("samples", soft[3])
      break
    }
    case "Luna": {
      const { menu, wine, story, events, reserve } = sections
      const courses = menu.slice(1, -1).filter((b) => b.type === "Stack")
      const index = courses.map((course, i) => {
        const id = "course-" + i
        course.p.anchor = id
        return link(course.name, "#" + id, {
          padding: "4px",
          background: "transparent",
          color: "inherit",
          fontSize: "18px",
        })
      })
      const carta = stack("Course index", [menu[0], ...index, plate("pasta", "16cqw")], {
        alignItems: "center",
        gap: "6px",
      })
      menu.splice(
        0,
        menu.length - 1,
        mark(
          "carta",
          spread("The menu", pin(carta), stack("Courses", menu.slice(1, -1)), "2fr 3fr"),
        ),
        plate("dough", "25cqw"),
        issue("Fatto a mano", "Pasta rolled every morning."),
      )
      wine.splice(0, 3, mark("cellar", spread("Cellar door", wine[0], wine[2], "3fr 2fr")), wine[1])
      style(wine[0].children[0], { background: "#571c29", color: "#fff6de" })
      mark("vintage", wine[2])
      story[0] = mark("family", story[0])
      pin(story[1].children[1])
      pin(story[2].children[0])
      events[0] = cover(events[0], plate("dinner", "46cqw"))
      mark("banquet", events[2])
      reserve.splice(
        0,
        3,
        mark("place-setting", spread("At the table", reserve[2], reserve[0], "2fr 3fr")),
        reserve[1],
      )
      pin(reserve[1].children[0])
      break
    }
    case "Cove": {
      const { rooms, island, stay } = sections
      rooms[0] = mark("keys", rooms[0])
      rooms.slice(1, 3).forEach((b, i) => {
        pin(b.children[1])
        style(b.children[0], { height: "clamp(390px,58cqw,940px)" })
        if (i) mark("reverse-room", b)
      })
      island[0] = mark(
        "almanac",
        spread("Island almanac", island[0], plate("sea", "48cqw"), "2fr 3fr"),
      )
      island[0].children[0].children.push(label("36° 28′ N    ·    25° 22′ E"))
      mark("itinerary", island[2])
      const invite = stay[0].children[0]
      invite.children.unshift(plate("pool", "24cqw"))
      pin(invite)
      mark("checkin", stay[0])
      break
    }
    case "Frame": {
      const { work, studio, contact } = sections
      const [title, prints] = work
      mark("folio", title)
      mark("contact-sheet", prints)
      prints.children.forEach((b, i) => motion(b, i % 2 ? "Rise" : "Curtain", 60 * i, 880))
      const [about, portrait] = studio
      const [shot, bio] = portrait.children
      studio.splice(
        0,
        2,
        spread(
          "Self portrait",
          pin(shot),
          stack("Profile", [about, style(bio, { padding: "9%" })]),
          "4fr 5fr",
        ),
        mark(
          "film",
          grid(
            "Film strip",
            (["face", "style", "red"] as const).map((key) => plate(key, "21cqw")),
            "repeat(3,1fr)",
            { padding: "2%", gap: "1%" },
          ),
        ),
      )
      contact[0].children[0].children.push(plate("red", "26cqw"))
      mark("credits", contact[0])
      break
    }
    case "Ridge": {
      const { routes, guide, join } = sections
      routes[0].children.push(
        stack(
          "Route key",
          [
            link("01   Lake loop   ↓", "#lake-loop"),
            link("02   High traverse   ↓", "#high-traverse"),
          ],
          { flexDirection: "row", flexWrap: "wrap", gap: "12px" },
        ),
      )
      routes[0] = cover(routes[0], plate("peak", "43cqw"))
      routes.slice(1, 3).forEach((row, i) => {
        mark("waypoint", row)
        row.p.anchor = i ? "high-traverse" : "lake-loop"
        pin(row.children[1])
        row.children[1].children.unshift(
          label(i ? "▲  02    /    RIDGELINE" : "◉  01    /    LAKESIDE"),
        )
        if (i) row.children.reverse()
      })
      guide[0] = mark("fieldbook", guide[0])
      const [, camp, pack] = guide
      guide.splice(
        1,
        2,
        grid(
          "Trail notebook",
          [pin(camp.children[0]), stack("Around camp", [camp.children[1], pack.children[1]])],
          "5fr 4fr",
        ),
        mark("panorama", pack.children[0]),
      )
      const [request, calendar] = join
      request.children[0].children.unshift(label("Expedition permit   /   Alpine series"))
      mark("permit-form", request)
      mark("departures", calendar)
      pin(request.children[0])
      break
    }
  }
}
