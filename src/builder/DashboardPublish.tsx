"use client"

import { useState } from "react"
import { CheckCircle2, Globe } from "lucide-react"
import DashboardPreview from "./DashboardPreview"
import { pathOf, releaseMap, validateRelease, type Library, type Workspace } from "./model"
import { request } from "./useWorkspace"
import { usePreferences } from "./Preferences"

export function DashboardPublish({
  siteId,
  initial,
  previous,
  website,
}: {
  siteId: string
  initial: Workspace
  previous: Library
  website: string | null
}) {
  const el = usePreferences().lang === "el"
  const t = (en: string, gr: string) => (el ? gr : en)
  const { docs, live, draft, generation } = initial
  const back = "/dashboard/" + siteId
  const changes = Array.from(new Set([...Object.keys(draft), ...Object.keys(live)])).filter(
    (id) => draft[id] !== live[id],
  )
  const [ids, pick] = useState<string[]>([])
  const [busy, wait] = useState(false)
  const [done, finish] = useState(false)
  const [error, fail] = useState("")
  const next = ids.length ? releaseMap(docs, draft, live, ids) : live
  const included = changes.filter((id) => next[id] !== live[id])
  const deletions = included.filter((id) => !draft[id]).length
  const [preview, setPreview] = useState<Library>()
  function review() {
    const result: Library = {}
    for (const [key, rev] of Object.entries(next)) {
      result[key] = draft[key] === rev ? docs[key] : previous[key]
    }
    try {
      validateRelease(result)
      fail("")
      setPreview(result)
    } catch (e) {
      fail((e as Error).message)
    }
  }
  async function publish() {
    if (busy || done || !ids.length) return
    wait(true)
    fail("")
    try {
      await request("/api/team/" + siteId + "/studio", { op: "publish", generation, ids })
      finish(true)
    } catch (e) {
      fail(e instanceof Error ? e.message : t("Publish failed", "Η δημοσίευση απέτυχε"))
    } finally {
      wait(false)
    }
  }
  return (
    <main className="min-h-dvh bg-[#111] text-white text-sm">
      <div className="mx-auto max-w-xl p-4">
        <a className="inline-flex min-h-11 items-center text-neutral-300" href={back}>
          ← Dashboard
        </a>
        <h1 className="mt-5 text-2xl font-semibold">
          {done
            ? t("Changes published", "Οι αλλαγές δημοσιεύτηκαν")
            : t("Publish site", "Δημοσίευση site")}
        </h1>
        <p className="my-4 flex items-center gap-2 break-all text-neutral-400">
          <Globe size={16} className="shrink-0" />
          {website || docs.site.title}
        </p>
        {done || !changes.length ? (
          <div role="status" className="space-y-5 rounded-2xl bg-neutral-900 p-5">
            <CheckCircle2 className="text-green-400" />
            <p>
              {done
                ? t("Your selection is live.", "Οι αλλαγές που επέλεξες είναι πλέον δημόσιες.")
                : t("All changes are published.", "Όλες οι αλλαγές έχουν δημοσιευτεί.")}
            </p>
            {website && (
              <a
                className="inline-block underline"
                href={website}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("View site", "Προβολή site")} ↗
              </a>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <strong>
                {t("Pending changes", "Εκκρεμείς αλλαγές")} ({changes.length})
              </strong>
              <button
                className="min-h-11 text-orange-400"
                disabled={busy}
                onClick={() => pick(ids.length === changes.length ? [] : changes)}
              >
                {ids.length === changes.length
                  ? t("Clear", "Καθαρισμός")
                  : t("Select all", "Επιλογή όλων")}
              </button>
            </div>
            <div className="divide-y divide-neutral-800 rounded-2xl bg-neutral-900 px-4">
              {changes.map((id) => {
                const doc = docs[id]
                const required = included.includes(id) && !ids.includes(id)
                return (
                  <label key={id} className="flex min-h-16 items-center gap-3 py-3">
                    <input
                      type="checkbox"
                      className="size-5 shrink-0 accent-orange-500"
                      checked={included.includes(id)}
                      disabled={busy || required}
                      onChange={(e) =>
                        pick(e.target.checked ? [...ids, id] : ids.filter((k) => k !== id))
                      }
                    />
                    <span className="min-w-0 flex-1 break-words">
                      {doc?.title || previous[id]?.title || id}
                      {doc && (
                        <small className="block text-neutral-400">
                          {pathOf(doc, docs) || doc.kind}
                          {doc.data.originalStatus === "DRAFT" && !live[id] ? " · CMS draft" : ""}
                        </small>
                      )}
                    </span>
                    <small className={doc ? "text-neutral-300" : "text-red-400"}>
                      {required
                        ? t("Required", "Απαραίτητο")
                        : !doc
                          ? t("Remove", "Διαγραφή")
                          : live[id]
                            ? t("Edited", "Αλλαγή")
                            : t("New", "Νέο")}
                    </small>
                  </label>
                )
              })}
            </div>
            <div className="sticky bottom-0 space-y-3 bg-[#111] py-4">
              <p className="text-xs text-neutral-400">
                {t(
                  "Required content is included automatically. Unselected drafts stay private.",
                  "Το απαραίτητο περιεχόμενο προστίθεται αυτόματα. Τα υπόλοιπα προσχέδια παραμένουν ιδιωτικά.",
                )}
              </p>
              {deletions > 0 && (
                <p className="text-red-400">
                  {t("Removals from the live site", "Διαγραφές από το δημοσιευμένο site")} ·{" "}
                  {deletions}
                </p>
              )}
              {error && (
                <p role="alert" className="text-red-400">
                  {error}{" "}
                  <button className="underline" onClick={() => location.reload()}>
                    {t("Reload", "Ανανέωση")}
                  </button>
                </p>
              )}
              {preview && (
                <DashboardPreview
                  siteId={siteId}
                  docs={preview}
                  share={{ generation, ids }}
                  start={ids.find((key) => preview[key] && pathOf(preview[key], preview))}
                  close={() => setPreview(undefined)}
                />
              )}
              <button
                disabled={busy || !ids.length}
                onClick={review}
                className="min-h-11 w-full rounded-xl bg-neutral-800 font-medium disabled:opacity-40"
              >
                {t("Preview selection", "Προεπισκόπηση επιλογής")}
              </button>
              <button
                disabled={busy || !ids.length}
                onClick={publish}
                className="min-h-12 w-full rounded-xl bg-orange-500 font-semibold text-black disabled:opacity-40"
              >
                {busy
                  ? t("Publishing…", "Δημοσίευση…")
                  : t("Publish selection", "Δημοσίευση επιλογής") + " (" + included.length + ")"}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
