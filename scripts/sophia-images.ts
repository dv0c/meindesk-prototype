import { matchShareLayout, matchArticleNavigation } from "./sophia-share"
import { prismaClient as db } from "../src/lib/prisma-client"
import { workspace, change } from "../src/builder/repository"
import { uploadMedia } from "../src/builder/mediaStore"
import { walk, validateRelease } from "../src/builder/model"
import fs from "node:fs"
import assert from "node:assert/strict"

async function applyImages() {
  const id = process.argv[2]
  const source = process.env.MEINDESK_SITE_ID
  assert(source && id && source !== id)
  const owner = await db.site.findUniqueOrThrow({ where: { id: source }, select: { userId: true } })
  const target = await db.site.findUniqueOrThrow({
    where: { id },
    select: { userId: true, subdomain: true },
  })
  assert(
    owner.userId &&
      owner.userId === target.userId &&
      target.subdomain === "sophia-preview-" + source.slice(-8),
  )
  const w = await workspace(id)
  assert(
    w && !w.release && !Object.keys(w.live).length && w.docs.site.data.importKey === "sophia-preview-v1",
  )
  const before = JSON.stringify(w.docs)
  const files = await db.studioAsset.findMany({
    where: { siteId: id },
    select: { id: true, name: true },
  })
  const site = w.docs.site.data
  for (const file of files) {
    const key = file.name.split(".")[0]
    if (!/^[a-f0-9]{20}$/.test(key)) continue
    const variants = [640, 828, 1080, 1920]
      .map((width) => ({ src: "/sophia/" + key + "-" + width + ".webp", width }))
      .filter((v) => fs.existsSync("public" + v.src))
    if (variants.length)
      site["variants_" + file.id] = variants.map((v) => v.src + " " + v.width + "w").join(",")
  }
  const pages = Object.values(w.docs).filter(
    (d) => d.kind === "page" && ["", "contact", "biography", "ypiresies"].includes(d.slug),
  )
  for (const page of pages)
    for (const n of walk(page.nodes)) {
      if (n.type === "Image" && n.p.src?.startsWith("/api/studio/") && !n.p.sizes)
        n.p.sizes = "(max-width: 1024px) 100vw, 360px"
    }
  const name = "f4144223f7781decf6aa.webp"
  const file = files.find((f) => f.name === name)
  const icon = file
    ? "/api/studio/" + id + "/images/" + file.id
    : (
        await uploadMedia(
          id,
          new File([new Uint8Array(fs.readFileSync("public/sophia/" + name))], name, {
            type: "image/webp",
          }),
          "Facebook",
        )
      ).src
  matchShareLayout(w.docs, icon)
  matchShareLayout(w.docs, "/sophia/f4144223f7781decf6aa.png")
  matchArticleNavigation(w.docs)
  validateRelease(w.docs)
  if (before !== JSON.stringify(w.docs))
    await change(id, owner.userId, {
      op: "save",
      generation: w.generation,
      changes: [w.docs.header, w.docs.site, ...pages, w.docs.articleTemplate],
      deleted: [],
      label: "Προσαρμοσμένες εικόνες και καρουζέλ",
    })
  const fresh = await workspace(id)
  assert(fresh && !fresh.release)
  assert.deepEqual(fresh.docs, w.docs)
  console.log(fresh.generation, Object.keys(site).filter((k) => k.startsWith("variants_")).length)
}
applyImages().finally(() => db.$disconnect())
