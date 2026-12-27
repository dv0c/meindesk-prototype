import { db } from "@/lib/db"
import { materialize } from "@/builder/repository"
import { allowPreview } from "@/builder/access"
import { pathOf, type Dict } from "@/builder/model"
export async function GET(req: Request, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId: siteId } = await params
  const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" }
  const missing = () => Response.json({ error: "Website not available" }, { status: 404, headers })
  if (!/^[a-f0-9]{24}$/i.test(siteId)) return missing()
  const auth = req.headers.get("authorization")
  if (
    auth !== null &&
    (!auth.startsWith("Bearer ") || !(await allowPreview(siteId, auth.slice(7)).catch(() => false)))
  )
    return Response.json({ error: "Invalid or expired preview" }, { status: 401, headers })
  const site = await db.site.findFirst({
    where: { id: siteId, status: "active" },
    select: { id: true },
  })
  if (!site) return missing()
  const w = await db.studioWorkspace.findUnique({ where: { siteId } })
  if (!w || (!auth && !w.release)) return missing()
  const docs = await materialize(siteId, (auth ? w.draft : w.live) as Dict)
  const paths: Dict = {}
  for (const d of Object.values(docs)) {
    const path = pathOf(d, docs)
    if (path) paths[path] = d.id
    if (d.kind === "product" && d.data.file) d.data.file = "private"
  }
  return Response.json(
    { schema: 1, siteId, preview: !!auth, version: auth ? w.generation : w.release, docs, paths },
    { headers },
  )
}
