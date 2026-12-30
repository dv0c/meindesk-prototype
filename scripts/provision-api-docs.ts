import { presetsFor } from "../src/builder/guidePresets"
import { styleDocs } from "./style-api-docs"
import { nativeGuide } from "../src/builder/nativeGuide"
import { upgradeGuide } from "../src/builder/writeGuide"
// Operator-only command. Never run on application startup or replace an edited guide.
import { prismaClient as db } from "../src/lib/prisma-client"
import { provisionProject } from "../src/builder/createProject"
import { guideHome } from "../src/builder/siteApiGuide"
import { validateRelease } from "../src/builder/model"
import { differences } from "../src/builder/draftDiff"
import { documentSchema } from "../src/builder/documentSchema"
import { change, workspace, materialize, versions } from "../src/builder/repository"

async function provision() {
  const email = process.argv[2]
  if (!email || !email.includes("@")) throw Error("Provide an existing account email")
  const user = await db.user.findUniqueOrThrow({ where: { email }, select: { id: true } })
  const subdomain = "docs"
  const url = "https://meindesk.gr/prototype/docs"
  const existing = await db.site.findUnique({ where: { subdomain } })
  if (existing && (existing.userId !== user.id || existing.url !== url)) throw Error("Website already taken")
  const style = process.argv[3] === "--style-guide"
  const help = process.argv[3] === "--playground-help"
  const header = process.argv[3] === "--publish-header"
  if ((style || help || header) && !existing) throw Error("Missing docs site")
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
  if (header) {
    if (!w.release || !w.live.home) throw Error("Missing published guide")
    const live = (await materialize(site.id, w.live)).home
    const edits = differences(live, w.docs.home)
    const preset = w.docs.home.nodes[0]?.p.guidePreset
    if (w.docs.home.nodes[0]?.p.guideRole !== "header" || !presetsFor("Header").includes(preset)
      || edits.length !== 1 || edits[0].path.join(".") !== "nodes.0.p.guidePreset"
      || Object.keys({...w.live, ...w.draft}).some(k => k !== "home" && w.live[k] !== w.draft[k]))
      throw Error("Expected only a header preset change")
    const result = await change(site.id, user.id, { op: "publish", generation: w.generation, ids: ["home"] })
    console.log("Published header", live.nodes[0].p.guidePreset, "to", preset, result.release)
    return
  }
  if (style || help) {
    if (!w.release || !w.live.home) throw Error("Missing published guide")
    // Update both revisions independently so unfinished content stays private.
    const published = await materialize(site.id, w.live)
    const home = published.home
    if (home.data.sitesGuide !== "v2") throw Error("Unexpected published guide")
    const edits = differences(home, w.docs.home)
    console.log(
      "Draft differences",
      edits.length,
      edits.slice(0, 8).map((d) => d.path.join(".")),
    )
    if (help && [home, w.docs.home].some(page => page.data.guideLayout !== "blocks"))
      throw Error("Expected native guide")
    const apply = help ? upgradeGuide : styleDocs
    const label = help ? "API playground instructions" : "Sites API redesign"
    if (!apply(home)) {
      console.log("No matching guide update")
      return
    }
    apply(w.docs.home)
    const remaining = differences(home, w.docs.home)
    console.log("Remaining private differences", remaining.length)
    await db.$transaction(
      async (tx) => {
        const { write, save } = versions(tx, site.id, user.id)
        const live = { ...w.live },
          draft = { ...w.draft }
        await save("checkpoint", "Before " + label, draft)
        await write(live, [documentSchema.parse(home)])
        if (remaining.length) await write(draft, [documentSchema.parse(w.docs.home)])
        else draft.home = live.home
        validateRelease(await materialize(site.id, live, tx))
        await save("checkpoint", label, draft)
        const release = await save("release", "Published " + label, live)
        const result = await tx.studioWorkspace.updateMany({
          where: { siteId: site.id, generation: w.generation },
          data: { draft, live, release, generation: { increment: 1 } },
        })
        if (!result.count) throw Error("Workspace changed")
        console.log("Docs release", release)
      },
      { timeout: 30000 },
    )
    return
  }
  if (!w.release) {
    if (w.generation !== 0) throw Error("Review existing edits manually")
    await change(site.id, user.id, { op: "publish", generation: 0, ids: Object.keys(w.docs) })
  }
  const rebuild = process.argv[3] === "--native-guide"
  if ((rebuild || process.argv[3] === "--write-guide") && w.release) {
    if (w.draft.home !== w.live.home) throw Error("Pending home changes")
    const updated = upgradeGuide(w.docs.home)
    if ((rebuild && nativeGuide(w.docs.home)) || updated) {
      validateRelease(w.docs)
      const saved = await change(site.id, user.id, {
        op: "save",
        generation: w.generation,
        changes: [w.docs.home],
        deleted: [],
        label: rebuild ? "Rebuild documentation with native layers" : "Document scoped API writes",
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
