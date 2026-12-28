"use server"
import { requireAuth, requireSiteAccess } from "@/lib/security/route-auth"
import { db } from "@/lib/db"
import { mediaLibrary } from "./mediaStore"
import type { Appearance } from "@/components/Settings/FeaturesSettings"

export async function projectDetails(siteId: string) {
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  const [site, media] = await Promise.all([
    db.site.findUniqueOrThrow({
      where: { id: siteId },
      select: {
        subdomain: true,
        url: true,
        title: true,
        description: true,
        settings: true,
        userId: true,
      },
    }),
    mediaLibrary(siteId, user.id),
  ])
  const a = (site.settings as { appearance?: Appearance } | null)?.appearance
  return {
    analyticsConnected:
      (site.settings as { analyticsConnected?: boolean } | null)?.analyticsConnected !== false,
    title: site.title,
    domain: { id: siteId, url: site.url, subdomain: site.subdomain },
    configured: !!process.env.TENANT_ROUTING_SECRET,
    description: site.description || "",
    owner: user.id === site.userId,
    indexable: a?.indexable !== false,
    favicon: a?.favicon || "",
    social: a?.social || "",
    plan: media.plan,
    used: media.used,
    limit: media.limit,
    files: media.items.length,
  }
}
