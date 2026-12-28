"use client"

import { useEffect, useState, useRef } from "react"
import "./preview-ui.css"
import { PrototypeLogo } from "./PrototypeLogo"
import { ArrowLeft, Eye, Pencil, Link2, Copy, ExternalLink, Link2Off } from "lucide-react"
import { usePreferences } from "./Preferences"
import { renamePreviewLink, activePreviewLinks, revokePreviewLink } from "./previewActions"

type Links = Awaited<ReturnType<typeof activePreviewLinks>>
export default function PreviewLinks({ siteId, title }: { siteId: string; title: string }) {
  const el = usePreferences().lang === "el"
  const t = (en: string, gr: string) => (el ? gr : en)
  const [rows, set] = useState<Links>()
  const [error, fail] = useState(false)
  const [busy, wait] = useState("")
  const [copied, mark] = useState("")
  const [retry, refresh] = useState(0)
  const [editing, edit] = useState("")
  const [name, setName] = useState("")
  const revision = useRef(0)
  useEffect(() => {
    async function load() {
      const request = ++revision.current
      try {
        const links = await activePreviewLinks(siteId)
        if (request === revision.current) {
          set(links)
          fail(false)
        }
      } catch {
        if (request === revision.current) fail(true)
      }
    }
    void load()
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load()
    }, 30000)
    window.addEventListener("focus", load)
    return () => {
      revision.current++
      window.clearInterval(timer)
      window.removeEventListener("focus", load)
    }
  }, [siteId, retry])
  useEffect(() => {
    if (!rows?.length) return
    const next = Math.min(...rows.map((row) => row.expires))
    const timer = setTimeout(
      () => set(rows.filter((row) => row.expires > Date.now())),
      Math.max(0, next - Date.now() + 10),
    )
    return () => clearTimeout(timer)
  }, [rows])
  async function rename(id: string) {
    if (busy) return
    wait(id)
    try {
      const saved = await renamePreviewLink(siteId, id, name)
      revision.current++
      set((old) => old?.map((row) => (row.id === id ? { ...row, name: saved } : row)))
      edit("")
      fail(false)
    } catch {
      fail(true)
    } finally {
      wait("")
    }
  }
  async function revoke(id: string) {
    if (
      busy ||
      !confirm(
        t("Revoke only this link?", "Ανάκληση μόνο αυτού του συνδέσμου;") + " #" + id.slice(-8),
      )
    )
      return
    wait(id)
    try {
      await revokePreviewLink(siteId, id)
      revision.current++
      set((old) => old?.filter((row) => row.id !== id))
      fail(false)
    } catch {
      fail(true)
    } finally {
      wait("")
    }
  }
  const date = (n: number) =>
    new Date(n).toLocaleString(el ? "el-GR" : "en-GB", { dateStyle: "medium", timeStyle: "short" })
  const button = "pr-action"
  const back = "/dashboard/" + siteId
  return (
    <main className="pr-list">
      <header className="pr-bar">
        <div className="pr-left">
          <PrototypeLogo compact />
          <a aria-label="Dashboard" href={back}>
            <ArrowLeft />
            <span>Dashboard</span>
          </a>
        </div>
        <strong className="pr-title">{title}</strong>
        <div className="pr-right">
          <a className="pr-action" href={back + "?panel=preview"}>
            <Eye />
            {t("Preview", "Προεπισκόπηση")}
          </a>
        </div>
      </header>
      <div className="pr-content">
        <h1>
          {t("Preview links", "Σύνδεσμοι προεπισκόπησης")} {rows && <small>{rows.length}</small>}
        </h1>
        {error ? (
          <p role="alert">
            {t("Unable to update links.", "Αδυναμία ενημέρωσης συνδέσμων.")}{" "}
            <button className={button} onClick={() => refresh(retry + 1)}>
              {t("Retry", "Επανάληψη")}
            </button>
          </p>
        ) : !rows ? (
          <p role="status">{t("Loading…", "Φόρτωση…")}</p>
        ) : !rows.length ? (
          <div className="pr-empty">
            <Link2 />
            {t("No active links.", "Δεν υπάρχουν ενεργοί σύνδεσμοι.")}
            <a className="pr-action" href={back + "?panel=preview"}>
              {t("Open preview", "Προεπισκόπηση")}
            </a>
          </div>
        ) : null}
        <div className="pr-rows">
          {rows?.map((row) => (
            <article key={row.id} className="pr-item">
              <div className="pr-info">
                {editing === row.id ? (
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      void rename(row.id)
                    }}
                  >
                    <label>
                      {t("Private name", "Ιδιωτικό όνομα")}
                      <input
                        autoFocus
                        maxLength={80}
                        className="mt-1 w-full rounded-lg bg-black p-3 text-base"
                        disabled={!!busy}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                    <div className="flex gap-2">
                      <button disabled={!!busy} className={button}>
                        {t("Save", "Αποθήκευση")}
                      </button>
                      <button
                        disabled={!!busy}
                        type="button"
                        className={button}
                        onClick={() => edit("")}
                      >
                        {t("Cancel", "Ακύρωση")}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="pr-name">
                    <h2>{row.name || t("Unnamed link", "Χωρίς όνομα")}</h2>
                    <button
                      className="pr-edit"
                      disabled={!!busy}
                      title={t("Rename", "Μετονομασία")}
                      aria-label={t("Rename", "Μετονομασία")}
                      onClick={() => {
                        edit(row.id)
                        setName(row.name || "")
                      }}
                    >
                      <Pencil />
                    </button>
                  </div>
                )}
                <p>
                  {row.selection === undefined
                    ? t("Preview", "Προεπισκόπηση")
                    : row.selection
                      ? t("Selection", "Επιλογή")
                      : t("Draft", "Προσχέδιο")}{" "}
                  · #{row.id.slice(-8)}
                </p>
                {row.path ? (
                  <details
                    className="pr-url"
                    key={copied === "manual" + row.id ? "manual" : "default"}
                    open={copied === "manual" + row.id}
                  >
                    <summary>URL</summary>
                    <input
                      aria-label="Preview URL"
                      readOnly
                      value={location.origin + row.path}
                      onFocus={(e) => e.target.select()}
                    />
                  </details>
                ) : (
                  <small className="pr-url">ID · {row.id}</small>
                )}
              </div>
              <dl>
                <div>
                  <dt>{t("Opens", "Ανοίγματα")}</dt>
                  <dd className="pr-count" data-seen={!!row.opens}>
                    {row.opens || 0}
                  </dd>
                </div>
                <div>
                  <dt>{t("Last opened", "Τελευταίο άνοιγμα")}</dt>
                  <dd>{row.lastOpened ? date(row.lastOpened) : t("Not yet", "Δεν ανοίχτηκε")}</dd>
                </div>
                <div>
                  <dt>{t("Created", "Δημιουργία")}</dt>
                  <dd>{date(row.created)}</dd>
                </div>
                <div>
                  <dt>{t("Expires", "Λήξη")}</dt>
                  <dd>{date(row.expires)}</dd>
                </div>
              </dl>
              <div className="pr-actions">
                {row.path && (
                  <>
                    <a className={button} href={row.path} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={15} />
                      {t("Open", "Άνοιγμα")}
                    </a>
                    <button
                      className={button}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(location.origin + row.path)
                          mark(row.id)
                        } catch {
                          mark("manual" + row.id)
                        }
                      }}
                    >
                      <Copy size={15} />
                      {copied === row.id ? t("Copied", "Αντιγράφηκε") : t("Copy", "Αντιγραφή")}
                    </button>
                  </>
                )}
                <button
                  className={button + " pr-revoke"}
                  disabled={!!busy}
                  onClick={() => revoke(row.id)}
                >
                  <Link2Off size={15} />
                  {busy === row.id && editing !== row.id ? "…" : t("Revoke", "Ανάκληση")}
                </button>
              </div>
              {copied === "manual" + row.id && (
                <p>
                  {t(
                    "Select and copy the URL above.",
                    "Επίλεξε και αντέγραψε τον σύνδεσμο παραπάνω.",
                  )}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}
