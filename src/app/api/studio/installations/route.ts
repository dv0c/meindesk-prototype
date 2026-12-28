import { marketId } from "@/builder/marketTemplate"
import { getAuthSession } from "@/lib/auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { catalog } from "@/builder/marketplaceCatalog"
import { z } from "zod"

export async function GET() {
  const account = (await getAuthSession())?.user?.id
  if (!account) return new Response(null, { status: 401 })
  const rows = await db.studioInstallation.findMany({
    where: { account },
    select: { asset: true },
    orderBy: { installedAt: "desc" },
  })
  return Response.json(
    rows.map((r) => r.asset),
    { headers: { "Cache-Control": "private, no-store" } },
  )
}
const action = z.object({ asset: z.string().max(180), install: z.boolean() })
export async function POST(request: Request) {
  if (
    request.headers.get("content-type") !== "application/json" ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const account = (await getAuthSession())?.user?.id
  if (!account) return new Response(null, { status: 401 })
  const result = action.safeParse(await request.json().catch(() => null))
  if (!result.success) return new Response(null, { status: 400 })
  const { asset, install } = result.data
  if (
    !catalog.some((item) => item.id === asset) &&
    !(
      marketId.test(asset) &&
      (!install ||
        (await db.studioMarketTemplate.findFirst({
          where: { id: asset, OR: [{ unpublished: false }, { unpublished: { isSet: false } }] },
          select: { id: true },
        })))
    )
  )
    return new Response(null, { status: 400 })
  const id = JSON.stringify([account, asset])
  if (install)
    await db.studioInstallation.upsert({
      where: { id },
      create: { id, asset, account },
      update: {},
    })
  else await db.studioInstallation.deleteMany({ where: { id, account } })
  return new Response(null, { status: 204 })
}
