import type { Metadata } from "next"
import { LocationHubView } from "../components/pages/LocationLandingView"
import { buildLocationHubCopy } from "../data/studio-location-content"
import { LOCATION_SLUGS, STUDIO_LOCATIONS, locationPath } from "../data/studio-locations"
import { STUDIO_SITE_URL, studioPageMeta } from "../lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = false

const hub = buildLocationHubCopy()

export const metadata: Metadata = studioPageMeta({
  title: hub.metaTitle,
  description: hub.metaDescription,
  path: "/kataskevi-istoselidas",
  keywords: hub.keywords,
  absoluteTitle: true,
  geo: {
    region: "GR",
    placename: "Ελλάδα",
    position: "39.074;21.824",
  },
})

export default function KataskeviIstoselidasHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${STUDIO_SITE_URL}/kataskevi-istoselidas#webpage`,
        url: `${STUDIO_SITE_URL}/kataskevi-istoselidas`,
        name: hub.metaTitle,
        description: hub.metaDescription,
        inLanguage: "el-GR",
        isPartOf: { "@id": `${STUDIO_SITE_URL}/#website` },
      },
      {
        "@type": "ItemList",
        name: hub.heading,
        description: hub.metaDescription,
        numberOfItems: LOCATION_SLUGS.length,
        itemListElement: STUDIO_LOCATIONS.map((loc, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `Κατασκευή ιστοσελίδας ${loc.locative}`,
          url: `${STUDIO_SITE_URL}${locationPath(loc.slug)}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Αρχική",
            item: `${STUDIO_SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Κατασκευή ιστοσελίδας",
            item: `${STUDIO_SITE_URL}/kataskevi-istoselidas`,
          },
        ],
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LocationHubView />
    </>
  )
}
