import type React from "react"
import type { Metadata } from "next"

import { SmoothScroll } from "./components/smooth-scroll"
import "./styles.css"

export const metadata: Metadata = {
  title: "PROTOTYPE — Blog Builder & Drag-Drop CMS",
  description:
    "Build stunning blogs with our intuitive drag-and-drop CMS. RSS feed scraper, SEO builder, custom themes, and a generous free tier. Total control over your content.",
  generator: "Meindesk Prototype Builder",
  icons: {
    icon: [
      {
        url: "/PrototypeFav.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/PrototypeFav.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/PrototypeFav.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/PrototypeFav.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <main
      className="font-sans antialiased overflow-x-hidden"
    >
      <div className="noise-overlay" aria-hidden="true" />
      <SmoothScroll>{children}</SmoothScroll>
    </main>
  )
}
