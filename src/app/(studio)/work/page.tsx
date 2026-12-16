import type { Metadata } from "next"
import { WorkHubView } from "../components/pages/StudioSeoViews"
import { getHubMeta } from "../data/studio-seo-pages"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("work")

export default function WorkPage() {
  return <WorkHubView />
}
