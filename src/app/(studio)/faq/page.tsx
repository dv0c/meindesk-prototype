import type { Metadata } from "next"
import { FaqHubView } from "../components/pages/StudioSeoViews"
import { STUDIO_CONTENT } from "../data/studio-content"
import { getHubMeta } from "../data/studio-seo-pages"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = getHubMeta("faq")

export default function FaqPage() {
  const faqs = STUDIO_CONTENT.el.faqSection.items
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqHubView />
    </>
  )
}
