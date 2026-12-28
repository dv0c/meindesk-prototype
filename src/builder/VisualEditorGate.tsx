"use client"

import { Monitor } from "lucide-react"
import { useSyncExternalStore, type ReactNode } from "react"
import { usePreferences } from "./Preferences"

const smallScreen =
  "(width < 768px), (pointer: coarse) and (height < 500px) and (orientation: landscape)"

function subscribe(notify: () => void) {
  const media = window.matchMedia(smallScreen)
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}

export function VisualEditorGate({
  children,
  back,
  onBack,
}: {
  children: ReactNode
  back: string
  onBack?: () => void
}) {
  const blocked = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(smallScreen).matches,
    () => null,
  )
  const greek = usePreferences().lang === "el"
  if (blocked === null) return null
  if (!blocked) return children
  return (
    <main className="pt-editor-notice" lang={greek ? "el" : "en"}>
      <Monitor size={36} strokeWidth={1.5} color="#ff7900" aria-hidden />
      <h1>
        {greek
          ? "Ο Visual Editor δεν υποστηρίζεται ακόμη σε μικρές οθόνες."
          : "The Visual Editor isn’t supported on small screens yet."}
      </h1>
      <p>
        {greek
          ? "Άνοιξε το project σε υπολογιστή ή σε μεγαλύτερη οθόνη για να το επεξεργαστείς."
          : "Open your project on a computer or a larger screen to edit it."}
      </p>
      <a
        href={back}
        onClick={
          onBack
            ? (e) => {
                e.preventDefault()
                onBack()
              }
            : undefined
        }
      >
        {greek ? "Επιστροφή" : "Go back"}
      </a>
    </main>
  )
}
