import { getAuthSession } from "@/lib/auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { agentResponse } from "@/lib/agent-provider"
import { templateInstructions } from "@/builder/agentGuide"
export const maxDuration = 120
export async function POST(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const owner = (await getAuthSession())?.user?.id
  if (!owner) return new Response(null, { status: 401 })
  const id = (await params).key.replace(/^market-/, "community:")
  if (!(await db.studioMarketTemplate.findFirst({ where: { id, owner }, select: { id: true } })))
    return new Response(null, { status: 404 })
  return agentResponse(req, templateInstructions, owner)
}
