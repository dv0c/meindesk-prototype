import type { Metadata } from "next"
import { StudioLegalPage } from "../components/StudioLegalPage"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Απόρρητο — MEINDESK Studio",
  description:
    "Πώς χρησιμοποιούνται τα στοιχεία επικοινωνίας και τα δεδομένα επισκέψεων στο meindesk.gr.",
}

export default function PrivacyPage() {
  return <StudioLegalPage docKey="privacy" controllerName="Μειντάνης Αναστάσιος" />
}
