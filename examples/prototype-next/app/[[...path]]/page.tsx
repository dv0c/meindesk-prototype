import { notFound } from "next/navigation"
import { getWebsite } from "../../prototype/sdk-server"
import { Renderer } from "../Renderer"
export const dynamic = "force-dynamic"
export default async function Route({ params }: { params: Promise<{ path?: string[] }> }) {
  const site = await getWebsite()
  const path = "/" + ((await params).path || []).join("/")
  const pageId = site.paths[path]
  if (!pageId) notFound()
  return <Renderer site={site} pageId={pageId} />
}
