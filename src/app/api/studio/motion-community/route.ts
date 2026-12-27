import { getAuthSession } from "@/lib/auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { librarySchema, publicPreset, type CommunityPost } from "@/builder/motionLibrary"
import { createHash, randomUUID } from "node:crypto"
import { z } from "zod"

const posts = () => db.studioMotionPost
export async function GET(request: Request) {
  const user = (await getAuthSession())?.user
  if (!user?.id) return new Response(null, { status: 401 })
  const args = new URL(request.url).searchParams
  const q = (args.get("q") || "").trim().slice(0, 120)
  const page = Math.max(0, Math.min(100000, parseInt(args.get("page") || "0", 10) || 0))
  const filter = args.get("filter")
  const creator = args.get("creator") || ""
  const thread = args.get("thread")
  const headers = { "Cache-Control": "private, no-store" }
  if (thread) {
    const row = await posts().findUnique({
      where: { id: thread },
      select: { owner: true, comments: true },
    })
    if (!row) return new Response(null, { status: 404 })
    const replies = (row.comments ?? []).slice().reverse()
    return Response.json(
      {
        comments: replies
          .slice(page * 15, page * 15 + 15)
          .map(({ owner, ...comment }) => ({
            ...comment,
            canDelete: owner === user.id || row.owner === user.id,
          })),
        more: replies.length > (page + 1) * 15,
      },
      { headers },
    )
  }
  const follows = await db.studioMotionFollow.findMany({
    where: { viewer: user.id },
    select: { creator: true },
  })
  const following = new Set(follows.map((f) => f.creator))
  let profile = null
  if (creator) {
    const [post, total, followers] = await Promise.all([
      posts().findFirst({
        where: { owner: creator },
        orderBy: { updated: "desc" },
        select: { author: true },
      }),
      posts().count({ where: { owner: creator } }),
      db.studioMotionFollow.count({ where: { creator } }),
    ])
    if (post)
      profile = {
        creator,
        author: post.author,
        total,
        followers,
        following: following.has(creator),
        mine: user.id === creator,
      }
  }
  const search = q
    ? {
        OR: ["title", "author", "category"].map((key) => ({
          [key]: { contains: q, mode: "insensitive" },
        })),
      }
    : {}
  const scope = creator
    ? { owner: creator }
    : filter === "Following"
      ? { owner: { in: [...following] } }
      : filter === "Favorites"
        ? { favorites: { has: user.id } }
        : filter === "Mine"
          ? { owner: user.id }
          : {}
  const ranked = !creator && filter === "Trending"
  let ids: string[] = []
  if (ranked) {
    // One point per like or distinct commenter. Halve the score after three days.
    const pattern = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const result = await posts().aggregateRaw({
      pipeline: [
        {
          $match: q
            ? {
                $or: ["title", "author", "category"].map((key) => ({
                  [key]: { $regex: pattern, $options: "i" },
                })),
              }
            : {},
        },
        {
          $project: {
            score: {
              $divide: [
                {
                  $add: [
                    1,
                    { $size: "$likes" },
                    { $size: { $setUnion: [{ $ifNull: ["$comments.owner", []] }, []] } },
                  ],
                },
                {
                  $add: [
                    1,
                    { $divide: [{ $max: [0, { $subtract: ["$$NOW", "$updated"] }] }, 259200000] },
                  ],
                },
              ],
            },
            updated: 1,
          },
        },
        { $sort: { score: -1, updated: -1, _id: -1 } },
        { $skip: page * 12 },
        { $limit: 13 },
      ],
    })
    ids = (result as unknown as { _id: string }[]).map((r) => r._id)
  }
  const rows = await posts().findMany({
    where: ranked ? { id: { in: ids } } : { ...scope, ...search },
    orderBy: [{ updated: "desc" }, { id: "desc" }],
    skip: ranked ? 0 : page * 12,
    take: 13,
  })
  if (ranked) rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  const items: CommunityPost[] = rows.slice(0, 12).map((row) => ({
    id: row.id,
    author: row.author,
    creator: row.owner,
    commentCount: row.comments?.length ?? 0,
    preset: JSON.parse(row.payload),
    mine: row.owner === user.id,
    likes: row.likes.length,
    liked: row.likes.includes(user.id),
    favorite: row.favorites.includes(user.id),
  }))
  return Response.json(
    { items, profile, more: rows.length > 12 },
    { headers: { "Cache-Control": "private, no-store" } },
  )
}

