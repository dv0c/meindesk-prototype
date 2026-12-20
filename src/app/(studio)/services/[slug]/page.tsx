import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ServiceFeatureView } from "../../components/pages/StudioSeoViews"
import {
  getFeatureMeta,
  SERVICE_SLUGS,
  STUDIO_SEO,
} from "../../data/studio-seo-pages"
import { STUDIO_SITE_URL } from "../../lib/studio-seo-meta"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const revalidate = false

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const meta = getFeatureMeta("services", slug)
  if (!meta) return {}
  return meta
}

export default async function ServiceFeaturePage({ params }: Props) {
  const { slug } = await params
  if (!SERVICE_SLUGS.includes(slug as (typeof SERVICE_SLUGS)[number])) {
    notFound()
  }
  const feature = STUDIO_SEO.el.services[slug]
  const jsonLd = feature
    ? slug === "pda-services"
      ? {
          "@context": "https://schema.org",
          "@type": ["Service", "SoftwareApplication"],
          name: feature.heading,
          description: feature.metaDescription,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Android, Web",
          provider: {
            "@type": "LocalBusiness",
            name: "MEINDESK Studio",
            url: STUDIO_SITE_URL,
            address: {
              "@type": "PostalAddress",
              streetAddress: "25ης Μαρτίου 24",
              addressLocality: "Αμαλιάδα",
              postalCode: "272 00",
              addressCountry: "GR",
            },
          },
          areaServed: "GR",
          url: `${STUDIO_SITE_URL}/services/${slug}`,
        }
      : {
          "@context": "https://schema.org",
          "@type": "Service",
          name: feature.heading,
          description: feature.metaDescription,
          provider: {
            "@type": "LocalBusiness",
            name: "MEINDESK Studio",
            url: STUDIO_SITE_URL,
          },
          url: `${STUDIO_SITE_URL}/services/${slug}`,
        }
    : null

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ServiceFeatureView slug={slug} />
    </>
  )
}
