import { builderInstructions as instructions } from "@/builder/agentGuide"
import { requireAuth, requireSiteOwnership } from "@/lib/security/route-auth"
import { agentResponse } from "@/lib/agent-provider"

export const maxDuration = 120
const fail = (error: string, status: number) => Response.json({ error }, { status })
export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  if (!/^[a-f0-9]{24}$/i.test(siteId)) return fail("Open a saved website first.", 400)
  let userId: string
  try {
    const { user } = await requireAuth()
    userId = user.id
    await requireSiteOwnership(siteId, user.id)
  } catch {
    return fail("Only the website owner can use Agent mode.", 403)
  }
  return agentResponse(req, instructions, userId)
}
