import type { Metadata } from "next"

const SITE_URL = "https://meindesk.gr"
const DEFAULT_OG = "/studio/hero-bg.jpg"

export function studioAbsoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}

export function studioPageMeta({
  title,
  description,
  path,
  noIndex = false,
  keywords,
  absoluteTitle = false,
  geo,
}: {
  title: string
  description: string
  path: string
  noIndex?: boolean
  keywords?: string[]
  /** Skip layout template ("%s | MEINDESK Studio") — use full title as-is */
  absoluteTitle?: boolean
  geo?: { region?: string; placename?: string; position?: string }
}): Metadata {
  const url = studioAbsoluteUrl(path)
  const other: Record<string, string> = {}
  if (geo?.region) other["geo.region"] = geo.region
  if (geo?.placename) other["geo.placename"] = geo.placename
  if (geo?.position) {
    other["geo.position"] = geo.position
    other["ICBM"] = geo.position.replace(";", ",")
  }

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords?.length ? keywords : undefined,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "MEINDESK Studio",
      locale: "el_GR",
      type: "website",
      images: [{ url: studioAbsoluteUrl(DEFAULT_OG), width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [studioAbsoluteUrl(DEFAULT_OG)],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    other: Object.keys(other).length ? other : undefined,
  }
}

export { SITE_URL as STUDIO_SITE_URL }
