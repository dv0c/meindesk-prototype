import { encode, decode } from "next-auth/jwt"
import { createHash, randomBytes } from "node:crypto"
import { prismaClient as db } from "@/lib/prisma-client"
import { materialize, workspace, json } from "./repository"
import { releaseMap, validateRelease, type Dict } from "./model"

const kind = "client-preview"
const lifetime = 7 * 24 * 60 * 60 * 1000
const hash = (key: string) => createHash("sha256").update(key).digest("hex")

function linkSecret() {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
  return secret ? "preview-link-storage:" + secret : null
}
type StoredPreview = {
  revisions: Dict
  sealed?: string
  page?: string
  selection?: boolean
  name?: string
}
function unpack(value: unknown) {
  const data = value as StoredPreview
  return typeof data.revisions === "object" ? data : null
}

function linkName(value: string) {
  if (typeof value !== "string" || value.length > 80) throw Error("Invalid preview name")
  return value.trim().replace(/\s+/gu, " ")
}

export async function renamePreview(siteId: string, author: string, id: string, value: string) {
  const name = linkName(value)
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) throw Error("Invalid preview")
  const where = { id, siteId, author, kind, createdAt: { gt: new Date(Date.now() - lifetime) } }
  const row = await db.studioVersion.findFirstOrThrow({ where, select: { snapshot: true } })
  const data = unpack(row.snapshot) ?? { revisions: row.snapshot as Dict }
  const result = await db.studioVersion.updateMany({
    where,
    data: { snapshot: json({ ...data, name }) },
  })
  if (!result.count) throw Error("Preview unavailable")
  return name
}

export async function makePreview(
  siteId: string,
  author: string,
  generation: number,
  ids?: string[],
  start = "home",
  name = "",
) {
  const w = await workspace(siteId)
  if (!w || w.generation !== generation) return null
  if (
    ids &&
    (!Array.isArray(ids) ||
      !ids.length ||
      ids.some(
        (id) =>
          typeof id !== "string" || (!Object.hasOwn(w.draft, id) && !Object.hasOwn(w.live, id)),
      ))
  )
    return null
  const revisions = ids ? releaseMap(w.docs, w.draft, w.live, ids) : w.draft
  validateRelease(ids ? await materialize(siteId, revisions) : w.docs)
  const key = randomBytes(32).toString("hex")
  await db.studioVersion.deleteMany({
    where: { siteId, kind, createdAt: { lte: new Date(Date.now() - lifetime) } },
  })
  const secret = linkSecret()
  const sealed = secret
    ? await encode({ secret, maxAge: lifetime / 1000, token: { siteId, author, key } })
    : ""
  const page = typeof start === "string" && Object.hasOwn(revisions, start) ? start : "home"
  const row = await db.studioVersion.create({
    data: {
      siteId,
      author,
      kind,
      label: hash(key),
      previewOpens: 0,
      snapshot: json({ revisions, sealed, page, selection: !!ids, name: linkName(name) }),
    },
  })
  return row.id + "." + key
}

function previewFilter(token: string) {
  if (typeof token !== "string") return null
  if (!/^[a-f0-9]{24}\.[a-f0-9]{64}$/.test(token)) return null
  const [id, key] = token.split(".")
  return { id, kind, label: hash(key), createdAt: { gt: new Date(Date.now() - lifetime) } }
}

export async function recordPreviewOpen(token: string, viewer?: string) {
  const where = previewFilter(token)
  if (!where) return
  const row = await db.studioVersion.findFirst({
    where,
    select: { siteId: true, author: true, previewOpens: true },
  })
  if (!row || row.author === viewer) return
  const site = await db.site.findFirst({
    where: { id: row.siteId, userId: row.author },
    select: { id: true },
  })
  if (!site) return
  // Initialize older links only if another simultaneous visit hasn't done so.
  if (row.previewOpens == null) {
    await db.studioVersion.updateMany({
      where: { ...where, OR: [{ previewOpens: null }, { previewOpens: { isSet: false } }] },
      data: { previewOpens: 0 },
    })
  }
  await db.studioVersion.updateMany({
    where,
    data: { previewOpens: { increment: 1 }, previewLastOpenedAt: new Date() },
  })
}

export async function readPreview(token: string) {
  const where = previewFilter(token)
  if (!where) return null
  const row = await db.studioVersion.findFirst({ where })
  if (!row) return null
  const site = await db.site.findFirst({
    where: { id: row.siteId, userId: row.author },
    select: { id: true },
  })
  if (!site) return null
  return {
    siteId: site.id,
    docs: await materialize(site.id, unpack(row.snapshot)?.revisions ?? (row.snapshot as Dict)),
  }
}

export async function removePreviews(siteId: string) {
  await db.studioVersion.deleteMany({ where: { siteId, kind } })
}

export async function listPreviews(siteId: string, author: string) {
  const rows = await db.studioVersion.findMany({
    where: { siteId, author, kind, createdAt: { gt: new Date(Date.now() - lifetime) } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      snapshot: true,
      label: true,
      previewOpens: true,
      previewLastOpenedAt: true,
    },
  })
  const secret = linkSecret()
  return Promise.all(
    rows.map(async (row) => {
      const data = unpack(row.snapshot)
      let path = ""
      if (secret && data?.sealed) {
        const token = await decode({ secret, token: data.sealed }).catch(() => null)
        if (
          token?.siteId === siteId &&
          token.author === author &&
          typeof token.key === "string" &&
          hash(token.key) === row.label
        ) {
          path =
            "/prototype/preview/" +
            row.id +
            "." +
            token.key +
            "?page=" +
            encodeURIComponent(data.page || "home")
        }
      }
      return {
        id: row.id,
        opens: row.previewOpens ?? 0,
        lastOpened: row.previewLastOpenedAt?.getTime() ?? null,
        name: data?.name || "",
        created: +row.createdAt,
        expires: +row.createdAt + lifetime,
        path,
        page: data?.page,
        selection: data?.selection,
      }
    }),
  )
}

export async function removePreview(siteId: string, author: string, id: string) {
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) throw Error("Invalid preview")
  await db.studioVersion.deleteMany({ where: { id, siteId, author, kind } })
}
