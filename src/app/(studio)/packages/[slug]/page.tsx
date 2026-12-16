import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PackageFeatureView } from "../../components/pages/StudioSeoViews"
import { getFeatureMeta, PACKAGE_SLUGS } from "../../data/studio-seo-pages"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const revalidate = false

export function generateStaticParams() {
  return PACKAGE_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const meta = getFeatureMeta("packages", slug)
  if (!meta) return {}
  return meta
}

export default async function PackageFeaturePage({ params }: Props) {
  const { slug } = await params
  if (!PACKAGE_SLUGS.includes(slug as (typeof PACKAGE_SLUGS)[number])) {
    notFound()
  }
  return <PackageFeatureView slug={slug} />
}
