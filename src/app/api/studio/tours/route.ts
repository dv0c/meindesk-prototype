import { getAuthSession } from "@/lib/auth"
import { readProgress, saveProgress } from "@/builder/tourRepository"
import { tourArea, tourUpdate } from "@/builder/tourProgress"

export async function GET(request: Request) {
  const session = await getAuthSession()
  const area = tourArea.safeParse(new URL(request.url).searchParams.get("area"))
  if (!session && area.success && area.data.startsWith("demo-")) {
    return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } })
  }
  if (!session) return new Response(null, { status: 401 })
  if (!area.success) return new Response(null, { status: 400 })
  return Response.json(await readProgress(session.user.id, area.data), {
    headers: { "Cache-Control": "private, no-store" },
  })
}

export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 })
  const session = await getAuthSession()
  if (!session) return new Response(null, { status: 401 })
  const update = tourUpdate.safeParse(await request.json().catch(() => null))
  if (!update.success) return new Response(null, { status: 400 })
  await saveProgress(session.user.id, update.data)
  return new Response(null, { status: 204 })
}
