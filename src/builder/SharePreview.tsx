import { useState, useRef, useEffect } from "react"
import { Share2 } from "lucide-react"
import { createPreviewLink, revokePreviewLinks } from "./previewActions"

export type ShareScope = { generation: number; ids?: string[] }
export function SharePreview({
  siteId,
  page,
  scope,
  el,
}: {
  siteId: string
  page: string
  scope: ShareScope
  el: boolean
}) {
  const [open, toggle] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const pop = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    function outside(e: PointerEvent) {
      if (!pop.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node))
        toggle(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        toggle(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [open])
  const [name, setName] = useState("")
  const [token, setToken] = useState("")
  const [busy, wait] = useState(false)
  const [message, notify] = useState("")
  const t = (en: string, gr: string) => (el ? gr : en)
  const url = token
    ? location.origin + "/prototype/preview/" + token + "?page=" + encodeURIComponent(page)
    : ""
  async function update(revoke = false) {
    if (
      revoke &&
      !confirm(
        t(
          "Disable all shared previews for this website?",
          "Απενεργοποίηση όλων των συνδέσμων προεπισκόπησης του site;",
        ),
      )
    )
      return
    wait(true)
    notify("")
    try {
      if (revoke) {
        await revokePreviewLinks(siteId)
        setToken("")
        notify(t("Links revoked.", "Οι σύνδεσμοι ανακλήθηκαν."))
      } else {
        const key = await createPreviewLink(siteId, scope.generation, scope.ids, page, name)
        if (key) setToken(key)
        else
          notify(
            t(
              "The site changed. Reload the preview.",
              "Το site άλλαξε. Ανανέωσε την προεπισκόπηση.",
            ),
          )
      }
    } catch {
      notify(
        t(
          "Check your connection and preview, then retry.",
          "Έλεγξε τη σύνδεση και την προεπισκόπηση και δοκίμασε ξανά.",
        ),
      )
    } finally {
      wait(false)
    }
  }
  async function send(native: boolean) {
    try {
      if (native) await navigator.share({ title: "Website preview", url })
      else {
        await navigator.clipboard.writeText(url)
        notify(t("Copied", "Αντιγράφηκε"))
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        notify(t("Select and copy the link above.", "Επίλεξε και αντέγραψε τον σύνδεσμο παραπάνω."))
    }
  }
  const action = "pr-action"
  return (
    <>
      <button
        ref={trigger}
        title={t("Share preview", "Κοινοποίηση")}
        aria-label={t("Share preview", "Κοινοποίηση")}
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Share2 size={19} />
      </button>
      {open && (
        <section ref={pop} className="pr-pop">
          <strong>{t("Share preview", "Κοινοποίηση προεπισκόπησης")}</strong>
          <p className="my-3 text-neutral-300">
            {scope.ids
              ? t("Includes the selected release.", "Περιλαμβάνει την επιλεγμένη έκδοση.")
              : t("Includes all saved drafts.", "Περιλαμβάνει όλα τα αποθηκευμένα προσχέδια.")}{" "}
            {t(
              "Anyone with the link can view it for 7 days without signing in.",
              "Όποιος έχει τον σύνδεσμο μπορεί να τη δει για 7 ημέρες χωρίς σύνδεση.",
            )}
          </p>
          {url ? (
            <>
              <input
                className="mb-3 w-full rounded-lg bg-black p-3 text-base"
                aria-label="Preview URL"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
              <div className="flex flex-wrap gap-2">
                {typeof navigator.share === "function" && (
                  <button className={action} onClick={() => send(true)}>
                    {t("Share", "Κοινοποίηση")}
                  </button>
                )}
                <button className={action} onClick={() => send(false)}>
                  {t("Copy link", "Αντιγραφή")}
                </button>
              </div>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!busy) void update()
              }}
            >
              <label>
                {t("Private name (optional)", "Ιδιωτικό όνομα (προαιρετικό)")}
                <input
                  maxLength={80}
                  disabled={busy}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("Client or project", "Πελάτης ή έργο")}
                  className="my-2 w-full rounded-lg bg-black p-3 text-base"
                />
              </label>
              <button className="pr-primary" disabled={busy}>
                {t("Create link", "Δημιουργία συνδέσμου")}
              </button>
            </form>
          )}
          <a className="pr-manage" href={"/dashboard/" + siteId + "?panel=links"}>
            {t("Manage preview links", "Διαχείριση συνδέσμων")}
          </a>
          <button className="pr-revoke" disabled={busy} onClick={() => update(true)}>
            {t("Revoke all preview links", "Ανάκληση όλων των συνδέσμων")}
          </button>
          <div role="status">{busy ? "…" : message}</div>
        </section>
      )}
    </>
  )
}
