import type { Metadata } from "next"
import { DemosHubView } from "../components/pages/StudioSeoViews"
import { getHubMeta } from "../data/studio-seo-pages"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("demos")

export default function DemosPage() {
  return <DemosHubView />
}
