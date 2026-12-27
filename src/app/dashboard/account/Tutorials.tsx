"use client"
import { useState } from "react"
import {
  CheckCircle2,
  PanelsTopLeft,
  Database,
  Store,
  PenLine,
  House,
  RotateCcw,
  Play,
} from "lucide-react"
import { toast } from "sonner"
import { usePreferences } from "@/builder/Preferences"
import { studioPath } from "@/builder/studios"
import { resetTutorials } from "./tutorialActions"
import "./tutorials.css"

export type TutorialProps = {
  progress: { area: string; state: string; step: number }[]
  sites: { id: string; title: string; owner: boolean }[]
}
const guides = [
  ["dashboard", "Dashboard", House],
  ["builder", "Page Builder", PanelsTopLeft],
  ["article", "Article Editor", PenLine],
  ["cms", "CMS Studio", Database],
  ["store", "Store Manager", Store],
  ["demo-builder", "Page Builder · Demo", PanelsTopLeft],
  ["demo-article", "Article Editor · Demo", PenLine],
] as const

export function Tutorials({ progress, sites }: TutorialProps) {
  const el = usePreferences().lang === "el"
  const [busy, setBusy] = useState(false)
  const [choice, choose] = useState("")
  const visible = guides.filter(
    ([area]) => !area.startsWith("demo-") || progress.some((p) => p.area === area),
  )
  const completed = visible.filter(([area]) =>
    progress.some((p) => p.area === area && p.state === "completed"),
  ).length
  async function reset(area: string, url?: string) {
    setBusy(true)
    try {
      await resetTutorials(area)
      if (url) {
        window.location.assign(url)
        return
      }
      toast.success(el ? "Έγινε επαναφορά των ξεναγήσεων." : "Tutorial progress reset.")
      choose("")
    } catch {
      toast.error(
        el ? "Η επαναφορά απέτυχε. Δοκίμασε ξανά." : "Could not reset progress. Please try again.",
      )
    }
    setBusy(false)
  }
  return (
    <div className="account-guides">
      <div className="ag-head">
        <h2>{el ? "Ξεναγήσεις" : "Tutorials"}</h2>
        <span>
          {completed} / {visible.length} {el ? "ολοκληρωμένες" : "completed"}
        </span>
      </div>
      <progress
        value={completed}
        max={visible.length}
        aria-label={el ? "Πρόοδος" : "Tutorial progress"}
      />
      {visible.map(([area, title, Icon]) => {
        const entry = progress.find((p) => p.area === area)
        const done = entry?.state === "completed"
        const status = done
          ? el
            ? "Ολοκληρώθηκε"
            : "Completed"
          : entry?.state === "skipped"
            ? el
              ? "Παραλείφθηκε"
              : "Skipped"
            : entry
              ? (el ? "Βήμα " : "Step ") + (entry.step + 1)
              : el
                ? "Δεν ξεκίνησε"
                : "Not started"
        const options = sites.filter((s) => area !== "store" || s.owner)
        const path = (id: string) =>
          area === "dashboard"
            ? "/dashboard"
            : studioPath(
                id,
                area === "article" || area === "demo-article"
                  ? "articles"
                  : area === "demo-builder"
                    ? "builder"
                    : area,
              )
        const destination =
          area === "dashboard" || area.startsWith("demo-")
            ? path("try")
            : options.length === 1
              ? path(options[0].id)
              : null
        const Action = entry ? RotateCcw : Play
        return (
          <div className="ag-row" key={area}>
            <Icon />
            <div>
              <strong>{title}</strong>
              <span className={done ? "ag-done" : ""}>
                {done && <CheckCircle2 size={14} />}
                {status}
              </span>
            </div>
            <button
              disabled={busy}
              aria-expanded={destination ? undefined : choice === area}
              onClick={() =>
                destination ? reset(area, destination) : choose(choice === area ? "" : area)
              }
            >
              <Action size={15} />
              {entry ? (el ? "Επανεκκίνηση" : "Restart") : el ? "Έναρξη" : "Start"}
            </button>
            {choice === area && (
              <div className="ag-options">
                {options.length ? (
                  <>
                    {el ? "Επίλεξε ιστοσελίδα" : "Choose a website"}
                    {options.map((s) => (
                      <button key={s.id} disabled={busy} onClick={() => reset(area, path(s.id))}>
                        {s.title}
                      </button>
                    ))}
                  </>
                ) : (
                  <a href="/dashboard?new=1">
                    {el
                      ? "Δημιούργησε πρώτα μια δική σου ιστοσελίδα"
                      : "Create your own website first"}
                  </a>
                )}
              </div>
            )}
          </div>
        )
      })}
      <div className="ag-reset">
        {choice === "all" ? (
          <>
            <p>
              {el
                ? "Οι ξεναγήσεις θα ξεκινήσουν από την αρχή στην επόμενη επίσκεψη σε κάθε εργαλείο. Οι ιστοσελίδες σου δεν αλλάζουν."
                : "Each tutorial will start from the beginning next time you visit its workspace. Your websites stay unchanged."}
            </p>
            <button disabled={busy} onClick={() => choose("")}>
              {el ? "Ακύρωση" : "Cancel"}
            </button>
            <button disabled={busy} onClick={() => reset("all")}>
              {el ? "Επιβεβαίωση επαναφοράς" : "Confirm reset"}
            </button>
          </>
        ) : (
          <button disabled={busy || !progress.length} onClick={() => choose("all")}>
            <RotateCcw size={15} />
            {el ? "Επαναφορά όλων" : "Reset all tutorials"}
          </button>
        )}
      </div>
    </div>
  )
}
