import type { Metadata } from "next"
import { ServicesHubView } from "../components/pages/StudioSeoViews"
import { getHubMeta, STUDIO_SEO } from "../data/studio-seo-pages"
import { STUDIO_SITE_URL } from "../lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("services")

export default function ServicesPage() {
  const services = Object.values(STUDIO_SEO.el.services)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.heading,
      url: `${STUDIO_SITE_URL}/services/${s.slug}`,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ServicesHubView />
    </>
  )
}
