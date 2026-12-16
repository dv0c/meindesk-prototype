import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { WorkFeatureView } from "../../components/pages/StudioSeoViews"
import { getFeatureMeta, WORK_SLUGS } from "../../data/studio-seo-pages"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const revalidate = false

export function generateStaticParams() {
  return WORK_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const meta = getFeatureMeta("work", slug)
  if (!meta) return {}
  return meta
}

export default async function WorkFeaturePage({ params }: Props) {
  const { slug } = await params
  if (!WORK_SLUGS.includes(slug as (typeof WORK_SLUGS)[number])) {
    notFound()
  }
  return <WorkFeatureView slug={slug} />
}
