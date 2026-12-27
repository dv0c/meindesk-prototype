import type React from "react"
import type { Metadata } from "next"
import { Poppins, EB_Garamond, JetBrains_Mono, Bebas_Neue } from "next/font/google"
import { unstable_cache } from "next/cache"
import { db } from "@/lib/db"
import { hasReachedViewLimit, viewLimitSelect } from "@/lib/analytics/view-limit"
import { createAnalyticsIngestToken } from "@/lib/security/analytics-ingest-token"
import { StudioAnalyticsBeacon } from "./components/StudioAnalyticsBeacon"
import { StudioFestiveTheme } from "./components/StudioFestiveTheme"
import "./studio.css"

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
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
    icon: [{url:"/meindesk-mark.svg",type:"image/svg+xml"}],
    apple: [{ url: "/studio/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/studio/favicon.svg",
  },
}

const portfolioJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://meindesk.gr/#website",
  name: "MEINDESK Studio",
  url: "https://meindesk.gr",
  author: { "@type": "Person", name: "Αναστάσιος Μεϊντάνης", email: "hello@meindesk.gr" },
}

// Avoid sending events that ingestion will reject. The API still enforces the live quota.
const getActiveAnalyticsSite = unstable_cache(
  async (id: string) => {
    const site = await db.site.findUnique({
      where: id ? { id } : { subdomain: "prototype" },
      select: { id: true, ...viewLimitSelect },
    })
    return site && !hasReachedViewLimit(site) ? site.id : null
  },
  ["studio-analytics-site"],
  { revalidate: 60, tags: ["site-subdomain-resolution"] },
)

export default async function StudioLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  let studioSiteId: string | null = null
  try {
    studioSiteId = await getActiveAnalyticsSite(process.env.STUDIO_ANALYTICS_SITE_ID || "")
  } catch {
    // A failed analytics lookup must not prevent the studio from rendering.
  }

  const ingestToken = studioSiteId ? createAnalyticsIngestToken(studioSiteId) : null

  return (
    <div
      className={`studio-root ${poppins.variable} ${ebGaramond.variable} ${jetbrainsMono.variable} ${bebasNeue.variable} antialiased`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioJsonLd) }}
      />
      <StudioFestiveTheme />
      {children}
      {studioSiteId ? (
        <StudioAnalyticsBeacon siteId={studioSiteId} ingestToken={ingestToken} />
      ) : null}
    </div>
  )
}
