import { getAuthSession } from "@/lib/auth"
import { requireSiteOwnership } from "@/lib/security/route-auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { marketSchema, marketId, marketSite } from "@/builder/marketTemplate"
import { z } from "zod"

// Existing Mongo documents predate the visibility and revision fields.
const published = { OR: [{ unpublished: false }, { unpublished: { isSet: false } }] }
const privateHeaders = { headers: { "Cache-Control": "private, no-store" } }
export async function GET(req: Request) {
  const account = (await getAuthSession())?.user?.id
  if (!account) return new Response(null, { status: 401 })
  const query = new URL(req.url).searchParams
  const id = query.get("id")
  if (id !== null && !marketId.test(id)) return new Response(null, { status: 400 })
  if (query.get("mine") === "1") {
    const rows = await db.studioMarketTemplate.findMany({
      where: { owner: account },
      orderBy: { createdAt: "desc" },
    })
    const totals = rows.length
      ? await db.studioInstallation.groupBy({
          by: ["asset"],
          where: { asset: { in: rows.map((r) => r.id) } },
          _count: { _all: true },
        })
      : []
    const counts = new Map(totals.map((t) => [t.asset, t._count._all]))
    return Response.json(
      rows.map((r) => ({
        id: r.id,
        template: marketSchema.parse(JSON.parse(r.draftBlueprint ?? r.blueprint)),
        hasDraft: !!r.visualDraft,
        views: r.views ?? 0,
        installs: counts.get(r.id) ?? 0,
        revision: r.revision ?? 0,
        unpublished: !!r.unpublished,
      })),
      privateHeaders,
    )
  }
  const installed = query.get("installed") === "1"
  const assets =
    installed || id
      ? await db.studioInstallation.findMany({
          where: { account, asset: id || { startsWith: "community:" } },
          select: { asset: true },
        })
      : []
  const rows = await db.studioMarketTemplate.findMany({
    where: installed
      ? { id: { in: assets.map((a) => a.asset) } }
      : { ...(id ? { id } : {}), ...(assets.length ? {} : published) },
    orderBy: { createdAt: "desc" },
    select: { id: true, blueprint: true },
  })
  return Response.json(
    rows.map((r) => ({ id: r.id, template: marketSchema.parse(JSON.parse(r.blueprint)) })),
    privateHeaders,
  )
}

const target = { id: z.string().regex(marketId) }
const version = { ...target, revision: z.number().int().nonnegative() }
const mutation = z.discriminatedUnion("action", [
  z.object({ ...target, action: z.literal("view") }).strict(),
  z.object({ ...version, action: z.literal("update"), template: marketSchema }).strict(),
  z.object({ ...version, action: z.literal("unpublish") }).strict(),
  z.object({ ...version, action: z.literal("republish") }).strict(),
])
export async function PATCH(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const account = (await getAuthSession())?.user?.id
  if (!account) return new Response(null, { status: 401 })
  const parsed = mutation.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return new Response(null, { status: 400 })
  const data = parsed.data
  if (data.action === "view") {
    await db.studioMarketTemplate.updateMany({
      where: { id: data.id, owner: { not: account }, ...published },
      data: { views: { increment: 1 } },
    })
    return new Response(null, { status: 204 })
  }
  const row = await db.studioMarketTemplate.findFirst({ where: { id: data.id, owner: account } })
  if (!row) return new Response(null, { status: 404 })
  const { revision, action } = data
  if (
    (row.revision ?? 0) !== revision ||
    (action === "republish" && !row.unpublished) ||
    (action === "unpublish" && row.unpublished)
  )
    return new Response(null, { status: 409 })
  if (action === "update") {
    const previous = marketSchema.parse(JSON.parse(row.draftBlueprint ?? row.blueprint))
    if (previous.canvas || row.visualDraft)
      data.template = {...previous,name:data.template.name,description:data.template.description}
    else if (data.template.canvas) return new Response(null,{status:400})
    marketSite(data.template)
  }
  const changes =
    action === "update"
      ? row.unpublished
        ? { draftBlueprint: JSON.stringify(data.template) }
        : { blueprint: JSON.stringify(data.template) }
      : action === "unpublish"
        ? { unpublished: true }
        : {
            unpublished: false,
            blueprint: row.draftBlueprint ?? row.blueprint,
            draftBlueprint: null,
          }
  const result = await db.studioMarketTemplate.updateMany({
    where: {
      id: data.id,
      owner: account,
      ...(revision ? { revision } : { OR: [{ revision: 0 }, { revision: { isSet: false } }] }),
    },
    data: { ...changes, revision: revision + 1 },
  })
  return new Response(null, { status: result.count ? 204 : 409 })
}

const submission = z
  .object({
    siteId: z.string().regex(/^[a-f0-9]{24}$/i),
    key: z.string().uuid(),
    approved: z.literal(true),
    template: marketSchema,
  })
  .strict()
export async function POST(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const user = (await getAuthSession())?.user
  if (!user?.id) return new Response(null, { status: 401 })
  const input = submission.safeParse(await req.json().catch(() => null))
  if (!input.success) return new Response(null, { status: 400 })
  const { siteId, key, template } = input.data
  if(template.canvas)return new Response(null,{status:400})
  try {
    await requireSiteOwnership(siteId, user.id)
  } catch {
    return new Response(null, { status: 403 })
  }
  marketSite(template)
  const id = "community:" + key
  const blueprint = JSON.stringify(template)
  const row = await db.studioMarketTemplate.upsert({
    where: { id },
    create: { id, owner: user.id, blueprint },
    update: {},
  })
  if (row.owner !== user.id || row.blueprint !== blueprint)
    return new Response(null, { status: 409 })
  return Response.json({ id })
}
