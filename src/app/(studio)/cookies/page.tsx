import type { Metadata } from "next"
import { StudioLegalPage } from "../components/StudioLegalPage"

export const dynamic = "force-static"
export const revalidate = false

export const metadata: Metadata = {
  title: "Cookies — MEINDESK Studio",
  description: "Πολιτική cookies για τον ιστότοπο MEINDESK Studio.",
}

export default function CookiesPage() {
  return <StudioLegalPage docKey="cookies" />
}
