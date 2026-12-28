"use server"
import { headers } from "next/headers"
import { getAuthSession } from "@/lib/auth"
import { isBotUserAgent } from "@/lib/analytics/bot-filter"
import { requireAuth, requireSiteOwnership } from "@/lib/security/route-auth"
import {
  recordPreviewOpen,
  renamePreview,
  listPreviews,
  removePreview,
  makePreview,
  removePreviews,
} from "./sharedPreview"

export async function createPreviewLink(
  siteId: string,
  generation: number,
  ids?: string[],
  page?: string,
  name?: string,
) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  return makePreview(siteId, user.id, generation, ids, page, name)
}
export async function revokePreviewLinks(siteId: string) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  await removePreviews(siteId)
}

export async function activePreviewLinks(siteId: string) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  return listPreviews(siteId, user.id)
}
export async function revokePreviewLink(siteId: string, id: string) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  await removePreview(siteId, user.id, id)
}
export async function renamePreviewLink(siteId: string, id: string, name: string) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  return renamePreview(siteId, user.id, id, name)
}

export async function trackPreviewOpen(token: string) {
  const h = await headers()
  if (
    isBotUserAgent(h.get("user-agent")) ||
    h.get("purpose") === "prefetch" ||
    h.get("sec-purpose")?.includes("prefetch")
  )
    return
  const session = await getAuthSession()
  await recordPreviewOpen(token, session?.user?.id)
}
