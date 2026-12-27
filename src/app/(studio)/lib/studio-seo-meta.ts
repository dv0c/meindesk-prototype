import type { Metadata } from "next"

const SITE_URL = "https://www.meindesk.gr"
const DEFAULT_OG = "/studio/og-default.png"
const HERO_OG = "/studio/hero-bg.jpg"

export const STUDIO_FAVICON = "/studio/favicon.svg"
export const STUDIO_APPLE_ICON = "/studio/apple-touch-icon.png"
export const STUDIO_LOGO_LIGHT = "/studio/logo-light.svg"
export const STUDIO_LOGO_DARK = "/studio/logo-dark.svg"
export const STUDIO_ICON_MARK = "/studio/favicon.svg"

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
  image,
  imageAlt,
}: {
  title: string
  description: string
  path: string
  noIndex?: boolean
  keywords?: string[]
  /** Skip layout template ("%s | MEINDESK Studio") — use full title as-is */
  absoluteTitle?: boolean
  geo?: { region?: string; placename?: string; position?: string }
  /** Absolute or site-relative OG/Twitter image (defaults to hero) */
  image?: string | null
  imageAlt?: string
}): Metadata {
  const url = studioAbsoluteUrl(path)
  const other: Record<string, string> = {}
  if (geo?.region) other["geo.region"] = geo.region
  if (geo?.placename) other["geo.placename"] = geo.placename
  if (geo?.position) {
    other["geo.position"] = geo.position
    other["ICBM"] = geo.position.replace(";", ",")
  }

  const ogImage =
    image && /^https?:\/\//i.test(image)
      ? image
      : studioAbsoluteUrl(image || DEFAULT_OG)
  const ogAlt = imageAlt || title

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
      images: [{ url: ogImage, width: 1200, height: 630, alt: ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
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

export const STUDIO_DEFAULT_OG = studioAbsoluteUrl(DEFAULT_OG)
export const STUDIO_HERO_OG = studioAbsoluteUrl(HERO_OG)

export { SITE_URL as STUDIO_SITE_URL }
