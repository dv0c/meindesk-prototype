import type { Metadata } from "next"
import { StudioLegalPage } from "../components/StudioLegalPage"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = {
  title: "Απόρρητο — MEINDESK Studio",
  description:
    "Πολιτική απορρήτου MEINDESK Studio. Υπεύθυνος επεξεργασίας προς το παρόν: DataBase (ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ).",
}

export default function PrivacyPage() {
  return <StudioLegalPage docKey="privacy" />
}
