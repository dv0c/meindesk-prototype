import type { WebsiteData } from "./sdk"
export async function getWebsite(previewToken?: string): Promise<WebsiteData> {
  const { PROTOTYPE_URL, PROTOTYPE_SITE } = process.env
  if (!PROTOTYPE_URL || !PROTOTYPE_SITE) throw Error("Set PROTOTYPE_URL and PROTOTYPE_SITE")
  const response = await fetch(
    new URL("/api/v1/" + encodeURIComponent(PROTOTYPE_SITE) + "/render", PROTOTYPE_URL),
    {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: previewToken ? { Authorization: "Bearer " + previewToken } : {},
    },
  )
  if (!response.ok) throw Error("Prototype returned " + response.status)
  const site = await response.json()
  if (
    site.schema !== 1 ||
    site.siteId !== PROTOTYPE_SITE ||
    site.preview !== Boolean(previewToken) ||
    !site.docs?.home
  )
    throw Error("Unexpected Prototype response")
  return site
}
