import { imageVersion } from "./imageVersion"
import { prismaClient as db } from "@/lib/prisma-client"
import type { Prisma } from "@/generated/client"
import { fileLimit, mediaTypes, mediaURL, type MediaLibrary, type MediaItem } from "./media"
import { materialize } from "./repository"
import { z } from "zod"

// Decimal MB. Unrecognized or inactive subscriptions have Free storage.
const plans: Record<string, number> = { Free: 250_000_000 }
export function checkMediaLimit(plan: string, used: number, incoming: number) {
  if (used + incoming > (Object.hasOwn(plans, plan) ? plans[plan] : plans.Free))
    throw Error(
      "The " + plan + " Media Bucket is full. Remove unused files or choose a smaller file.",
    )
}
function planName(subscription: { plan: string; status: string } | null) {
  return subscription?.status === "active" && Object.hasOwn(plans, subscription.plan)
    ? subscription.plan
    : "Free"
}
type Tx = Prisma.TransactionClient
const matching = (siteId: string) => ({ $match: { siteId: { $oid: siteId }, private: false } })
export async function mediaUsage(siteId: string) {
  const [site, totals] = await Promise.all([
    db.site.findUniqueOrThrow({
      where: { id: siteId },
      select: { subscription: { select: { status: true, plan: true } } },
    }),
    db.studioAsset.aggregateRaw({
      pipeline: [
        matching(siteId),
        { $group: { _id: null, used: { $sum: { $binarySize: "$data" } } } },
      ],
    }),
  ])
  const plan = planName(site.subscription)
  const rows = totals as unknown as { used: number }[]
  return { plan, limit: plans[plan], used: rows[0]?.used ?? 0 }
}
export async function mediaLibrary(siteId: string, viewer: string): Promise<MediaLibrary> {
  const site = await db.site.findUniqueOrThrow({
    where: { id: siteId },
    select: { userId: true, subscription: { select: { status: true, plan: true } } },
  })
  const plan = planName(site.subscription)
  // Project only metadata. Legacy uploads have no size column.
  const assets = (await db.studioAsset.aggregateRaw({
    pipeline: [
      matching(siteId),
      { $sort: { _id: -1 } },
      {
        $project: {
          _id: 0,
          id: { $toString: "$_id" },
          date: { $toString: { $toDate: "$_id" } },
          name: 1,
          mime: 1,
          alt: { $ifNull: ["$alt", ""] },
          caption: { $ifNull: ["$caption", ""] },
          size: { $binarySize: "$data" },
        },
      },
    ],
  })) as unknown as MediaItem[]
  const items = assets.map((a) => ({ ...a, src: mediaURL(siteId, a.id) }))
  return {
    items,
    owner: site.userId === viewer,
    limit: plans[plan],
    plan,
    used: items.reduce((sum, a) => sum + a.size, 0),
  }
}
function matchesFile(mime: string, bytes: Uint8Array) {
  const header = Buffer.from(bytes.subarray(0, 40)).toString("latin1")
  switch (mime) {
    case "image/png":
      return header.startsWith("\x89PNG\r\n\x1a\n")
    case "image/jpeg":
      return header.startsWith("\xff\xd8\xff")
    case "image/gif":
      return /^GIF8[79]a/.test(header)
    case "image/webp":
      return header.startsWith("RIFF") && header.slice(8, 12) === "WEBP"
    case "image/avif":
      return header.slice(4, 8) === "ftyp" && /avi[fs]/.test(header)
    case "audio/mpeg":
      return header.startsWith("ID3") || (bytes[0] === 255 && (bytes[1] & 224) === 224)
    case "audio/ogg":
      return header.startsWith("OggS")
    case "audio/wav":
      return header.startsWith("RIFF") && header.slice(8, 12) === "WAVE"
    case "video/mp4":
      return header.slice(4, 8) === "ftyp" && !/avi[fs]/.test(header)
    case "video/webm":
      return header.startsWith("\x1a\x45\xdf\xa3")
    default:
      return false
  }
}
async function serialize<T>(siteId: string, run: (tx: Tx) => Promise<T>): Promise<T> {
  // The shared write forces competing requests to retry against the new usage.
  for (let attempt = 0; ; attempt++) {
    try {
      return await db.$transaction(
        async (tx) => {
          await tx.studioWorkspace.update({
            where: { siteId },
            data: { mediaRevision: { increment: 1 } },
            select: { id: true },
          })
          return run(tx)
        },
        { timeout: 15000 },
      )
    } catch (e) {
      if (attempt >= 3 || (e as { code: string }).code !== "P2034") throw e
    }
  }
}
export async function uploadMedia(
  siteId: string,
  file: File,
  alt = "",
  caption = "",
  replace?: { id: string; version: string },
) {
  if (!file.size || file.size > fileLimit || !mediaTypes.includes(file.type))
    throw Error("Choose an image, video or audio file up to 4 MB.")
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!matchesFile(file.type, bytes))
    throw Error("The file does not match the selected media type.")
  return serialize(siteId, async (tx) => {
    const site = await tx.site.findUniqueOrThrow({
      where: { id: siteId },
      select: { subscription: { select: { status: true, plan: true } } },
    })
    const plan = planName(site.subscription)
    const [total] = (await tx.studioAsset.aggregateRaw({
      pipeline: [
        matching(siteId),
        { $group: { _id: null, used: { $sum: { $binarySize: "$data" } } } },
      ],
    })) as unknown as { used: number }[]
    if (replace) {
      const id = assetId.parse(replace.id)
      const current = await tx.studioAsset.findFirst({
        where: { id, siteId, private: false, mime: { startsWith: "image/" } },
      })
      if (!current || !file.type.startsWith("image/"))
        throw Error("Choose a supported image in this site's library.")
      if (imageVersion(current.data) !== replace.version)
        throw Error("This image changed. Reopen the image to edit the latest version.")
      checkMediaLimit(plan, (total?.used || 0) - current.data.byteLength, bytes.length)
      await tx.studioAsset.update({
        where: { id, siteId, private: false },
        data: { mime: file.type, data: bytes },
      })
      return { id, name: current.name, src: mediaURL(siteId, id) }
    }
    checkMediaLimit(plan, total?.used || 0, bytes.length)
    const asset = await tx.studioAsset.create({
      data: {
        siteId,
        private: false,
        mime: file.type,
        name: file.name.slice(0, 240),
        alt: alt.slice(0, 512),
        caption: caption.slice(0, 1500),
        data: bytes,
      },
      select: { id: true, name: true },
    })
    return { ...asset, src: mediaURL(siteId, asset.id) }
  })
}
const assetId = z.string().regex(/^[a-f0-9]{24}$/)
export async function updateMedia(siteId: string, body: unknown) {
  const { id, ...data } = z
    .object({
      id: assetId,
      name: z.string().trim().min(1).max(240),
      alt: z.string().max(512),
      caption: z.string().max(1500),
    })
    .parse(body)
  return db.studioAsset.update({
    where: { id, siteId, private: false },
    data,
    select: { id: true, name: true },
  })
}
export async function deleteMedia(siteId: string, id: unknown) {
  const key = assetId.parse(id)
  return serialize(siteId, async (tx) => {
    const w = await tx.studioWorkspace.findUniqueOrThrow({
      where: { siteId },
      select: { draft: true, live: true },
    })
    const site = await tx.site.findUniqueOrThrow({
      where: { id: siteId },
      select: { settings: true },
    })
    if (JSON.stringify(site.settings).includes(mediaURL(siteId, key)))
      throw Error("Used by website settings. Remove the reference first.")
    for (const snapshot of [w.draft, w.live]) {
      const docs = await materialize(siteId, snapshot as Record<string, string>, tx)
      const used = Object.values(docs).find((doc) =>
        JSON.stringify(doc).includes(mediaURL(siteId, key)),
      )
      if (used)
        throw Error(
          "Used by “" +
            used.title +
            "”. Remove the reference from drafts and published content first.",
        )
    }
    return tx.studioAsset.delete({
      where: { id: key, siteId, private: false },
      select: { id: true },
    })
  })
}
