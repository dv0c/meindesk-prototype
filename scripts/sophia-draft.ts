import fs from "node:fs"

import sharp from "sharp"
import { prismaClient as db } from "../src/lib/prisma-client"
import { provisionProject } from "../src/builder/createProject"
import { command, workspace, change } from "../src/builder/repository"
import { uploadMedia } from "../src/builder/mediaStore"
import { mediaTypes, fileLimit } from "../src/builder/media"
import { validateRelease, walk, type Library } from "../src/builder/model"

async function run() {
  const sourceId = process.env.MEINDESK_SITE_ID
  if (!sourceId) throw Error("Source site ID required")
  const source = await db.site.findUniqueOrThrow({ where: { id: sourceId }, select: { userId: true } })
  const owner = source.userId
  if (!owner) throw Error("Source owner required")
  const subdomain = "sophia-preview-" + sourceId.slice(-8)
  const prior = await db.site.findUnique({ where: { subdomain } })
  const docs: Library = JSON.parse(fs.readFileSync(process.argv[2], "utf8"))
  validateRelease(docs)
  const files = new Map<string, { name: string; mime: string; data: Buffer; alt: string }>()
  const referenced = Object.values(docs).flatMap((d) => [
    ...walk(d.nodes).map((n) => n.p),
    { src: d.data.cover, alt: d.title },
  ])
  // This icon was recovered separately from the original Next.js image cache.
  referenced.push({ src: "/sophia/f4144223f7781decf6aa.webp", alt: "Facebook" })
  for (const { src, alt } of referenced) {
    if (
      !/^\/sophia\/[a-f0-9]+\.(?:png|jpg|jpeg|webp|gif|avif)$/i.test(src) ||
      files.has(src) ||
      !fs.existsSync("public" + src)
    )
      continue
    const data = fs.readFileSync("public" + src)
    const { format } = await sharp(data).metadata()
    const mime = "image/" + (format === "heif" ? "avif" : format)
    if (!mediaTypes.includes(mime) || data.length > fileLimit) throw Error(src)
    files.set(src, { name: src.split("/").pop()!, mime, data, alt: alt || "" })
  }
  if (prior && prior.userId !== owner) throw Error("Subdomain in use")
  const form = new FormData()
  for (const [k, v] of Object.entries({
    title: "Σοφία Πλατανησιώτη · Preview",
    url: subdomain + ".invalid",
    subdomain,
    starter: "Blank",
  }))
    form.set(k, v)
  // Provision only a new, unreleased preview. A rerun verifies rather than overwrites.
  const created =
    prior ||
    (await db.$transaction(
      async (tx) => {
        const site = await provisionProject(tx, owner, form, (initial) => {
          for (const k of Object.keys(initial)) delete initial[k]
          Object.assign(initial, docs)
        })
        return site
      },
      { timeout: 45000 },
    ))
  const initial = await workspace(created.id)
  if (
    !initial ||
    initial.release ||
    initial.docs.site?.data.importKey !== docs.site.data.importKey ||
    !docs.site.data.importKey
  )
    throw Error("Not the expected draft")
  console.log("Draft", created.id)
  const existing = await db.studioAsset.findMany({
    where: { siteId: created.id },
    select: { id: true, name: true },
  })
  const links = new Map(
    existing.map((f) => ["/sophia/" + f.name, "/api/studio/" + created.id + "/images/" + f.id]),
  )
  for (const [src, f] of files) {
    if (links.has(src)) continue
    const asset = await uploadMedia(
      created.id,
      new File([new Uint8Array(f.data)], f.name, { type: f.mime }),
      f.alt,
    )
    links.set(src, asset.src)
    console.log("Media", links.size, files.size)
  }
  const changes = Object.values(initial.docs).filter((d) => {
    let changed = false
    for (const props of [d.data, ...walk(d.nodes).map((n) => n.p)])
      for (const k of ["src", "cover"]) {
        const url = links.get(props[k])
        if (url) {
          props[k] = url
          changed = true
        }
      }
    return changed
  })
  if (changes.length)
    await change(
      created.id,
      owner,
      command.parse({
        op: "save",
        generation: initial.generation,
        changes,
        deleted: [],
        label: "Αντιστοίχιση πολυμέσων",
      }),
    )
  const w = await workspace(created.id)
  if (
    !w ||
    w.release ||
    Object.keys(w.live).length ||
    Object.keys(w.docs).length !== Object.keys(docs).length
  )
    throw Error("Unexpected preview state")
  validateRelease(w.docs)
  const assets = await db.studioAsset.count({ where: { siteId: created.id } })
  console.log({
    id: created.id,
    docs: Object.keys(w.docs).length,
    assets,
    expected: files.size,
    generation: w.generation,
  })
  if (assets !== files.size) throw Error("Media count mismatch")
}
run()
  .catch((e) => {
    console.error(e.message.slice(-350))
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
