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
export async function mediaUsage(siteId: string, tx: Tx = db) {
  const [site, totals] = await Promise.all([
    tx.site.findUniqueOrThrow({
      where: { id: siteId },
      select: { subscription: { select: { status: true, plan: true } } },
    }),
    tx.studioAsset.aggregateRaw({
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
          folder: 1,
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
    folders: await folderList(db, siteId),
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
      await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt))
    }
  }
}
export async function uploadMedia(
  siteId: string,
  file: File,
  alt = "",
  caption = "",
  replace?: { id: string; version: string },
  destination: unknown = null,
) {
  if (!file.size || file.size > fileLimit || !mediaTypes.includes(file.type))
    throw Error("Choose an image, video or audio file up to 4 MB.")
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!matchesFile(file.type, bytes))
    throw Error("The file does not match the selected media type.")
  return serialize(siteId, async (tx) => {
    const { plan, used } = await mediaUsage(siteId, tx)
    if (replace) {
      const id = assetId.parse(replace.id)
      const current = await tx.studioAsset.findFirst({
        where: { id, siteId, private: false, mime: { startsWith: "image/" } },
      })
      if (!current || !file.type.startsWith("image/"))
        throw Error("Choose a supported image in this site's library.")
      if (imageVersion(current.data) !== replace.version)
        throw Error("This image changed. Reopen the image to edit the latest version.")
      checkMediaLimit(plan, used - current.data.byteLength, bytes.length)
      await tx.studioAsset.update({
        where: { id, siteId, private: false },
        data: { mime: file.type, data: bytes },
      })
      return { id, name: current.name, src: mediaURL(siteId, id) }
    }
    checkMediaLimit(plan, used, bytes.length)
    const folder = await checkFolder(tx, siteId, destination)
    const asset = await tx.studioAsset.create({
      data: {
        siteId,
        private: false,
        folder,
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
const folderName = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[^/\\\x00-\x1f]+$/)
const mediaIds = z
  .array(assetId)
  .min(1)
  .transform((ids) => [...new Set(ids)])
async function folderList(tx: Tx, siteId: string) {
  const row = await tx.studioWorkspace.findUnique({
    where: { siteId },
    select: { mediaFolders: true },
  })
  return row?.mediaFolders ?? []
}
async function checkFolder(tx: Tx, siteId: string, value: unknown) {
  if (value === null) return null
  const name = z.string().parse(value)
  if (!(await folderList(tx, siteId)).includes(name))
    throw Error("Folder not found. Refresh the library.")
  return name
}
function joinFolder(parent: string | null, name: string) {
  return parent ? parent + "/" + name : name
}
function childName(value: unknown) {
  const name = folderName.parse(value).normalize("NFC")
  if (["all files", "unfiled", ".", ".."].includes(name.toLowerCase()))
    throw Error("Choose a different folder name.")
  return name
}
async function saveFolders(tx: Tx, siteId: string, folders: string[]) {
  if (new Set(folders.map((f) => f.toLowerCase())).size !== folders.length)
    throw Error("A folder with that name already exists here. Rename it first.")
  await tx.studioWorkspace.update({
    where: { siteId },
    data: { mediaFolders: { set: folders } },
    select: { id: true },
  })
}
export function createMediaFolder(siteId: string, value: unknown, parent: unknown = null) {
  const label = childName(value)
  return serialize(siteId, async (tx) => {
    const folders = await folderList(tx, siteId)
    const name = joinFolder(await checkFolder(tx, siteId, parent), label)
    await saveFolders(tx, siteId, [...folders, name])
    return { name }
  })
}
const folderEdit = z.discriminatedUnion("op", [
  z.object({ op: z.literal("mediaFolderRename"), source: z.string(), name: z.string() }),
  z.object({ op: z.literal("mediaFolderMove"), source: z.string(), parent: z.string().nullable() }),
  z.object({ op: z.literal("mediaFolderDelete"), source: z.string() }),
])
export function editMediaFolder(siteId: string, input: unknown) {
  const change = folderEdit.parse(input)
  const source = change.source
  return serialize(siteId, async (tx) => {
    const folders = await folderList(tx, siteId)
    if (!folders.includes(source)) throw Error("Folder not found. Refresh the library.")
    const parts = source.split("/")
    const label = parts.pop()!
    const parent = parts.join("/") || null
    const inside = (path: string) => path === source || path.startsWith(source + "/")
    if (change.op === "mediaFolderMove" && change.parent && inside(change.parent))
      throw Error("A folder cannot be moved into itself or a subfolder.")
    const deleting = change.op === "mediaFolderDelete"
    const destination = deleting
      ? parent
      : change.op === "mediaFolderRename"
        ? joinFolder(parent, childName(change.name))
        : joinFolder(await checkFolder(tx, siteId, change.parent), label)
    const remap = (path: string) =>
      path === source ? destination : joinFolder(destination, path.slice(source.length + 1))
    const next = folders
      .filter((path) => !deleting || path !== source)
      .map((path) => (inside(path) ? remap(path)! : path))
    await saveFolders(tx, siteId, next)
    // Promote parents first when deleting, including repeated names such as A/A.
    for (const path of folders.filter(inside).sort((a, b) => a.length - b.length)) {
      const folder = remap(path)
      if (folder !== path)
        await tx.studioAsset.updateMany({
          where: { siteId, private: false, folder: path },
          data: { folder },
        })
    }
    return { name: destination }
  })
}
export function moveMedia(siteId: string, value: unknown, destination: unknown) {
  const ids = mediaIds.parse(value)
  return serialize(siteId, async (tx) => {
    const folder = await checkFolder(tx, siteId, destination)
    const result = await tx.studioAsset.updateMany({
      where: { siteId, private: false, id: { in: ids } },
      data: { folder },
    })
    if (result.count !== ids.length) throw Error("Selection changed. Refresh the library.")
    return result
  })
}
function availableName(label: string, used: Set<string>, limit: number) {
  const dot = limit === 240 ? label.lastIndexOf(".") : -1
  const extension = dot > 0 && label.length - dot <= 16 ? label.slice(dot) : ""
  const base = label.slice(0, label.length - extension.length)
  let name = label
  for (let n = 1; used.has(name.toLowerCase()); n++) {
    const suffix = (n === 1 ? " copy" : " copy " + n) + extension
    name = base.slice(0, limit - suffix.length) + suffix
  }
  used.add(name.toLowerCase())
  return name
}

// A copy has its own asset ID. Keep bytes server-side and commit the entire
// tree in one transaction so quota or lookup failures leave no partial copy.
export function copyMedia(siteId: string, input: unknown) {
  const { source, destination } = z
    .object({ source: z.union([mediaIds, z.string().min(1)]), destination: z.string().nullable() })
    .parse(input)
  return serialize(siteId, async (tx) => {
    const parent = await checkFolder(tx, siteId, destination)
    let root: string | null = null
    const paths = new Map<string, string>()
    const usedNames = new Set<string>()
    if (typeof source === "string") {
      const folders = await folderList(tx, siteId)
      if (!folders.includes(source)) throw Error("Folder not found. Refresh the library.")
      const inside = (name: string) => name === source || name.startsWith(source + "/")
      if (parent && inside(parent)) throw Error("Choose a destination outside the copied folder.")
      const siblings = folders.filter(
        (path) => (path.split("/").slice(0, -1).join("/") || null) === parent,
      )
      root = joinFolder(
        parent,
        availableName(
          source.split("/").at(-1)!,
          new Set(siblings.map((path) => path.split("/").at(-1)!.toLowerCase())),
          64,
        ),
      )
      for (const path of folders.filter(inside)) paths.set(path, root + path.slice(source.length))
      await saveFolders(tx, siteId, [...folders, ...paths.values()])
    } else {
      const names = await tx.studioAsset.findMany({
        where: {
          siteId,
          private: false,
          ...(parent
            ? { folder: parent }
            : { OR: [{ folder: null }, { folder: { isSet: false } }] }),
        },
        select: { name: true },
      })
      for (const item of names) usedNames.add(item.name.toLowerCase())
    }
    const assets = await tx.studioAsset.findMany({
      where: {
        siteId,
        private: false,
        ...(typeof source === "string"
          ? { folder: { in: [...paths.keys()] } }
          : { id: { in: source } }),
      },
      select: { id: true },
    })
    if (Array.isArray(source) && assets.length !== source.length)
      throw Error("Selection changed. Refresh the library.")
    const { plan, used } = await mediaUsage(siteId, tx)
    let incoming = 0
    const ids: string[] = []
    for (const { id } of assets) {
      const asset = await tx.studioAsset.findUniqueOrThrow({
        where: { id, siteId, private: false },
        select: { name: true, alt: true, caption: true, mime: true, data: true, folder: true },
      })
      incoming += asset.data.byteLength
      checkMediaLimit(plan, used, incoming)
      const folder = typeof source === "string" ? paths.get(asset.folder!)! : parent
      const name =
        typeof source === "string" ? asset.name : availableName(asset.name, usedNames, 240)
      const copy = await tx.studioAsset.create({
        data: { ...asset, name, folder, siteId, private: false },
        select: { id: true },
      })
      ids.push(copy.id)
    }
    return { ids, root }
  })
}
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
  const ids = mediaIds.parse(Array.isArray(id) ? id : [id])
  const urls = new Set(ids.map((key) => mediaURL(siteId, key)))
  const referenced = (value: unknown) => {
    const text = JSON.stringify(value) ?? ""
    return (
      text
        .match(/\/api\/studio\/[a-f0-9]{24}\/images\/[a-f0-9]{24}/g)
        ?.some((url) => urls.has(url)) ?? false
    )
  }
  return serialize(siteId, async (tx) => {
    const w = await tx.studioWorkspace.findUniqueOrThrow({
      where: { siteId },
      select: { draft: true, live: true },
    })
    const site = await tx.site.findUniqueOrThrow({
      where: { id: siteId },
      select: { settings: true },
    })
    if (referenced(site.settings))
      throw Error("Used by website settings. Remove the reference first.")
    for (const snapshot of [w.draft, w.live]) {
      const docs = await materialize(siteId, snapshot as Record<string, string>, tx)
      const used = Object.values(docs).find((doc) => referenced(doc))
      if (used)
        throw Error(
          "Used by “" +
            used.title +
            "”. Remove the reference from drafts and published content first.",
        )
    }
    // Classic articles are stored separately from studio versions.
    let after: string | undefined
    while (true) {
      const articles: { id: string; title: string }[] = await tx.article.findMany({
        where: { siteId, ...(after ? { id: { gt: after } } : {}) },
        orderBy: { id: "asc" },
        take: 50,
        select: {
          id: true,
          title: true,
          cover: true,
          html: true,
          content: true,
          metadata: true,
          excerpt: true,
        },
      })
      const used = articles.find(referenced)
      if (used)
        throw Error("Used by “" + used.title + "”. Remove the reference from the article first.")
      if (articles.length < 50) break
      after = articles.at(-1)!.id
    }
    const result = await tx.studioAsset.deleteMany({
      where: { id: { in: ids }, siteId, private: false },
    })
    if (result.count !== ids.length) throw Error("Selection changed. Refresh the library.")
    return { id: ids[0], count: result.count }
  })
}
