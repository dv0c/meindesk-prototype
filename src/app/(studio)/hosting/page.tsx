import type { Metadata } from "next"
import { HostingHubView } from "../components/pages/StudioSeoViews"
import { getHubMeta } from "../data/studio-seo-pages"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("hosting")

export default function HostingPage() {
  return <HostingHubView />
}
