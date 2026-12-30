import { requireAuth, requireSiteOwnership, createErrorResponse } from "@/lib/security/route-auth"
import { issueKey, listKeys, revokeKey } from "@/builder/siteKeys"
import { ZodError } from "zod"
type Params = { params: Promise<{ siteId: string }> }
const headers = { "Cache-Control": "private, no-store" }
export async function GET(req: Request, { params }: Params) {
  try {
    const { siteId } = await params
    const { user } = await requireAuth()
    await requireSiteOwnership(siteId, user.id)
    return Response.json(await listKeys(siteId, user.id), { headers })
  } catch (e) {
    return createErrorResponse(e)
  }
}
export async function POST(req: Request, { params }: Params) {
  try {
    if (
      req.headers.get("x-meindesk-keys") !== "manage" ||
      !req.headers.get("content-type")?.startsWith("application/json") ||
      ["cross-site", "same-site"].includes(req.headers.get("sec-fetch-site") || "")
    )
      return new Response(null, { status: 403 })
    const { siteId } = await params
    const { user } = await requireAuth()
    await requireSiteOwnership(siteId, user.id)
    const input = await req.json()
    if (req.method === "DELETE") {
      if (typeof input?.handle !== "string" || !/^\w{20}$/.test(input.handle))
        return new Response(null, { status: 400 })
      const result = await revokeKey(siteId, user.id, input.handle)
      return new Response(null, { status: result.count ? 204 : 404, headers })
    }
    return Response.json(await issueKey(siteId, user.id, input), { status: 201, headers })
  } catch (e) {
    if (e instanceof ZodError || e instanceof SyntaxError)
      return Response.json(
        { error: "Check the key name, expiry and permissions." },
        { status: 400, headers },
      )
    return createErrorResponse(e)
  }
}
export { POST as DELETE }
