import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ImageIcon, Search, X } from "lucide-react"
import { mediaURL } from "./media"
import { safeURL, walk, type Library } from "./model"
import { request } from "./useWorkspace"
import "./site-media.css"

type Picture = { src: string; name: string; alt?: string }
type Upload = { id: string; name: string; alt?: string }

export function SiteMedia({
  siteId,
  docs,
  close,
  choose,
}: {
  siteId: string
  docs: Library
  close: () => void
  choose: (picture: Picture) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, search] = useState("")
  const [legacy, setLegacy] = useState(false)
  const [items, setItems] = useState<Picture[]>([])
  const [cursor, page] = useState("")
  const [next, setNext] = useState("")
  const [loading, wait] = useState(true)
  const [error, warn] = useState("")
  const [attempt, retry] = useState(0)

  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])

  useEffect(() => {
    let active = true
    wait(true)
    warn("")
    const base = "/api/team/" + siteId
    async function load() {
      if (!legacy) {
        const uploads: Upload[] = await request(base + "/studio?get=assets")
        if (active) setItems(uploads.map((a) => ({ ...a, src: mediaURL(siteId, a.id) })))
        return
      }
      const result = await request(
        base + "/media-gallery" + (cursor ? "?next_cursor=" + encodeURIComponent(cursor) : ""),
      )
      if (!active) return
      const images = result.media
        .filter((a: { type: string }) => a.type?.startsWith("image/"))
        .map((a: Upload & { url: string }) => ({ ...a, src: a.url }))
      setItems((previous) => (cursor ? [...previous, ...images] : images))
      setNext(result.nextPageCursor || "")
    }
    load()
      .catch(() => {
        if (active)
          warn(
            legacy
              ? "Cloudinary is unavailable. Your site images are still available under Site."
              : "Couldn't load uploads. Please try again.",
          )
      })
      .finally(() => {
        if (active) wait(false)
      })
    return () => {
      active = false
    }
  }, [siteId, legacy, cursor, attempt])

  const pictures = useMemo(() => {
    const unique = new Map<string, Picture>()
    function add(item: Picture) {
      if (safeURL(item.src) && /^(https?:\/\/|\/|\.\/assets\/)/i.test(item.src) && !unique.has(item.src))
        unique.set(item.src, item)
    }
    items.forEach(add)
    if (!legacy)
      for (const doc of Object.values(docs)) {
        if (doc.data.cover) add({ src: doc.data.cover, name: doc.title })
        for (const block of walk(doc.nodes)) {
          if (block.type === "Image" && block.p.src)
            add({ src: block.p.src, name: block.p.alt || doc.title, alt: block.p.alt })
        }
      }
    return [...unique.values()]
  }, [items, docs, legacy])
  const matches = pictures.filter((item) =>
    [item.name, item.alt, item.src].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  )

  return createPortal(
    <dialog
      ref={dialog}
      className="site-picker"
      aria-label="Site media"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="site-picker-body">
        <header>
          <ImageIcon size={18} />
          <strong>Site media</strong>
          <button type="button" aria-label="Close site media" onClick={close}>
            <X size={17} />
          </button>
        </header>
        <div className="site-picker-tools">
          <label>
            <Search size={15} />
            <input
              autoFocus
              type="search"
              aria-label="Search site images"
              placeholder="Search images…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {["Site", "Cloudinary"].map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={legacy === !!i}
              onClick={() => {
                if (legacy === !!i) return
                setItems([])
                page("")
                setNext("")
                search("")
                wait(true)
                warn("")
                setLegacy(!!i)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="site-picker-results">
          {error && (
            <p role="alert">
              {error}{" "}
              <button type="button" onClick={() => retry((n) => n + 1)}>
                Retry
              </button>
            </p>
          )}
          <div className="site-picker-grid">
            {matches.map((item) => (
              <button type="button" key={item.src} title={item.name} onClick={() => choose(item)}>
                <img src={item.src} loading="lazy" alt="" referrerPolicy="no-referrer" />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          {loading ? (
            <p role="status">Loading images…</p>
          ) : (
            !error &&
            !matches.length && (
              <p>
                {query
                  ? "No matching images."
                  : legacy
                    ? "No Cloudinary images."
                    : "No images yet. Upload an image in Media Bucket."}
              </p>
            )
          )}
          {next && !loading && !error && (
            <button type="button" onClick={() => page(next)}>
              Load more
            </button>
          )}
        </div>
        <footer>{matches.length} images · Select an image to insert it</footer>
      </div>
    </dialog>,
    document.body,
  )
}
