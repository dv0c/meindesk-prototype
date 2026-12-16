import type { Metadata } from "next"
import { ProcessHubView } from "../components/pages/StudioSeoViews"
import { getHubMeta } from "../data/studio-seo-pages"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("process")

export default function ProcessPage() {
  return <ProcessHubView />
}
