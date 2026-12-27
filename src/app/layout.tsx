import LoadingBar from "@/components/LoadingBar";
import SessionProvider from "@/components/Providers/sessionProvider";
import { VersionProvider } from "@/components/Providers/VersionProvider";
import { Toaster } from "@/components/ui/sonner";
import { ScrollToTop } from "@/hooks/scrollToTop";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/Providers/ThemeProvider";

/** In first HTML byte — selectors only apply when boot script sets data-studio-intro=run */
const STUDIO_INTRO_CRITICAL_CSS = `
html[data-studio-intro]{overflow:hidden}
html[data-studio-intro="run"],html[data-studio-intro="run"] body{background:#121211!important}
html[data-studio-intro="run"]::before{content:"";position:fixed;inset:0;z-index:2147483000;background:#121211;pointer-events:none}
html[data-studio-intro="run"] [data-home-hero],
html[data-studio-intro="run"] [data-home-rest],
html[data-studio-intro="run"] [data-home-rest]>*,
html[data-studio-intro="run"] #top>footer,
html[data-studio-intro="run"] .studio-festive-snow,
html[data-studio-intro="run"] .studio-festive-trees,
html[data-studio-intro="run"] .studio-festive-ornaments,
html[data-studio-intro="run"] .studio-festive-banner,
html[data-studio-intro="run"] [data-header-island],
html[data-studio-intro="run"] [data-intro-item],
html[data-studio-intro="run"] [data-hero-media]{opacity:0!important;visibility:hidden!important;pointer-events:none!important}
#studio-intro-cover{position:fixed;inset:0;z-index:2147483000;background:#121211;pointer-events:none}
`.replace(/\n/g, "")

const STUDIO_INTRO_BOOT = `(function(){try{var p=location.pathname.replace(/\\/+$/,"")||"/";if(p!=="/"||location.hostname.split(".").length>(location.hostname.endsWith("localhost")?1:2)&&!location.hostname.startsWith("www."))return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var KEY="meindesk-studio-intro-seen";var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];var isReload=nav?nav.type==="reload":(performance.navigation&&performance.navigation.type===1);if(!isReload){try{if(sessionStorage.getItem(KEY))return}catch(e){}}else{try{sessionStorage.removeItem(KEY)}catch(e){}}var html=document.documentElement;html.setAttribute("data-studio-intro","run");html.style.backgroundColor="#121211";if(!document.getElementById("studio-intro-cover")){var el=document.createElement("div");el.id="studio-intro-cover";el.setAttribute("aria-hidden","true");var mount=function(){if(!document.getElementById("studio-intro-cover"))(document.body||html).appendChild(el)};if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount)}}catch(e){}})();`

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PROTOTYPE — Blog Builder & Drag-Drop CMS",
  description:
    "Build stunning blogs with our intuitive drag-and-drop CMS. RSS feed scraper, SEO builder, custom themes, and a generous free tier. Total control over your content.",
  generator: "Prototype Builder",
  keywords: [
    "blog builder",
    "drag and drop cms",
    "rss feed scraper",
    "seo builder",
    "custom themes",
    "free tier",
    "total control over your content",
  ],
  authors: [
    {
      name: "Meindesk",
      url: "https://meindesk.com",
    },
  ],
  openGraph: {
    title: "PROTOTYPE — Blog Builder & Drag-Drop CMS",
    description:
      "Build stunning blogs with our intuitive drag-and-drop CMS. RSS feed scraper, SEO builder, custom themes, and a generous free tier. Total control over your content.",
    type: "website",
    locale: "en_US",
    siteName: "Meindesk",
    images: [
      {
        url: "/prototype-image.png",
        width: 1200,
        height: 630,
        alt: "PROTOTYPE — Blog Builder & Drag-Drop CMS",
      },
    ],
  },
  twitter: {
    title: "PROTOTYPE — Blog Builder & Drag-Drop CMS",
    description:
      "Build stunning blogs with our intuitive drag-and-drop CMS. RSS feed scraper, SEO builder, custom themes, and a generous free tier. Total control over your content.",
    card: "summary_large_image",
    images: [
      {
        url: "/prototype-image.png",
        width: 1200,
        height: 630,
        alt: "PROTOTYPE — Blog Builder & Drag-Drop CMS",
      },
    ],
  },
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
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style
          id="studio-intro-critical-css"
          dangerouslySetInnerHTML={{ __html: STUDIO_INTRO_CRITICAL_CSS }}
        />
        {/* Blocking sync boot — must run before body paint (not next/script) */}
        <script
          id="studio-intro-boot"
          dangerouslySetInnerHTML={{ __html: STUDIO_INTRO_BOOT }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          themes={["light", "dark", "modern", "cyberpunk"]}
        >
          <SessionProvider>
            <Toaster />
            <LoadingBar>
              {/* <VersionProvider> */}
              <ScrollToTop />
              {children}
              {/* </VersionProvider> */}
            </LoadingBar>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html >
  );
}
