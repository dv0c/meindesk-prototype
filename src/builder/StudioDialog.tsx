import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  X,
  Users,
  Globe,
  History,
  Blocks,
  Settings2,
  Search,
  CheckCircle2,
  AlertCircle,
  Monitor,
} from "lucide-react"
import { pathOf, validateRelease, type Library, type Workspace } from "./model"

export function StudioDialog({
  title,
  name,
  icon,
  dark,
  busy,
  close,
  children,
}: {
  title: string
  name: string
  icon?: typeof Blocks
  dark: boolean
  busy: boolean
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  const Icon =
    icon ??
    (name === "Team" ? Users : name === "Publish" ? Globe : name === "History" ? History : Blocks)
  return (
    <dialog
      ref={ref}
      aria-label={name}
      className={"ms-dialog sd" + (dark ? " sd-dark" : "")}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) close()
      }}
    >
      <section className="sd-shell">
        <header className="sd-top">
          <i>
            <Icon />
          </i>
          <div>
            <h2>{name}</h2>
            <p>{title}</p>
          </div>
          <button aria-label="Close dialog" disabled={busy} onClick={close}>
            <X />
          </button>
        </header>
        <div className="sd-body">{children}</div>
      </section>
    </dialog>
  )
}

type PublishProps = {
  w: Workspace
  docs: Library
  live: Library
  result: Library
  ids: string[]
  pick: (ids: string[]) => void
  required: (id: string) => boolean
  releaseIds: string[]
  publishTarget: string
  website?: string
  busy: boolean
  issue: string
  preview: (map: Library, id: string) => void
  update: (id: string, key: string, value: string) => void
  publish: () => void
  unpublish: () => void
}
export function PublishPanel({
  w,
  docs,
  live,
  result,
  ids,
  pick,
  required,
  releaseIds,
  publishTarget,
  website,
  busy,
  issue,
  preview,
  update,
  publish,
  unpublish,
}: PublishProps) {
  const [query, search] = useState("")
  const [removing, confirmRemoval] = useState(false)
  const current = docs[publishTarget]
  const changed = releaseIds.filter((id) => w.live[id] !== w.draft[id] || docs[id] !== w.docs[id])
  const includes = (id: string) => ids.includes(id) || required(id)
  const total = releaseIds.filter(includes).length
  const deletions = ids.filter((id) => !docs[id]).length
  const matches = releaseIds.filter((id) => {
    const d = docs[id] || live[id]
    return [d.title, d.kind, d.slug].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  })
  let error = ""
  if (ids.length)
    try {
      validateRelease(result)
    } catch (e) {
      error = (e as Error).message
    }
  function setting(id: string, key: string, value: string) {
    update(id, key, value)
    if (!ids.includes(id)) pick([...ids, id])
  }
  if (removing)
    return (
      <div className="sd-review">
        <h3>Unpublish “{current.title}”?</h3>
        <p>
          This article will disappear from your website and blog. Your draft and version history
          will be kept. Other pending changes will stay private.
        </p>
        {issue && <p role="alert">{issue}</p>}
        <footer>
          <button disabled={busy} onClick={() => confirmRemoval(false)}>
            Cancel
          </button>
          <button className="sd-remove" disabled={busy} onClick={unpublish}>
            Confirm unpublish
          </button>
        </footer>
      </div>
    )
  return (
    <div className="sd-review">
      <div className="sd-domain">
        <Globe />
        <div>
          <small>Publishing to</small>
          <strong>{website || result.site?.title || docs.site.title}</strong>
        </div>
        <span>{total} selected</span>
      </div>
      {current && pathOf(current, docs) && (
        <details className="sd-meta">
          <summary>
            <Settings2 /> Search &amp; sharing <span>{current.title}</span>
          </summary>
          <label>
            SEO title
            <input
              value={current.data.seo || ""}
              placeholder={current.title}
              onChange={(e) => setting(current.id, "seo", e.target.value)}
            />
          </label>
          <label>
            Description
            <textarea
              value={current.data.description || ""}
              placeholder={current.data.excerpt}
              onChange={(e) => setting(current.id, "description", e.target.value)}
            />
          </label>
          <label className="sd-check">
            <input
              type="checkbox"
              checked={current.data.noindex !== "yes"}
              onChange={(e) => setting(current.id, "noindex", e.target.checked ? "" : "yes")}
            />
            Allow search engines to index this page
          </label>
          <small>Changes are saved to the draft, even if you close this window.</small>
        </details>
      )}
      {result.site?.data.api === "legacy" && (
        <div className="sd-notice">
          The public API still reads the original CMS.
          <button disabled={busy} onClick={() => setting("site", "api", "")}>
            Use builder releases for the API
          </button>
        </div>
      )}
      <div className="sd-scopes">
        {publishTarget && (
          <button
            disabled={busy}
            aria-pressed={ids.length === 1 && ids[0] === publishTarget}
            onClick={() => pick([publishTarget])}
          >
            Current only
          </button>
        )}
        <button
          disabled={busy || !changed.length}
          aria-pressed={
            !!ids.length &&
            ids.length === changed.length &&
            ids.every((id) => changed.includes(id)) &&
            ids.length !== 1
          }
          onClick={() => pick(changed)}
        >
          Changes ({changed.length})
        </button>
        <button
          disabled={busy}
          aria-pressed={ids.length === releaseIds.length && changed.length !== ids.length}
          onClick={() => pick(releaseIds)}
        >
          Entire site
        </button>
      </div>
      <label className="sd-search">
        <Search />
        <input
          placeholder="Find pages, articles and assets"
          type="search"
          aria-label="Search release"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="ms-publish-list">
        {matches.map((id) => {
          const d = docs[id] || live[id]
          return (
            <label key={id} className="sd-doc">
              <input
                type="checkbox"
                checked={includes(id)}
                disabled={busy || required(id)}
                onChange={(e) =>
                  pick(e.target.checked ? [...ids, id] : ids.filter((k) => k !== id))
                }
              />
              <span>
                {docs[id] ? d.title : "Remove " + d.title}
                <small>
                  {pathOf(d, docs[id] ? docs : live) || d.kind}
                  {d.data.originalStatus === "DRAFT" && !live[id] ? " · Unpublished CMS draft" : ""}
                </small>
              </span>
              <small data-remove={!docs[id]}>
                {required(id)
                  ? "Required"
                  : !docs[id]
                    ? "Remove"
                    : !live[id]
                      ? "New"
                      : changed.includes(id)
                        ? "Changed"
                        : "Published"}
              </small>
            </label>
          )
        })}
        {!matches.length && <p>No matching documents.</p>}
      </div>
      <div className="sd-note" role="status">
        {issue || error || deletions ? <AlertCircle /> : <CheckCircle2 />}
        <span>
          {issue ||
            error ||
            (deletions
              ? deletions + " item(s) will be removed from the live site."
              : "Required pages, templates and linked content are included automatically.")}
        </span>
      </div>
      <footer>
        {current?.kind === "article" && live[current.id] && (
          <button className="sd-remove" disabled={busy} onClick={() => confirmRemoval(true)}>
            Unpublish
          </button>
        )}
        <button
          disabled={busy || !ids.length || !!error}
          onClick={() =>
            preview(
              result,
              [publishTarget, ...ids].find(
                (id) => includes(id) && result[id] && pathOf(result[id], result),
              ) || "home",
            )
          }
        >
          <Monitor /> Preview selection
        </button>
        <button className="ms-blue" disabled={busy || !ids.length || !!error} onClick={publish}>
          {busy ? "Publishing…" : "Publish selection"}
        </button>
      </footer>
    </div>
  )
}

