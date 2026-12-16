import type { Metadata } from "next"
import { StudioContactPage } from "../components/StudioContactPage"
import { studioPageMeta } from "../lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = studioPageMeta({
  title: "Επικοινωνία — MEINDESK Studio",
  description:
    "Σύντομη φόρμα επικοινωνίας MEINDESK Studio. Ιστοσελίδες, e-shops, PDA και ψηφιακή προώθηση στην Αμαλιάδα.",
  path: "/contact",
})

export default function ContactPage() {
  return <StudioContactPage />
}
