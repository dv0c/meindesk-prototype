import { randomBytes } from "node:crypto"
import { open } from "node:fs/promises"
import { resolve, sep } from "node:path"
import bcrypt from "bcrypt"
import { prismaClient as db } from "../src/lib/prisma-client"
import { newDoc } from "../src/builder/starters"
import { node } from "../src/builder/model"
import { provisionProject } from "../src/builder/createProject"

async function main() {
  const file = resolve(process.argv[2] || ".")
  if (file === process.cwd() || file.startsWith(process.cwd() + sep))
    throw Error("Choose a private file outside the repository")
  const base = new URL(process.argv[3] || "http://localhost:3001")
  if (base.hostname !== "localhost" || base.protocol !== "http:")
    throw Error("Expected the local Prototype origin")
  const handle = await open(file, "wx", 0o600)
  try {
    const username = "demo-" + randomBytes(6).toString("hex")
    const email = username + "@example.invalid"
    const password = randomBytes(18).toString("base64url")
    const hashedPassword = await bcrypt.hash(password, 12)
    const form = new FormData()
    const siteUrl = new URL(base.origin)
    siteUrl.hostname = username + ".localhost"
    for (const [key, value] of Object.entries({
      title: "Milos Studio",
      starter: "Studio",
      type: "studio",
      mode: "builder",
      subdomain: username,
      url: siteUrl.origin,
    }))
      form.set(key, value)
    const project = await db.$transaction(
      async (tx) => {
        const user = await tx.user.create({
          data: { email, username, name: "Alex", hashedPassword, role: "USER" },
          select: { id: true },
        })
        const site = await provisionProject(tx, user.id, form, (docs) => {
          const places = newDoc("collection", "Places")
          docs[places.id] = places
          for (const [title, location, cover, excerpt] of [
            [
              "Klima",
              "Milos",
              "/images/milos.svg",
              "Τα πολύχρωμα σύρματα του οικισμού δίπλα στο κύμα.",
            ],
            [
              "Pollonia",
              "Milos",
              "/images/harbour.svg",
              "Πρωινός περίπατος κατά μήκος της προκυμαίας.",
            ],
          ]) {
            const place = newDoc("item", title, places.id)
            Object.assign(place.data, { [places.fields[0].id]: location, cover, excerpt })
            place.nodes = [
              node("Heading", { text: title }, { fontSize: "52px" }),
              node("Image", { src: cover, alt: title }, { width: "100%", maxHeight: "480px" }),
              node("Text", { text: excerpt }),
            ]
            docs[place.id] = place
          }
          docs.journal.nodes.push(
            node("Button", { text: "Explore places", link: places.id }, { margin: "5%" }),
          )
        })
        const root = base.origin + "/prototype/" + site.id
        await handle.writeFile(
          [
            "Prototype by MeinDesk",
            base.origin + "/login",
            "",
            "Email  " + email,
            "Password  " + password,
            "",
            base.origin + "/dashboard/" + site.id,
            root + "/builder/home",
            root + "/articles/milos",
            root + "/cms",
            "",
            "Ο λογαριασμός έχει δικό του project. Οι αλλαγές αποθηκεύονται στη βάση.",
            "Η δημοσίευση ενημερώνει την ιστοσελίδα και το δημόσιο CMS API.",
            "Φύλαξε τον κωδικό ιδιωτικά. Το email είναι δοκιμαστικό και δεν δέχεται μηνύματα.",
          ].join("\n") + "\n",
        )
        return site
      },
      { timeout: 45000 },
    )
    console.log("Created demo project", project.id, email)
  } finally {
    await handle.close()
  }
}
main()
  .catch((error) => {
    console.error("Provisioning failed", error.code || error.name)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
