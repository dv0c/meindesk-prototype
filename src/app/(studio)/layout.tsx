import type React from "react"
import type { Metadata } from "next"
import { Poppins, EB_Garamond, JetBrains_Mono, Bebas_Neue } from "next/font/google"
import { getCachedSiteIdBySubdomain } from "@/lib/actions/helpers/cached-tenant"
import { createAnalyticsIngestToken } from "@/lib/security/analytics-ingest-token"
import { StudioAnalyticsBeacon } from "./components/StudioAnalyticsBeacon"
import { StudioFestiveTheme } from "./components/StudioFestiveTheme"
import "./studio.css"

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "greek"],
  variable: "--font-studio-sans",
  display: "swap",
})

const ebGaramond = EB_Garamond({
  weight: ["400", "500"],
  style: ["normal", "italic"],
  subsets: ["latin", "greek"],
  variable: "--font-studio-serif",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin", "greek"],
  variable: "--font-studio-mono",
  display: "swap",
})

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-studio-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://meindesk.gr"),
  title: {
    default: "MEINDESK Studio — Ιστοσελίδες, E-shop, PDA & Ψηφιακά Προϊόντα | Αμαλιάδα",
    template: "%s | MEINDESK Studio",
  },
  description:
    "Στούντιο στην Αμαλιάδα: ιστοσελίδες, e-shops, PDA παραγγελιοληψία για εστίαση, web εφαρμογές και έτοιμα demos ανά κλάδο.",
  generator: "MEINDESK Studio",
  applicationName: "MEINDESK Studio",
  keywords: [
    "MEINDESK Studio",
    "ιστοσελίδες Αμαλιάδα",
    "κατασκευή ιστοσελίδων Ηλεία",
    "e-shop Ελλάδα",
    "PDA παραγγελιοληψία",
    "POS καφέ",
    "web εφαρμογές",
    "Anastasios Meintanis",
    "Αναστάσιος Μεϊντάνης",
  ],
  authors: [{ name: "Αναστάσιος Μεϊντάνης", url: "https://meindesk.gr" }],
  alternates: { canonical: "https://meindesk.gr" },
  openGraph: {
    title: "MEINDESK Studio — Ιστοσελίδες, E-shop, PDA & Ψηφιακά Προϊόντα",
    description:
      "Ιστοσελίδες, e-shops, PDA για εστίαση και web εφαρμογές από την Αμαλιάδα Ηλείας.",
    type: "website",
    locale: "el_GR",
    siteName: "MEINDESK Studio",
    url: "https://meindesk.gr",
    images: [
      {
        url: "https://meindesk.gr/studio/og-default.png",
        width: 1200,
        height: 630,
        alt: "MEINDESK Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MEINDESK Studio — Ιστοσελίδες, E-shop, PDA",
    description:
      "Ιστοσελίδες, e-shops, PDA παραγγελιοληψία και web εφαρμογές από την Αμαλιάδα.",
    images: ["https://meindesk.gr/studio/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: [
      { url: "/studio/favicon.svg", type: "image/svg+xml" },
      { url: "/studio/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/studio/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/studio/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/studio/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/studio/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/studio/favicon.svg",
  },
}

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "MEINDESK Studio",
  alternateName: "Αναστάσιος Μεϊντάνης",
  url: "https://meindesk.gr",
  email: "hello@meindesk.gr",
  telephone: ["+302622027902", "+306986871900"],
  image: "https://meindesk.gr/studio/og-default.png",
  logo: "https://meindesk.gr/studio/logo-light.svg",
  address: {
    "@type": "PostalAddress",
    streetAddress: "25ης Μαρτίου 24",
    addressLocality: "Αμαλιάδα",
    postalCode: "272 00",
    addressRegion: "Ηλεία",
    addressCountry: "GR",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 37.798,
    longitude: 21.35,
  },
  areaServed: ["GR", "EU"],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:30",
    closes: "18:30",
  },
  sameAs: ["https://github.com/meindesk", "https://x.com/meindesk"],
}

export default async function StudioLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  let studioSiteId: string | null = null
  try {
    studioSiteId =
      process.env.STUDIO_ANALYTICS_SITE_ID ||
      (await getCachedSiteIdBySubdomain("prototype"))
  } catch {
    studioSiteId = process.env.STUDIO_ANALYTICS_SITE_ID || null
  }

  const ingestToken = studioSiteId ? createAnalyticsIngestToken(studioSiteId) : null

  return (
    <div
      className={`studio-root ${poppins.variable} ${ebGaramond.variable} ${jetbrainsMono.variable} ${bebasNeue.variable} antialiased`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <StudioFestiveTheme />
      {children}
      {studioSiteId ? (
        <StudioAnalyticsBeacon siteId={studioSiteId} ingestToken={ingestToken} />
      ) : null}
    </div>
  )
}
