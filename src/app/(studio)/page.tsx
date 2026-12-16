import type { Metadata } from "next"
import { StudioHome } from "./components/StudioHome"
import { STUDIO_HERO_OG, studioPageMeta } from "./lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = studioPageMeta({
  title:
    "MEINDESK Studio — Ιστοσελίδες, E-shop, PDA & Ψηφιακά Προϊόντα | Αμαλιάδα",
  description:
    "Στούντιο στην Αμαλιάδα: ιστοσελίδες, e-shops, PDA παραγγελιοληψία για εστίαση, web εφαρμογές και έτοιμα demos ανά κλάδο.",
  path: "/",
  absoluteTitle: true,
  image: STUDIO_HERO_OG,
  imageAlt: "MEINDESK Studio — hero",
  keywords: [
    "MEINDESK Studio",
    "ιστοσελίδες Αμαλιάδα",
    "κατασκευή ιστοσελίδων Ηλεία",
    "e-shop Ελλάδα",
    "PDA παραγγελιοληψία",
  ],
})

export default function StudioHomepage() {
  return <StudioHome />
}
