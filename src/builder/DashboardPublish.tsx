"use client"

import { useState } from "react"
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Eye,
  UploadCloud,
  PanelsTopLeft,
  FileText,
  LayoutTemplate,
  Blocks,
  Database,
  ShoppingBag,
  Settings,
  LockKeyhole,
  AlertTriangle,
  Layers,
  Check,
} from "lucide-react"
import { DraftReview } from "./DraftReview"
import { SiteIcon } from "./SiteIcon"
import "./dashboard.css"
import "./dashboard-publish.css"
import DashboardPreview from "./DashboardPreview"
import { pathOf, releaseMap, validateRelease, type Library, type Workspace } from "./model"
import { request } from "./useWorkspace"
import { usePreferences } from "./Preferences"

export function DashboardPublish({
  siteId,
  initial,
  previous,
  website,
  favicon,
}: {
  siteId: string
  initial: Workspace
  previous: Library
  website: string | null
  favicon?: string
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
  const icons = {
    page: PanelsTopLeft,
    article: FileText,
    template: LayoutTemplate,
    widget: Blocks,
    collection: Database,
    item: Layers,
    product: ShoppingBag,
    site: Settings,
  }
  const requiredCount = included.filter((id) => !ids.includes(id)).length
  const checked = new Set(included)
  const selected = new Set(ids)
  function change(selection: string[]) {
    fail("")
    pick(selection)
  }
  return (
    <>
      <div className="pt pub">
        <div className="pt-heading">
          <h1>
            {done
              ? t("Changes published", "Οι αλλαγές δημοσιεύτηκαν")
              : t("Publish site", "Δημοσίευση ιστοτόπου")}
          </h1>
          <a className="pt-action" href={back}>
            <ArrowLeft />
            {t("Dashboard", "Πίνακας ελέγχου")}
          </a>
        </div>
        {done || !changes.length ? (
          <section className="pt-card pub-success" role="status">
            <CheckCircle2 />
            <h2>
              {done
                ? t("Your selection is live.", "Οι αλλαγές σου δημοσιεύτηκαν.")
                : t("All changes are published.", "Όλες οι αλλαγές έχουν δημοσιευτεί.")}
            </h2>
            {website && (
              <a className="pt-primary" href={website} target="_blank" rel="noopener noreferrer">
                {t("View site", "Προβολή ιστοτόπου")}
                <ArrowUpRight />
              </a>
            )}
          </section>
        ) : (
          <div className="pub-layout">
            <section className="pt-card pub-list">
              <header>
                <h2>
                  {t("Pending changes", "Εκκρεμείς αλλαγές")} <span>{changes.length}</span>
                </h2>
                <button
                  disabled={busy}
                  onClick={() => change(checked.size === changes.length ? [] : changes)}
                >
                  {checked.size === changes.length
                    ? t("Clear selection", "Αποεπιλογή όλων")
                    : t("Select all", "Επιλογή όλων")}
                </button>
              </header>
              {changes.map((id) => {
                const doc = docs[id],
                  record = doc || previous[id]
                const required = checked.has(id) && !selected.has(id)
                const Icon = record ? icons[record.kind] : FileText
                const status = !doc ? "remove" : live[id] ? "edit" : "new"
                return (
                  <div key={id} className="pub-entry">
                    <label className="pub-row" data-checked={checked.has(id)}>
                      <input
                        type="checkbox"
                        checked={checked.has(id)}
                        disabled={busy || required}
                        onChange={(e) =>
                          change(e.target.checked ? [...ids, id] : ids.filter((k) => k !== id))
                        }
                      />
                      <span className="pub-box">
                        <Check />
                      </span>
                      <span className="pub-icon">
                        <Icon />
                      </span>
                      <span className="pub-doc">
                        <strong>{record?.title || id}</strong>
                        <small>
                          {doc ? pathOf(doc, docs) || doc.kind : record?.kind}
                          {doc?.data.originalStatus === "DRAFT" && !live[id]
                            ? t(" · CMS draft", " · Πρόχειρο CMS")
                            : ""}
                        </small>
                      </span>
                      <span className="pub-status" data-status={status}>
                        {required && <LockKeyhole />}
                        {required
                          ? t("Required", "Απαραίτητο")
                          : !doc
                            ? t("Remove", "Διαγραφή")
                            : live[id]
                              ? t("Edited", "Επεξεργασμένο")
                              : t("New", "Νέο")}
                      </span>
                    </label>
                    <DraftReview
                      url={"/api/team/" + siteId + "/studio"}
                      id={id}
                      generation={generation}
                      before={previous[id]}
                      after={doc}
                      busy={busy}
                      wait={wait}
                      t={t}
                    />
                  </div>
                )
              })}
            </section>
            <aside className="pt-card pub-review">
              <header>
                <span className="pub-icon">
                  <SiteIcon src={favicon} size={24}>
                    <Globe />
                  </SiteIcon>
                </span>
                <div>
                  <h2>{docs.site.title}</h2>
                  <small>{website?.replace(/^https?:\/\//, "")}</small>
                </div>
              </header>
              <div className="pub-body">
                <h2>{t("Publish summary", "Σύνοψη δημοσίευσης")}</h2>
                <dl aria-live="polite">
                  <div>
                    <dt>{t("Selected", "Επιλεγμένες")}</dt>
                    <dd>
                      {ids.length} / {changes.length}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("Included automatically", "Αυτόματη προσθήκη")}</dt>
                    <dd>{requiredCount}</dd>
                  </div>
                  <div>
                    <dt>{t("Remaining drafts", "Υπόλοιπα προσχέδια")}</dt>
                    <dd>{changes.length - included.length}</dd>
                  </div>
                </dl>
                <p className="pub-note">
                  <LockKeyhole />
                  {t(
                    "Required content is included automatically. Other drafts stay private.",
                    "Το απαραίτητο περιεχόμενο προστίθεται αυτόματα. Τα υπόλοιπα προσχέδια παραμένουν ιδιωτικά.",
                  )}
                </p>
                {deletions > 0 && (
                  <p className="pub-warning">
                    <AlertTriangle />
                    {t("Removals from the live site", "Διαγραφές από τον ιστότοπο")} · {deletions}
                  </p>
                )}
                {error && (
                  <p role="alert" className="pub-warning">
                    {error} <button onClick={() => location.reload()}>{t("Reload", "Ανανέωση")}</button>
                  </p>
                )}
                <button disabled={busy || !ids.length} onClick={review} className="pt-action">
                  <Eye />
                  {t("Preview selection", "Προεπισκόπηση επιλογής")}
                </button>
                <button
                  data-agent-ignore
                  disabled={busy || !ids.length}
                  onClick={publish}
                  className="pt-primary"
                >
                  <UploadCloud />
                  {busy
                    ? t("Publishing…", "Δημοσίευση…")
                    : t("Publish selection", "Δημοσίευση επιλογής") + " (" + included.length + ")"}
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
      {preview && (
        <DashboardPreview
          siteId={siteId}
          docs={preview}
          share={{ generation, ids }}
          start={ids.find((key) => preview[key] && pathOf(preview[key], preview))}
          close={() => setPreview(undefined)}
        />
      )}
    </>
  )
}
