import type { Metadata } from "next"
import { PackagesHubView } from "../components/pages/StudioSeoViews"
import { getHubMeta } from "../data/studio-seo-pages"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("packages")

export default function PackagesPage() {
  return <PackagesHubView />
}
