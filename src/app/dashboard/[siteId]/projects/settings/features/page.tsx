
import {Ui} from "@/builder/Preferences"
import { FeaturesSettings } from "@/components/Settings/FeaturesSettings"
import { requireAuth, requireSiteAccess } from "@/lib/security/route-auth"
import { db } from "@/lib/db"
import { mediaLibrary } from "@/builder/mediaStore"
import { fileSize } from "@/builder/media"

export default async function SettingsFeaturesPage({
  params,
}: {
  params: Promise<{ siteId: string }>
}) {
  const { siteId } = await params
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  const [site, media] = await Promise.all([
    db.site.findUniqueOrThrow({ where: { id: siteId }, select: { settings: true, userId: true } }),
    mediaLibrary(siteId, user.id),
  ])
  const appearance = (
    site.settings as {
      appearance?: { indexable?: boolean; favicon?: string; social?: string }
    } | null
  )?.appearance
  return (
    <div className="space-y-6">
      <FeaturesSettings
        owner={site.userId === user.id}
        siteId={siteId}
        initial={{
          indexable: appearance?.indexable !== false,
          favicon: appearance?.favicon || "",
          social: appearance?.social || "",
        }}
      />
      <div className="ws-settings-card">
        <h3><Ui text="Media Bucket ·" /> {media.plan}</h3>
        <p>
          {fileSize(media.used)} <Ui text="of" /> {fileSize(media.limit)} <Ui text="used ·" /> {media.items.length} <Ui text="files" />
        </p>
        <progress aria-label="Storage used" value={media.used} max={media.limit} />
        <p><Ui text="Public uploads only. Private downloads and external media are separate." /></p>
      </div>
    </div>
  )
}
