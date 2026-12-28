"use server"
import { redirect } from "next/navigation"
import { requireAuth, requireSiteAccess } from "@/lib/security/route-auth"
import { change, workspace, conflict } from "@/builder/repository"
import { createDocsPage, docsPage } from "@/builder/docsTemplate"
import { studioPath } from "@/builder/studios"
import { broadcast } from "@/builder/canvasRoom"

export async function openDocumentation(siteId: string) {
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  for (let attempt = 0; ; attempt++) {
    const current = await workspace(siteId)
    if (!current) redirect(studioPath(siteId, "builder"))
    const existing = docsPage(current.docs)
    if (existing) redirect(studioPath(siteId, "builder", existing.id))
    const page = createDocsPage(current.docs)
    try {
      const result = await change(siteId, user.id, {
        op: "save",
        generation: current.generation,
        changes: [page],
        deleted: [],
        label: "Created API documentation",
      })
      broadcast(siteId, { type: "sync", generation: result.generation })
    } catch (error) {
      if (attempt < 2 && error instanceof Error && error.message === conflict) continue
      throw error
    }
    redirect(studioPath(siteId, "builder", page.id))
  }
}
