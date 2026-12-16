import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DemoFeatureView } from "../../components/pages/StudioSeoViews"
import { DEMO_SLUGS, getFeatureMeta } from "../../data/studio-seo-pages"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const revalidate = false

export function generateStaticParams() {
  return DEMO_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const meta = getFeatureMeta("demos", slug)
  if (!meta) return {}
  return meta
}

export default async function DemoFeaturePage({ params }: Props) {
  const { slug } = await params
  if (!DEMO_SLUGS.includes(slug as (typeof DEMO_SLUGS)[number])) {
    notFound()
  }
  return <DemoFeatureView slug={slug} />
}
