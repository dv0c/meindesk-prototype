import type { Metadata } from "next"
import { StudioLegalPage } from "../components/StudioLegalPage"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = {
  title: "Όροι — MEINDESK Studio",
  description:
    "Όροι περιήγησης, δοκιμής του Prototype και εκδήλωσης ενδιαφέροντος για μελλοντική συνεργασία.",
}

export default function TermsPage() {
  return <StudioLegalPage docKey="terms" />
}
