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
}: {
  title: string
  description: string
  path: string
  noIndex?: boolean
}): Metadata {
  const url = studioAbsoluteUrl(path)
  return {
    title,
    description,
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
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
  }
}

export { SITE_URL as STUDIO_SITE_URL }
