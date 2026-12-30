import { useMemo, useRef, useState } from "react"
import { ChevronDown, Undo2, Clock3 } from "lucide-react"
import { differences, type Credit, type Difference } from "./draftDiff"
import type { Doc } from "./model"
import { request } from "./useWorkspace"

export function DraftReview({
  url,
  id,
  generation,
  before,
  after,
  busy,
  wait,
  t,
}: {
  url: string
  id: string
  generation: number
  before?: Doc
  after?: Doc
  busy: boolean
  wait: (flag: boolean) => void
  t: (en: string, gr: string) => string
}) {
  const changes = useMemo(() => differences(before, after), [before, after])
  const [credits, setCredits] = useState<(Credit | null)[]>()
  const [failed, fail] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const [field, choose] = useState<Difference>()
  const [error, setError] = useState("")
  async function load() {
    if (credits) return
    try {
      setCredits((await request(url, { op: "draftCredits", id, generation })) || [])
      fail(false)
    } catch {
      fail(true)
    }
  }
  function confirm(d?: Difference) {
    choose(d)
    setError("")
    dialog.current?.showModal()
  }
  async function revert() {
    if (busy) return
    wait(true)
    try {
      await request(url, { op: "revertDraft", id, generation, path: field?.path })
      window.location.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      wait(false)
    }
  }
  const action = !before
    ? t("Discard new draft", "Απόρριψη νέου προσχεδίου")
    : !after
      ? t("Restore document", "Επαναφορά εγγράφου")
      : t("Revert all in this document", "Αναίρεση όλων στο έγγραφο")
  function value(v: unknown) {
    return v === undefined
      ? t("Absent", "Απουσιάζει")
      : v === ""
        ? t("Empty", "Κενό")
        : typeof v === "string"
          ? v
          : JSON.stringify(v, null, 2)
  }
  function highlight(value: string, other: string) {
    let start = 0,
      end = 0
    const length = Math.min(value.length, other.length)
    while (start < length && value[start] === other[start]) start++
    while (end < length - start && value[value.length - end - 1] === other[other.length - end - 1]) end++
    return (
      <>
        {value.slice(0, start)}
        <mark>{value.slice(start, value.length - end)}</mark>
        {value.slice(value.length - end)}
      </>
    )
  }
  function compare(d: Difference) {
    const left = value(d.before),
      right = value(d.after)
    return (
      <div className="pub-compare" data-agent-ignore>
        <div>
          <b>{t("Live", "Δημοσιευμένο")}</b>
          <pre>{highlight(left, right)}</pre>
        </div>
        <div>
          <b>{t("Draft", "Προσχέδιο")}</b>
          <pre>{highlight(right, left)}</pre>
        </div>
      </div>
    )
  }
  return (
    <details
      className="pub-diff"
      onToggle={(e) => {
        if (e.currentTarget.open) void load()
      }}
    >
      <summary>
        <ChevronDown />
        {t("Review changes", "Έλεγχος αλλαγών")} · {changes.length}
      </summary>
      {changes.map((d, i) => {
        const credit = credits?.[i]
        return (
          <div className="pub-field" key={JSON.stringify(d.path)}>
            <strong>{d.label || t("Entire document", "Ολόκληρο έγγραφο")}</strong>
            <small>
              <Clock3 />
              {credit
                ? (credit.name || t("Unknown user", "Άγνωστος χρήστης")) +
                  " · " +
                  new Date(credit.time).toLocaleString()
                : failed || credits
                  ? t("Attribution unavailable", "Δεν βρέθηκε συντάκτης")
                  : t("Loading history…", "Φόρτωση ιστορικού…")}
            </small>
            {compare(d)}
            {!!d.path.length && (
              <button data-agent-ignore disabled={busy} onClick={() => confirm(d)}>
                <Undo2 />
                {t("Revert this change", "Αναίρεση αλλαγής")}
              </button>
            )}
          </div>
        )
      })}
      {!changes.length && (
        <p>{t("Same content, different revision.", "Ίδιο περιεχόμενο σε διαφορετική έκδοση.")}</p>
      )}
      <button data-agent-ignore disabled={busy} onClick={() => confirm()}>
        <Undo2 />
        {action}
      </button>
      <dialog
        ref={dialog}
        data-agent-ignore
        aria-label={action}
        onCancel={(e) => {
          if (busy) e.preventDefault()
        }}
      >
        <h2>{field ? t("Revert this change?", "Αναίρεση αλλαγής;") : action}</h2>
        <p>
          {(after || before)?.title} · {field?.label || t("Entire document", "Ολόκληρο έγγραφο")}
        </p>
        {field && compare(field)}
        <p>
          {!before
            ? t("This removes the new draft.", "Θα διαγραφεί το νέο προσχέδιο.")
            : t(
                "The live value will replace the draft selection.",
                "Η δημοσιευμένη τιμή θα αντικαταστήσει την επιλογή στο προσχέδιο.",
              )}{" "}
          {t("The live site stays unchanged.", "Ο δημοσιευμένος ιστότοπος δεν αλλάζει.")}
        </p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button disabled={busy} onClick={() => dialog.current?.close()}>
            {t("Cancel", "Ακύρωση")}
          </button>
          <button disabled={busy} onClick={revert}>
            {t("Confirm revert", "Επιβεβαίωση αναίρεσης")}
          </button>
        </footer>
      </dialog>
    </details>
  )
}