type Version = { id: string; kind: string; label: string; createdAt: string }
export function VersionPanel({
  items,
  owner,
  busy,
  issue,
  checkpoint,
  restore,
}: {
  items: Version[]
  owner: boolean
  busy: boolean
  issue: string
  checkpoint: (name: string) => Promise<void>
  restore: (op: "restore" | "rollback", version: string) => void
}) {
  const [name, rename] = useState("")
  const [onlyReleases, filter] = useState(false)
  const [confirm, review] = useState<{ item: Version; op: "restore" | "rollback" }>()
  const versions = items.filter((v) => !onlyReleases || v.kind === "release")
  const rollback = confirm?.op === "rollback"
  return (
    <div className="sd-history sd-review">
      {issue && <p role="alert">{issue}</p>}
      {confirm ? (
        <>
          <h3>{rollback ? "Roll back the live website?" : "Restore the project draft?"}</h3>
          <p>
            {confirm.item.label} · {new Date(confirm.item.createdAt).toLocaleString()}
          </p>
          <p>
            {rollback
              ? "The entire published site will return to this version. Drafts will stay as they are."
              : "This will replace the entire project draft. The current website will stay live."}
          </p>
          <footer>
            <button disabled={busy} onClick={() => review(undefined)}>
              Cancel
            </button>
            <button
              className="ms-blue"
              disabled={busy}
              onClick={() => restore(confirm.op, confirm.item.id)}
            >
              {rollback ? "Roll back live" : "Restore draft"}
            </button>
          </footer>
        </>
      ) : (
        <>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!busy && name.trim()) {
                await checkpoint(name.trim())
                rename("")
              }
            }}
          >
            <input
              required
              maxLength={120}
              className="sd-search"
              aria-label="Checkpoint name"
              placeholder="Checkpoint name"
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <button disabled={busy || !name.trim()} className="ms-blue">
              Save checkpoint
            </button>
          </form>
          <div className="sd-scopes">
            {["All versions", "Releases"].map((item, i) => (
              <button key={item} aria-pressed={!!i === onlyReleases} onClick={() => filter(!!i)}>
                {item}
              </button>
            ))}
          </div>
          {!versions.length && <p>No releases yet.</p>}
          {versions.map((item) => (
            <div className="sd-doc" key={item.id}>
              {item.kind === "release" ? <Globe /> : <History />}
              <span>
                {item.label}
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </span>
              {owner && (
                <div>
                  <button disabled={busy} onClick={() => review({ item, op: "restore" })}>
                    Restore draft
                  </button>
                  {item.kind === "release" && (
                    <button disabled={busy} onClick={() => review({ item, op: "rollback" })}>
                      Roll back live
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  )
}
