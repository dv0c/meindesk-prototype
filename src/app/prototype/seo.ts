import type { Metadata } from "next"

export const origin = "https://www.meindesk.gr"
export function languages(path: string) {
  const el = origin + path
  return { el, en: el + "?lang=en", "x-default": el }
}

type PageInfo = {
  path: string
  en: boolean
  title: string
  description: string
  image?: string
  article?: boolean
}
export function pageMetadata({
  path,
  en,
  title,
  description,
  image = "/studio/prototype-editor.webp",
  article = false,
}: PageInfo): Metadata {
  const variants = languages(path)
  const url = en ? variants.en : variants.el
  const fullTitle = title.includes("Prototype") ? title : title + " · Prototype"
  const images = [{ url: origin + image, alt: title }]
  return {
    title: { absolute: fullTitle },
    description,
    authors: [{ name: "Meindesk", url: origin }],
    keywords: null,
    alternates: { canonical: url, languages: variants },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title: fullTitle,
      description,
      url,
      type: article ? "article" : "website",
      siteName: "Prototype by Meindesk",
      locale: en ? "en_US" : "el_GR",
      alternateLocale: en ? "el_GR" : "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  }
}

const pages = {
  "/prototype": [
    [
      "Σχεδιασμός ιστοσελίδων & CMS",
      "Σχεδιάστε σελίδες, γράψτε άρθρα και δημοσιεύστε το site σας με το Prototype της Meindesk. Δοκιμάστε τον οπτικό editor χωρίς εγγραφή.",
    ],
    [
      "Visual website builder & CMS",
      "Design pages, edit articles and publish your site with Prototype by Meindesk. Try the visual editor without an account.",
    ],
  ],
  "/prototype/source": [
    [
      "Source by Prototype · Σχεδιασμός και δημοσίευση",
      "Περιηγηθείτε στο Source και δείτε πώς συνδέονται ο σχεδιασμός, το περιεχόμενο και η δημοσίευση του site σας.",
    ],
    [
      "Source by Prototype · Design and publishing",
      "Take a guided tour of Source and explore how designers, developers and editors can work together on the same website.",
    ],
  ],
  "/prototype/blog": [
    [
      "Blog για σχεδιασμό και περιεχόμενο",
      "Ιδέες και πρακτικοί οδηγοί για σχεδιασμό σελίδων, τυπογραφία και διαχείριση περιεχομένου με το Prototype.",
    ],
    [
      "Blog for designers and editors",
      "Read practical articles on visual design, brand identity, editorial workflows and publishing your next site with Prototype.",
    ],
    "office-0",
  ],
  "/prototype/resources": [
    [
      "Οδηγοί και πόροι",
      "Βρείτε οδηγούς, ασκήσεις, τεκμηρίωση και παραδείγματα για τον σχεδιασμό και τη δημοσίευση ιστοσελίδων.",
    ],
    [
      "Resources and guides",
      "Browse practical exercises, launch checklists, documentation and guides for building and maintaining your website.",
    ],
    "start",
  ],
  "/prototype/brand": [
    [
      "Εταιρική ταυτότητα στο web",
      "Συνδυάστε παλέτες, τυπογραφία και πρότυπα άρθρων για συνεπή εικόνα του brand σε κάθε σελίδα.",
    ],
    [
      "Brand and creative teams",
      "Turn brand guidelines into consistent layouts, typography and shared article templates for your website.",
    ],
    "office-1",
  ],
  "/prototype/solutions": [
    [
      "Λύσεις για ομάδες και επιχειρήσεις",
      "Ανακαλύψτε εργαλεία για δημιουργικές ομάδες, προγραμματιστές, εκδότες και συνεργάτες της Meindesk.",
    ],
    [
      "Solutions for teams and businesses",
      "Explore website building tools for designers, engineers, publishers, agencies and marketing teams.",
    ],
    "office-6",
  ],
  "/resources/documentation": [
    [
      "Τεκμηρίωση και πρώτα βήματα",
      "Ξεκινήστε με το Prototype, δείτε παραδείγματα χρήσης του SDK και βρείτε οδηγίες για domains και API.",
    ],
    [
      "Documentation and getting started",
      "Get started with Prototype, explore the developer SDK and find guides for connecting your domain and using the API.",
    ],
    "start",
  ],
  "/resources/documentation/subdomains": [
    [
      "Ρύθμιση domain και subdomain",
      "Οδηγίες για τη σύνδεση του domain σας στο Prototype και τη ρύθμιση των εγγραφών DNS.",
    ],
    [
      "Domain and subdomain configuration",
      "Learn how to connect a custom domain or subdomain to your Prototype site and configure DNS records.",
    ],
    "tech-6",
  ],
  "/resources/api-reference": [
    [
      "Οδηγός API",
      "Δείτε πώς γίνεται η ταυτοποίηση στο API του Prototype και βρείτε παραδείγματα αιτημάτων για site, άρθρα, θέματα και πολυμέσα.",
    ],
    [
      "API reference",
      "Explore authentication and request examples for managing sites, articles, themes and media with the Prototype API.",
    ],
    "api",
  ],
  "/support/community": [
    [
      "Κοινότητα δημιουργών",
      "Βρείτε τρόπους να επικοινωνήσετε με την κοινότητα του Prototype και να ανταλλάξετε ιδέες για το επόμενο site σας.",
    ],
    [
      "Creator community",
      "Connect with other Prototype creators, exchange design ideas and discover ways to get involved.",
    ],
    "office-6",
  ],
  "/support/help-center": [
    [
      "Κέντρο βοήθειας",
      "Αναζητήστε απαντήσεις για τη διαχείριση του site σας, τα εργαλεία σχεδιασμού και τη ρύθμιση του domain σας.",
    ],
    [
      "Help center",
      "Search answers to common questions about building a website, managing your account and configuring domains.",
    ],
    "office-8",
  ],
} as const

export const staticMarketingPaths = Object.keys(pages)
export function metadataFor(path: keyof typeof pages) {
  return async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
    const en = (await searchParams).lang === "en"
    const page = pages[path]
    const [title, description] = page[en ? 1 : 0]
    return pageMetadata({
      path,
      en,
      title,
      description,
      image: page[2] ? "/studio/photos/" + page[2] + ".webp" : undefined,
    })
  }
}
