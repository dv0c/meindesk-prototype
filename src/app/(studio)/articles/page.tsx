import type { Metadata } from "next"
import { Suspense } from "react"
import { ArticlesHubView } from "../components/pages/StudioArticlesViews"
import { listPublishedStudioArticles } from "../lib/studio-articles"
import { STUDIO_DEFAULT_OG, STUDIO_SITE_URL, studioPageMeta } from "../lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = studioPageMeta({
  title: "Άρθρα & οδηγοί | Web Design, SEO, E-shop | MEINDESK",
  description:
    "Άρθρα του MEINDESK Studio για κατασκευή ιστοσελίδας, τοπικό SEO, e-shop και ψηφιακή παρουσία επιχειρήσεων στην Ελλάδα.",
  path: "/articles",
  absoluteTitle: true,
  image: STUDIO_DEFAULT_OG,
  imageAlt: "MEINDESK Studio — άρθρα",
  keywords: [
    "άρθρα web design",
    "SEO Ελλάδα",
    "κατασκευή ιστοσελίδας οδηγός",
    "MEINDESK Studio blog",
  ],
})

export default async function ArticlesHubPage() {
  const articles = await listPublishedStudioArticles()

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Άρθρα MEINDESK Studio",
    description:
      "Άρθρα για ιστοσελίδες, SEO και ψηφιακή παρουσία από το MEINDESK Studio.",
    url: `${STUDIO_SITE_URL}/articles`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: article.title,
        url: `${STUDIO_SITE_URL}/articles/${article.slug}`,
      })),
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense
        fallback={
          <div className="studio-container py-24 text-[14px] text-[#6B6860]">
            Φόρτωση άρθρων…
          </div>
        }
      >
        <ArticlesHubView articles={articles} />
      </Suspense>
    </>
  )
}
