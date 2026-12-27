import { useEffect, useState, useRef } from "react"
import type { CommunityComment } from "./motionLibrary"

export function MotionComments({
  id,
  title,
  close,
  changed,
}: {
  id: string
  title: string
  close: () => void
  changed: () => void
}) {
  const panel = useRef<HTMLElement>(null)
  useEffect(() => panel.current?.scrollIntoView({ block: "start" }), [id])
  const [page, go] = useState(0),
    [more, setMore] = useState(false)
  const [comments, set] = useState<CommunityComment[]>([])
  const [body, edit] = useState(""),
    [status, report] = useState("")
  const [busy, lock] = useState(false),
    [version, reload] = useState(0)
  const url = "/api/studio/motion-community"
  useEffect(() => {
    const abort = new AbortController()
    report("Loading…")
    fetch(url + "?" + new URLSearchParams({ thread: id, page: String(page) }), {
      signal: abort.signal,
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw Error()
        const data = await r.json()
        if (abort.signal.aborted) return
        if (!data.comments.length && page) {
          go(page - 1)
          return
        }
        set(data.comments)
        setMore(data.more)
        report("")
      })
      .catch(() => {
        if (!abort.signal.aborted) report("Comments unavailable.")
      })
    return () => abort.abort()
  }, [id, version, page])
  async function send(comment?: string) {
    if (busy) return
    lock(true)
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          comment ? { action: "deleteComment", id, comment } : { action: "comment", id, body },
        ),
      })
      if (!r.ok) throw Error()
      if (!comment) {
        edit("")
        go(0)
      }
      reload((n) => n + 1)
      changed()
    } catch {
      report("Could not save your change. Try again.")
    } finally {
      lock(false)
    }
  }
  return (
    <aside ref={panel} className="motion-comments">
      <div className="seq-row">
        <strong>Comments · {title}</strong>
        <button onClick={close}>Close</button>
      </div>
      <textarea
        aria-label="Public comment"
        maxLength={800}
        rows={3}
        disabled={busy}
        value={body}
        placeholder="Write a public comment…"
        onKeyDown={(e) => e.stopPropagation()}
        onChange={(e) => edit(e.target.value)}
      />
      <button className="seq-accent" disabled={busy || !body.trim()} onClick={() => send()}>
        Post comment
      </button>
      {status ? <p role="status">{status}</p> : !comments.length && <p>No comments yet.</p>}
      {comments.map((c) => (
        <section key={c.id}>
          <strong>{c.author}</strong> <small>{new Date(c.created).toLocaleDateString()}</small>
          <p>{c.body}</p>
          {c.canDelete && (
            <button disabled={busy} onClick={() => send(c.id)}>
              Delete comment
            </button>
          )}
        </section>
      ))}
      {page > 0 && <button onClick={() => go(page - 1)}>Newer</button>}
      {more && <button onClick={() => go(page + 1)}>Older</button>}
    </aside>
  )
}
