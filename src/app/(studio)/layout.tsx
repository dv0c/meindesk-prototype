import type React from "react"
import type { Metadata } from "next"
import { Manrope, EB_Garamond, JetBrains_Mono, Bebas_Neue } from "next/font/google"
import "./studio.css"

const manrope = Manrope({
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
  title: "MEINDESK Studio — Ιστοσελίδες, E-shop & Ψηφιακά Προϊόντα | Αμαλιάδα",
  description:
    "Στούντιο σχεδιασμού και ανάπτυξης στην Αμαλιάδα Ηλείας. Επαγγελματικές ιστοσελίδες, ηλεκτρονικά καταστήματα, web εφαρμογές και έτοιμα sites ανά κλάδο.",
  generator: "MEINDESK Studio",
  keywords: [
    "MEINDESK Studio",
    "ιστοσελίδες Αμαλιάδα",
    "κατασκευή ιστοσελίδων Ηλεία",
    "e-shop Ελλάδα",
    "web εφαρμογές",
    "Anastasios Meintanis",
    "Αναστάσιος Μεϊντάνης",
  ],
  authors: [{ name: "Αναστάσιος Μεϊντάνης", url: "https://meindesk.gr" }],
  openGraph: {
    title: "MEINDESK Studio — Ιστοσελίδες, E-shop & Ψηφιακά Προϊόντα",
    description:
      "Επαγγελματικές ιστοσελίδες, e-shops και web εφαρμογές από το στούντιο του Αναστάσιου Μεϊντάνη στην Αμαλιάδα.",
    type: "website",
    locale: "el_GR",
    siteName: "MEINDESK Studio",
  },
  twitter: {
    card: "summary_large_image",
    title: "MEINDESK Studio — Ιστοσελίδες, E-shop & Ψηφιακά Προϊόντα",
    description:
      "Επαγγελματικές ιστοσελίδες, e-shops και web εφαρμογές από την Αμαλιάδα Ηλείας.",
  },
  icons: {
    icon: [{ url: "/meindesk-studio-icon.svg", type: "image/svg+xml" }],
    apple: "/meindesk-studio-icon.svg",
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
  image: "https://meindesk.gr/meindesk-studio-icon.svg",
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

export default function StudioLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div
      className={`studio-root ${manrope.variable} ${ebGaramond.variable} ${jetbrainsMono.variable} ${bebasNeue.variable} antialiased`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      {children}
    </div>
  )
}
