import { getAuthSession } from "@/lib/auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { marketSchema, marketId } from "@/builder/marketTemplate"
import { visualDraft, visualLibrary } from "@/builder/visualTemplate"
import { z } from "zod"

const version = z.number().int().nonnegative()
const command = z.discriminatedUnion("op", [
  z.object({ op: z.literal("save"), revision: version, generation: version, docs: visualDraft }),
  z.object({
    op: z.literal("update"),
    generation: version,
    docs: visualLibrary,
    approved: z.literal(true),
    revision: version,
  }),
])
export async function POST(req: Request, { params }: { params: Promise<{ key: string }> }) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const owner = (await getAuthSession())?.user?.id
  if (!owner) return new Response(null, { status: 401 })
  const id = (await params).key.replace(/^market-/, "community:")
  if (!marketId.test(id)) return new Response(null, { status: 400 })
  const row = await db.studioMarketTemplate.findFirst({ where: { id, owner } })
  if (!row) return new Response(null, { status: 404 })
  const input = command.safeParse(await req.json().catch(() => null))
  if (!input.success)
    return Response.json({ error: input.error.issues[0].message }, { status: 400 })
  const action = input.data
  const g = action.generation,
    revision = row.revision ?? 0
  const conflict = () =>
    Response.json(
      { error: "Template changed in another tab. Reload before continuing." },
      { status: 409 },
    )
  if (g !== (row.visualGeneration ?? 0) || action.revision !== revision) return conflict()
  const data =
    action.op === "save"
      ? { visualDraft: JSON.stringify(action.docs) }
      : (() => {
          const template = marketSchema.parse(JSON.parse(row.draftBlueprint ?? row.blueprint))
          const blueprint = JSON.stringify({ ...template, canvas: action.docs })
          return {
            visualDraft: null,
            revision: revision + 1,
            ...(row.unpublished ? { draftBlueprint: blueprint } : { blueprint }),
          }
        })()
  const result = await db.studioMarketTemplate.updateMany({
    where: {
      id,
      owner,
      AND: [
        g
          ? { visualGeneration: g }
          : { OR: [{ visualGeneration: 0 }, { visualGeneration: { isSet: false } }] },
        revision ? { revision } : { OR: [{ revision: 0 }, { revision: { isSet: false } }] },
      ],
    },
    data: { ...data, visualGeneration: g + 1 },
  })
  return result.count ? Response.json({ generation: g + 1, draft: {}, live: {} }) : conflict()
}
