import { requireAuth } from "@/lib/security/route-auth"
import { credential, savedConnection, saveConnection, forgetConnection } from "@/lib/agent-connection"

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
export async function GET() {
  const session = await requireAuth().catch(() => null)
  if (!session) return reply({ error: "Please sign in again." }, 401)
  const saved = await savedConnection(session.user.id)
  return reply(saved ? { provider: saved.provider, model: saved.model } : {})
}
export async function POST(req: Request) {
  if (
    req.headers.get("x-agent-connection") !== "1" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply({}, 403)
  const session = await requireAuth().catch(() => null)
  if (!session) return reply({ error: "Please sign in again." }, 401)
  const body = await req.json().catch(() => null)
  const id = session.user.id
  if (body?.clear === true) {
    await forgetConnection()
    return reply({})
  }
  const saved = await savedConnection(id)
  const parsed = credential.safeParse({
    provider: body?.provider,
    model: body?.model,
    key: body?.key || (saved?.provider === body?.provider ? saved?.key : undefined),
  })
  if (!parsed.success) return reply({ error: "Check the API key and model ID." }, 400)
  const { provider, model } = parsed.data
  try {
    await saveConnection(id, parsed.data)
  } catch {
    return reply({ error: "Could not save your connection. Check the server auth secret." }, 503)
  }
  return reply({ provider, model })
}
