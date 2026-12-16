import { Suspense } from "react"
import { ProjectStartWizard } from "../components/start/ProjectStartWizard"
import { studioPageMeta } from "../lib/studio-seo-meta"

export const dynamic = "force-static"
export const revalidate = false

export const metadata = studioPageMeta({
  title: "Ξεκινήστε Έργο — MEINDESK Studio",
  description:
    "Σύντομο brief για ιστοσελίδα, e-shop, PDA παραγγελιοληψία, web εφαρμογή ή έτοιμο demo. Απαντάμε εντός μίας εργάσιμης ημέρας.",
  path: "/start",
})

export default function StartPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-white text-sm text-[#717171]">
          Loading…
        </div>
      }
    >
      <ProjectStartWizard />
    </Suspense>
  )
}
