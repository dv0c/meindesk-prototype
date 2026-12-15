import { Suspense } from "react"
import { ProjectStartWizard } from "../components/start/ProjectStartWizard"

export const metadata = {
  title: "Ξεκινήστε Έργο — MEINDESK Studio",
  description:
    "Σύντομο brief για ιστοσελίδα, e-shop, web εφαρμογή ή έτοιμο demo. Απαντάμε εντός μίας εργάσιμης ημέρας.",
}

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
