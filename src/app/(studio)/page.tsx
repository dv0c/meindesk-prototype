import type { Metadata } from "next"
import { StudioHome } from "./components/StudioHome"
import { listPublishedStudioArticles } from "./lib/studio-articles"
import { STUDIO_DEFAULT_OG, studioPageMeta } from "./lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = studioPageMeta({
  title:
    "Κατασκευή ιστοσελίδας σε όλη την Ελλάδα | MEINDESK Studio",
  description:
    "Κατασκευή ιστοσελίδας, e-shop και SEO σε όλη την Ελλάδα, με έδρα την Αμαλιάδα. PDA για εστίαση, web εφαρμογές και έτοιμα demos ανά κλάδο.",
  path: "/",
  absoluteTitle: true,
  image: STUDIO_DEFAULT_OG,
  imageAlt: "MEINDESK Studio",
  keywords: [
    "MEINDESK Studio",
    "κατασκευή ιστοσελίδας",
    "κατασκευή ιστοσελίδων Ελλάδα",
    "ιστοσελίδες Αμαλιάδα",
    "κατασκευή ιστοσελίδων Ηλεία",
    "e-shop Ελλάδα",
    "PDA παραγγελιοληψία",
  ],
})

export default async function StudioHomepage() {
  // Extra rows so the homepage can filter by UI language without empty cards
  const latestArticles = await listPublishedStudioArticles(12)
  // Serialize dates for client props
  const articles = latestArticles.map((a) => ({
    ...a,
    publishedAt: a.publishedAt,
  }))
  return <StudioHome latestArticles={articles} />
}
