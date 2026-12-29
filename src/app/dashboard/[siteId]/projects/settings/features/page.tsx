import { published } from "@/builder/repository"
import { appearance, searchReport } from "@/builder/siteSeo"
import { siteOrigin } from "@/builder/tenantSeo"
import { Ui } from "@/builder/Preferences"
import { FeaturesSettings } from "@/components/Settings/FeaturesSettings"
import { requireAuth, requireSiteAccess } from "@/lib/security/route-auth"
import { db } from "@/lib/db"
import { mediaLibrary } from "@/builder/mediaStore"
import { fileSize } from "@/builder/media"

export default async function SettingsFeaturesPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  const [site, media, docs] = await Promise.all([
    db.site.findUniqueOrThrow({
      where: { id: siteId },
      select: {
        id: true,
        title: true,
        description: true,
        subdomain: true,
        settings: true,
        userId: true,
      },
    }),
    mediaLibrary(siteId, user.id),
    published(siteId),
  ])
  const origin = await siteOrigin(site)
  const report = docs ? searchReport(site, docs, origin) : null
  return (
    <div className="web-search">
      <FeaturesSettings
        owner={site.userId === user.id}
        siteId={siteId}
        title={site.title}
        description={site.description}
        origin={origin}
        subdomain={site.subdomain}
        initial={appearance(site.settings)}
      />
      <section className="ws-settings-card web-report">
        <h3>
          <Ui text="Published SEO report" />
        </h3>
        {report ? (
          <>
            <strong>
              {report.included} of {report.total} public URLs in the sitemap
            </strong>
            <p>
              Checks the latest published content. Google indexing status is available in Search Console.
            </p>
            {report.rows.length > 0 && (
              <details>
                <summary style={{ cursor: "pointer" }}>{report.rows.length} URLs to review</summary>
                {report.rows.slice(0, 100).map((row) => (
                  <div
                    key={row.path}
                    style={{
                      paddingBlock: 12,
                      borderBottom: "1px solid #8883",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <a target="_blank" rel="noreferrer" href={origin + row.path}>
                      <strong>{row.path} ↗</strong>
                    </a>
                    <p>{row.notes.join(" · ")}</p>
                  </div>
                ))}
                {report.rows.length > 100 && <p>Showing the first 100 URLs.</p>}
              </details>
            )}
          </>
        ) : (
          <p>Publish the site to generate its first report.</p>
        )}
      </section>
      <div className="ws-settings-card">
        <h3>
          <Ui text="Media Bucket ·" /> {media.plan}
        </h3>
        <p>
          {fileSize(media.used)} <Ui text="of" /> {fileSize(media.limit)} <Ui text="used ·" />{" "}
          {media.items.length} <Ui text="files" />
        </p>
        <progress aria-label="Storage used" value={media.used} max={media.limit} />
        <p>
          <Ui text="Public uploads only. Private downloads and external media are separate." />
        </p>
      </div>
    </div>
  )
}