const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("follow"), id: z.string().min(1).max(128), active: z.boolean() }),
  z.object({
    action: z.literal("comment"),
    id: z.string().length(64),
    body: z.string().trim().min(1).max(800),
  }),
  z.object({
    action: z.literal("deleteComment"),
    id: z.string().length(64),
    comment: z.string().uuid(),
  }),
  z.object({ action: z.literal("publish"), id: z.string().min(1).max(120) }),
  z.object({ action: z.literal("unpublish"), id: z.string().length(64) }),
  z.object({
    action: z.enum(["likes", "favorites"]),
    id: z.string().length(64),
    active: z.boolean(),
  }),
])
export async function POST(request: Request) {
  if (
    request.headers.get("content-type") !== "application/json" ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const user = (await getAuthSession())?.user
  if (!user?.id) return new Response(null, { status: 401 })
  const result = input.safeParse(await request.json().catch(() => null))
  if (!result.success) return new Response(null, { status: 400 })
  const data = result.data
  const owner = user.id
  if (data.action === "follow") {
    if (data.id === owner) return new Response(null, { status: 400 })
    const id = JSON.stringify([owner, data.id])
    if (data.active) {
      if (!(await posts().findFirst({ where: { owner: data.id }, select: { id: true } })))
        return new Response(null, { status: 404 })
      await db.studioMotionFollow.upsert({
        where: { id },
        create: { id, viewer: owner, creator: data.id },
        update: {},
      })
    } else await db.studioMotionFollow.deleteMany({ where: { id, viewer: owner } })
  } else if (data.action === "comment") {
    const comment = {
      id: randomUUID(),
      owner,
      author: user.username || user.name || "Creator",
      body: data.body,
      created: new Date(),
    }
    const saved = await posts().updateMany({
      where: { id: data.id },
      data: { comments: { push: comment } },
    })
    if (!saved.count) return new Response(null, { status: 404 })
  } else if (data.action === "deleteComment") {
    const saved = await posts().updateMany({
      where: { id: data.id, OR: [{ owner }, { comments: { some: { id: data.comment, owner } } }] },
      data: { comments: { deleteMany: { where: { id: data.comment } } } },
    })
    if (!saved.count) return new Response(null, { status: 404 })
  } else if (data.action === "publish") {
    const library = await db.studioMotionLibrary.findUnique({ where: { id: owner } })
    const source =
      library && librarySchema.parse(JSON.parse(library.items)).find((p) => p.customId === data.id)
    if (!source) return new Response(null, { status: 404 })
    const id = createHash("sha256")
      .update(JSON.stringify([owner, source.customId]))
      .digest("hex")
    const preset = publicPreset(source, id)
    const payload = JSON.stringify(preset)
    if (Buffer.byteLength(payload) > 300000) return new Response(null, { status: 413 })
    const values = {
      author: user.username || user.name || "Creator",
      title: preset.name,
      category: preset.category || ("config" in preset ? preset.config.mode : "Keyframes"),
      payload,
      updated: new Date(),
    }
    await posts().upsert({
      where: { id },
      create: { id, owner, ...values, likes: [], favorites: [], comments: [] },
      update: values,
    })
  } else if (data.action === "unpublish") {
    const removed = await posts().deleteMany({ where: { id: data.id, owner } })
    if (!removed.count) return new Response(null, { status: 404 })
  } else {
    const { action, id, active } = data
    // Compare before replacing the list so simultaneous reactions never overwrite each other.
    for (let attempt = 0; attempt < 5; attempt++) {
      const row = await posts().findUnique({
        where: { id },
        select: { likes: true, favorites: true },
      })
      if (!row) return new Response(null, { status: 404 })
      const before = row[action]
      if (before.includes(owner) === active) break
      const next = active ? [...before, owner] : before.filter((v) => v !== owner)
      const updated = await posts().updateMany({
        where: { id, [action]: { equals: before } },
        data: { [action]: { set: next } },
      })
      if (updated.count) break
      if (attempt === 4) return new Response(null, { status: 409 })
    }
  }
  return new Response(null, { status: 204 })
}
