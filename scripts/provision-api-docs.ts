import { styleDocs } from "./style-api-docs"
import { nativeGuide } from "../src/builder/nativeGuide"
import { upgradeGuide } from "../src/builder/writeGuide"
// Operator-only command. Never run on application startup or replace an edited guide.
import { prismaClient as db } from "../src/lib/prisma-client"
import { provisionProject } from "../src/builder/createProject"
import { guideHome } from "../src/builder/siteApiGuide"
import { validateRelease } from "../src/builder/model"
import { change, workspace } from "../src/builder/repository"

async function provision() {
  const email = process.argv[2]
  if (!email || !email.includes("@")) throw Error("Provide an existing account email")
  const user = await db.user.findUniqueOrThrow({ where: { email }, select: { id: true } })
  const subdomain = "docs"
  const url = "https://meindesk.gr/prototype/docs"
  const existing = await db.site.findUnique({ where: { subdomain } })
  if (existing && (existing.userId !== user.id || existing.url !== url)) throw Error("Website already taken")
  const style = process.argv[3] === "--style-guide"
  if (style && !existing) throw Error("Missing docs site")
  const form = new FormData()
  for (const [k, v] of Object.entries({
    title: "Meindesk API Docs",
    subdomain,
    url,
    starter: "Blank",
    mode: "builder",
    description: "Sites API reference, guides and interactive playground",
  }))
    form.set(k, v)
  const site =
    existing ||
    (await db.$transaction(
      (tx) =>
        provisionProject(tx, user.id, form, (docs) => {
          docs.home = guideHome()
          validateRelease(docs)
        }),
      { timeout: 30000 },
    ))
  const w = await workspace(site.id)
  if (!w || w.docs.home?.data.sitesGuide !== "v2") throw Error("Unexpected website")
  if (style && (!w.release || w.draft.home !== w.live.home)) throw Error("Review existing edits manually")
  if (!w.release) {
    if (w.generation !== 0) throw Error("Review existing edits manually")
    await change(site.id, user.id, { op: "publish", generation: 0, ids: Object.keys(w.docs) })
  }
  const rebuild = process.argv[3] === "--native-guide"
  if ((style || rebuild || process.argv[3] === "--write-guide") && w.release) {
    if (w.draft.home !== w.live.home) throw Error("Pending home changes")
    const updated = style ? styleDocs(w.docs.home) : upgradeGuide(w.docs.home)
    if ((rebuild && nativeGuide(w.docs.home)) || updated) {
      validateRelease(w.docs)
      const saved = await change(site.id, user.id, {
        op: "save",
        generation: w.generation,
        changes: [w.docs.home],
        deleted: [],
        label: style
          ? "Redesign API docs with Canvas templates"
          : rebuild
            ? "Rebuild documentation with native layers"
            : "Document scoped API writes",
      })
      await change(site.id, user.id, { op: "publish", generation: saved.generation, ids: ["home"] })
    }
  }
  console.log("Published documentation", site.id)
}
provision()
  .catch((e) => {
    console.error("Docs setup failed", e.code || e.name)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
