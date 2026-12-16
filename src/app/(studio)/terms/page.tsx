import type { Metadata } from "next"
import { StudioLegalPage } from "../components/StudioLegalPage"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = {
  title: "Όροι — MEINDESK Studio",
  description:
    "Όροι χρήσης και συνεργασίας. Το MEINDESK Studio είναι brand· έργα και παραστατικά μέσω DataBase.",
}

export default function TermsPage() {
  return <StudioLegalPage docKey="terms" />
}
