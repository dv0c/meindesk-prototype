import type { Metadata } from "next"
import { LocationHubView } from "../components/pages/LocationLandingView"
import { buildLocationHubCopy } from "../data/studio-location-content"
import { LOCATION_SLUGS, STUDIO_LOCATIONS, locationPath } from "../data/studio-locations"
import { studioPageMeta } from "../lib/studio-seo-meta"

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
    position: "37.798;21.35",
  },
})

export default function KataskeviIstoselidasHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://meindesk.gr/kataskevi-istoselidas#webpage",
        url: "https://meindesk.gr/kataskevi-istoselidas",
        name: hub.metaTitle,
        description: hub.metaDescription,
        inLanguage: "el-GR",
        isPartOf: { "@id": "https://meindesk.gr/#website" },
      },
      {
        "@type": "ItemList",
        name: hub.heading,
        description: hub.metaDescription,
        numberOfItems: LOCATION_SLUGS.length,
        itemListElement: STUDIO_LOCATIONS.map((loc, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `Κατασκευή ιστοσελίδας ${loc.name}`,
          url: `https://meindesk.gr${locationPath(loc.slug)}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Αρχική",
            item: "https://meindesk.gr/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Κατασκευή ιστοσελίδας",
            item: "https://meindesk.gr/kataskevi-istoselidas",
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
