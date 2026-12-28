import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { LocationLandingView } from "../../components/pages/LocationLandingView"
import {
  buildLocationJsonLd,
  buildLocationPageCopy,
} from "../../data/studio-location-content"
import {
  FEATURED_LOCATION_SLUGS,
  getStudioLocation,
  locationPath,
  resolveLocationSlug,
} from "../../data/studio-locations"
import { studioPageMeta } from "../../lib/studio-seo-meta"

type Props = { params: Promise<{ location: string }> }

export const dynamic = "force-static"
export const revalidate = false

export function generateStaticParams() {
  return FEATURED_LOCATION_SLUGS.map((location) => ({ location }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { location: slug } = await params
  const location = getStudioLocation(slug)
  if (!location) return {}
  const copy = buildLocationPageCopy(location)
  return studioPageMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: locationPath(location.slug),
    keywords: copy.keywords,
    absoluteTitle: true,
    geo: {
      region: "GR",
      placename: `${location.name}, ${location.prefecture}`,
      position: `${location.lat};${location.lng}`,
    },
  })
}

export default async function KataskeviIstoselidasLocationPage({ params }: Props) {
  const { location: slug } = await params
  const canonical = resolveLocationSlug(slug)
  if (canonical !== slug) redirect(locationPath(canonical))
  const location = getStudioLocation(slug)
  if (!location) notFound()

  const copy = buildLocationPageCopy(location)
  const jsonLd = buildLocationJsonLd(location, copy)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LocationLandingView slug={slug} />
    </>
  )
}
