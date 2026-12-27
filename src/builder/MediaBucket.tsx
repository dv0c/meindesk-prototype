"use client"
import { replacementFor } from "./replaceImage"
import { ImageStudioButton } from "@/article-editor/ImageStudioButton"
import { BuilderSelect } from "./BuilderSelect"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  Images,
  UploadCloud,
  Search,
  X,
  Check,
  Copy,
  FileAudio2,
  Film,
  HardDrive,
  CheckCircle2,
  LoaderCircle,
  Trash2,
  ArrowUpDown,
} from "lucide-react"
import { type MediaItem, type MediaLibrary, mediaTypes, fileLimit, fileSize } from "./media"
import { request } from "./useWorkspace"
import { node, type Block } from "./model"
import "./media-bucket.css"

export async function saveImageCopy(url: string, file: File, alt = "", caption = "") {
  const data = new FormData()
  data.append("file", file)
  data.append("alt", alt)
  data.append("caption", caption)
  const asset = await request(url, data)
  window.dispatchEvent(new Event("bucket-changed"))
  return asset as { id: string; src: string }
}

export function mediaBlock(asset: MediaItem): Block {
  const type = asset.mime.startsWith("image/")
    ? "Image"
    : asset.mime.startsWith("video/")
      ? "Video"
      : "Audio"
  return node(type, { src: asset.src, alt: asset.alt, caption: asset.caption })
}

type Props = {
  url: string
  choose?: (items: MediaItem[]) => void
  kind?: "image" | "video" | "audio"
  multiple?: boolean
  onGallery?: (gallery: Block) => void
  children?: ReactNode
}
export function BucketButton(props: Props) {
  const [open, toggle] = useState(false)
  if (props.url === "/api/team/try/studio") return null
  return (
    <>
      <button
        className="bucket-launch"
        aria-label="Media Bucket"
        title="Media Bucket"
        type="button"
        onClick={() => toggle(true)}
      >
        <Images />
        {props.children ?? "Media Bucket"}
      </button>
      {open && createPortal(<MediaBucket {...props} close={() => toggle(false)} />, document.body)}
    </>
  )
}
export function MediaBucket({
  url,
  choose,
  kind,
  multiple,
  onGallery,
  close,
}: Props & { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [library, set] = useState<MediaLibrary>()
  const [tab, view] = useState("Media library")
  const [filter, show] = useState(kind || "")
  const [query, search] = useState("")
  const [reverse, sort] = useState(false)
  const [selected, pick] = useState<string[]>([])
  const [editing, edit] = useState<MediaItem>()
  const [confirm, remove] = useState(false)
  const [busy, wait] = useState("Loading library…")
  const [error, warn] = useState("")
  const [notice, announce] = useState("")
  const [drag, over] = useState(false)
  const [gallery, group] = useState(false)
  const assets = library?.items || []
  const active = selected.at(-1)
  const chosen = selected
    .map((id) => assets.find((a) => a.id === id))
    .filter((a): a is MediaItem => !!a)
  const images = chosen.length > 1 && chosen.every((a) => a.mime.startsWith("image/"))
  const items = assets.filter(
    (a) =>
      a.mime.startsWith(filter) &&
      [a.name, a.alt, a.caption].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  )
  if (reverse) items.reverse()
  const dirty =
    editing &&
    chosen.at(-1) &&
    ["name", "alt", "caption"].some(
      (k) => editing[k as keyof MediaItem] !== chosen.at(-1)?.[k as keyof MediaItem],
    )
  const accept = mediaTypes.filter((t) => t.startsWith(kind || ""))
  function target(ids: string[], all = assets) {
    pick(ids)
    edit(all.find((a) => a.id === ids.at(-1)))
    remove(false)
    announce("")
    warn("")
  }
  function select(id: string) {
    if (dirty) {
      warn("Save or discard the attachment details first.")
      return
    }
    target(
      multiple
        ? selected.includes(id)
          ? selected.filter((i) => i !== id)
          : [...selected, id]
        : [id],
    )
  }
  const replaceOriginal =
    library?.owner && editing
      ? async (file: File, version: string) => {
          const replace = replacementFor(url, editing.src)
          if (!replace) throw Error("Choose a local image.")
          await replace(file, version)
          try {
            const fresh = await refresh()
            target(selected, fresh.items)
            announce("Original replaced everywhere.")
          } catch {
            warn("Original replaced. Reopen the library to refresh.")
          }
        }
      : undefined
  async function refresh() {
    const data: MediaLibrary = await request(url + "?get=bucket")
    set(data)
    return data
  }
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    refresh()
      .catch((e) => warn(e.message))
      .finally(() => wait(""))
    return () => el.close()
  }, [url])
  function dismiss() {
    if (dirty) {
      warn("Save or discard the attachment details first.")
      return
    }
    if (!busy) close()
  }
  async function upload(batch: File[]) {
    if (!batch.length || busy || dirty) return
    warn("")
    announce("")
    const ids: string[] = []
    let failure = ""
    try {
      for (const file of batch) {
        wait("Uploading " + (ids.length + 1) + " of " + batch.length)
        if (!accept.includes(file.type) || file.size > fileLimit || !file.size)
          throw Error(file.name + " · Select an accepted file up to 4 MB.")
        const data = new FormData()
        data.append("file", file)
        ids.push((await request(url, data)).id)
      }
    } catch (e) {
      failure = (e as Error).message
    }
    try {
      if (ids.length) window.dispatchEvent(new Event("bucket-changed"))
      const fresh = await refresh()
      if (ids.length) {
        target(multiple ? ids : ids.slice(-1), fresh.items)
        search("")
        show(kind || "")
        view("Media library")
        announce("Uploaded " + ids.length + " file(s).")
      }
      warn(failure)
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait("")
      if (input.current) input.current.value = ""
    }
  }
  async function update(deleting = false) {
    if (!editing || busy) return
    wait(deleting ? "Deleting…" : "Saving…")
    warn("")
    try {
      const { id, name, alt, caption } = editing
      await request(url, { op: deleting ? "mediaDelete" : "mediaUpdate", id, name, alt, caption })
      window.dispatchEvent(new Event("bucket-changed"))
      const fresh = await refresh()
      target(deleting ? selected.filter((s) => s !== id) : selected, fresh.items)
      announce(deleting ? "File removed." : "Details saved.")
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait("")
    }
  }
  function insert() {
    if (!chosen.length || !choose || busy) return
    if (images && gallery) {
      const group = node(
        "Gallery",
        {},
        { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" },
        chosen.map(mediaBlock),
      )
      onGallery?.(group)
    } else choose(chosen)
    close()
  }
  return (
    <dialog
      className="media-bucket"
      aria-label="Media Bucket"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
    >
      <div
        className="mb-layout"
        onDragOver={(e) => {
          e.preventDefault()
          over(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) over(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          over(false)
          void upload(Array.from(e.dataTransfer.files))
        }}
      >
        <header>
          <h2>
            <Images />
            Media Bucket
          </h2>
          {library && (
            <div className="mb-quota">
              <HardDrive />
              <div>
                <span>
                  {library.plan} · {fileSize(library.used)} of {fileSize(library.limit)}
                </span>
                <progress aria-label="Storage used" max={library.limit} value={library.used} />
              </div>
            </div>
          )}
          <button type="button" aria-label="Close Media Bucket" onClick={dismiss}>
            <X />
          </button>
        </header>
        <nav>
          {["Upload files", "Media library"].map((name) => (
            <button
              type="button"
              key={name}
              disabled={!!dirty || !!busy}
              aria-pressed={name === tab}
              onClick={() => view(name)}
            >
              {name === "Upload files" ? <UploadCloud /> : <Images />}
              {name}
            </button>
          ))}
        </nav>
        <input
          hidden
          ref={input}
          type="file"
          multiple
          accept={accept.join(",")}
          onChange={(e) => void upload(Array.from(e.target.files || []))}
        />
        {tab === "Upload files" ? (
          <div className="mb-upload">
            <UploadCloud />
            <h3>Drop files to upload</h3>
            <span>or</span>
            <button
              type="button"
              className="mb-outline"
              onClick={() => input.current?.click()}
              disabled={!!busy}
            >
              Select files
            </button>
            <small>Up to 4 MB per file · {kind || "Images, audio and video"}</small>
          </div>
        ) : (
          <div className={"mb-body" + (editing ? " mb-active" : "")}>
            <section>
              <div className="mb-filters">
                {!kind && (
                  <BuilderSelect
                    aria-label="Media type"
                    value={filter}
                    onChange={(e) => show(e.target.value)}
                  >
                    <option value="">All media</option>
                    <option value="image">Images</option>
                    <option value="video">Video</option>
                    <option value="audio">Audio</option>
                  </BuilderSelect>
                )}
                <button
                  type="button"
                  aria-label="Sort by upload date"
                  onClick={() => sort(!reverse)}
                >
                  <ArrowUpDown />
                  {reverse ? "Oldest" : "Newest"}
                </button>
                <label>
                  <Search />
                  <input
                    type="search"
                    aria-label="Search media"
                    placeholder="Search media"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
              </div>
              <div className="mb-tiles">
                {items.map((a) => (
                  <button
                    type="button"
                    aria-label={a.name}
                    title={a.name}
                    key={a.id}
                    aria-pressed={selected.includes(a.id)}
                    data-current={active === a.id}
                    onClick={() => select(a.id)}
                  >
                    <span className="mb-preview">
                      {a.mime.startsWith("image/") ? (
                        <img loading="lazy" src={a.src} alt={a.alt} />
                      ) : (
                        <span>{a.mime.startsWith("audio/") ? <FileAudio2 /> : <Film />}</span>
                      )}
                    </span>
                    <span className="mb-name">{a.name}</span>
                    <small>{fileSize(a.size)}</small>
                    {selected.includes(a.id) && (
                      <b>
                        <Check />
                      </b>
                    )}
                  </button>
                ))}
              </div>
              {!busy && !items.length && (
                <div className="mb-empty">
                  <Images />
                  <h3>{assets.length ? "No matching media" : "Your library is empty"}</h3>
                  <p>
                    {assets.length
                      ? "Try a different search or file type."
                      : "Upload once and reuse files across pages and articles."}
                  </p>
                  <button type="button" className="mb-outline" onClick={() => view("Upload files")}>
                    Upload files
                  </button>
                </div>
              )}
            </section>
            {editing && (
              <aside key={editing.id}>
                <h3>File details</h3>
                {editing.mime.startsWith("image/") ? (
                  <>
                    <img alt={editing.alt} src={editing.src} />
                    {replaceOriginal && (
                      <ReplaceFromComputer
                        item={editing}
                        disabled={!!busy || !!dirty}
                        replace={replaceOriginal}
                      />
                    )}
                    <ImageStudioButton
                      src={editing.src}
                      replace={replaceOriginal}
                      disabled={!!busy || !!dirty}
                      save={async (file) => {
                        const { id } = await saveImageCopy(url, file, editing.alt, editing.caption)
                        try {
                          const fresh = await refresh()
                          search("")
                          target([...selected.slice(0, -1), id], fresh.items)
                          announce("Edited copy saved.")
                        } catch {
                          warn("Copy saved. Reopen the library to refresh the list.")
                        }
                      }}
                    />
                  </>
                ) : editing.mime.startsWith("audio/") ? (
                  <audio controls src={editing.src} />
                ) : (
                  <video controls src={editing.src} />
                )}
                <small>
                  {fileSize(editing.size)} · {editing.mime} ·{" "}
                  {new Date(editing.date).toLocaleDateString()}
                </small>
                <label>
                  Name
                  <input
                    value={editing.name}
                    maxLength={240}
                    onChange={(e) => edit({ ...editing, name: e.target.value })}
                  />
                </label>
                {editing.mime.startsWith("image/") && (
                  <label>
                    Alternative text
                    <textarea
                      value={editing.alt}
                      maxLength={512}
                      onChange={(e) => edit({ ...editing, alt: e.target.value })}
                    />
                  </label>
                )}
                <label>
                  Caption
                  <textarea
                    value={editing.caption}
                    maxLength={1500}
                    onChange={(e) => edit({ ...editing, caption: e.target.value })}
                  />
                </label>
                {dirty && (
                  <div>
                    <button type="button" onClick={() => target(selected)}>
                      Discard
                    </button>
                    <button
                      type="button"
                      className="mb-primary"
                      disabled={!!busy || !editing.name.trim()}
                      onClick={() => update()}
                    >
                      Save details
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        new URL(editing.src, location.origin).href,
                      )
                      announce("URL copied.")
                    } catch {
                      warn("Could not copy the URL.")
                    }
                  }}
                >
                  <Copy />
                  Copy URL
                </button>
                {library?.owner &&
                  (confirm ? (
                    <div>
                      <p>Delete permanently? Older versions may still reference this file.</p>
                      <button type="button" onClick={() => remove(false)}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="mb-delete"
                        disabled={!!busy}
                        onClick={() => update(true)}
                      >
                        Confirm delete
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!!dirty}
                      className="mb-delete"
                      onClick={() => remove(true)}
                    >
                      <Trash2 />
                      Delete permanently
                    </button>
                  ))}
              </aside>
            )}
          </div>
        )}
        <footer>
          {busy ? (
            <span role="status">
              <LoaderCircle />
              {busy}
            </span>
          ) : error ? (
            <span role="alert">{error}</span>
          ) : notice ? (
            <span role="status">
              <CheckCircle2 />
              {notice}
            </span>
          ) : (
            <span>
              {selected.length ? selected.length + " selected" : assets.length + " files"}
            </span>
          )}
          {!!chosen.length && !dirty && (
            <button type="button" onClick={() => target([])}>
              Clear
            </button>
          )}
          {images && onGallery && (
            <label>
              <input type="checkbox" checked={gallery} onChange={(e) => group(e.target.checked)} />
              Group as gallery
            </label>
          )}
          {choose ? (
            <button
              type="button"
              className="mb-primary"
              disabled={!!busy || !chosen.length || !!dirty || tab !== "Media library"}
              onClick={insert}
            >
              {images && gallery ? "Insert gallery" : "Insert media"}
            </button>
          ) : (
            <button type="button" className="mb-primary" onClick={dismiss}>
              Done
            </button>
          )}
        </footer>
        {drag && <div className="mb-drop">Drop files to upload</div>}
      </div>
    </dialog>
  )
}

const imageTypes = mediaTypes.filter((t) => t.startsWith("image/"))
function ReplaceFromComputer({
  item,
  replace,
  disabled,
}: {
  item: MediaItem
  replace: (file: File, version: string) => Promise<void>
  disabled: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [file, choose] = useState<File>()
  const [preview, setPreview] = useState("")
  const [version, setVersion] = useState("")
  const [error, warn] = useState("")
  const [saving, save] = useState(false)
  useEffect(() => {
    if (!file) return
    const el = dialog.current!
    el.showModal()
    const abort = new AbortController()
    const src = URL.createObjectURL(file)
    setPreview(src)
    setVersion("")
    warn("")
    ;(async () => {
      try {
        if (!imageTypes.includes(file.type) || !file.size || file.size > fileLimit)
          throw Error("Choose a JPEG, PNG, WebP, GIF or AVIF up to 4 MB.")
        const img = new Image()
        img.src = src
        await img.decode().catch(() => {
          throw Error("This file could not be opened as an image.")
        })
        const response = await fetch(item.src, { signal: abort.signal, cache: "no-cache" })
        const tag = response.headers.get("etag")
        if (!response.ok || !tag) throw Error("Could not verify the original. Please try again.")
        if (!abort.signal.aborted) setVersion(tag)
      } catch (e) {
        if (!abort.signal.aborted) warn((e as Error).message)
      }
    })()
    return () => {
      abort.abort()
      el.close()
      URL.revokeObjectURL(src)
    }
  }, [file, item.src])
  async function confirm() {
    if (!file || !version || saving) return
    save(true)
    try {
      await replace(file, version)
      choose(undefined)
    } catch (e) {
      warn((e as Error).message)
    } finally {
      save(false)
    }
  }
  return (
    <>
      <input
        ref={input}
        hidden
        type="file"
        accept={imageTypes.join(",")}
        onChange={(e) => {
          setPreview("")
          setVersion("")
          warn("")
          choose(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      <button
        type="button"
        className="mb-outline mb-replace"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        <UploadCloud />
        Replace from computer
      </button>
      {file &&
        createPortal(
          <dialog
            className="mb-replacement"
            aria-label="Replace image"
            ref={dialog}
            onCancel={(e) => {
              e.preventDefault()
              if (!saving) choose(undefined)
            }}
            onKeyDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Replace image everywhere?</h2>
            <p>
              This changes every use of the original, including published pages. The URL and
              attachment details stay the same. This cannot be undone.
            </p>
            <div className="mb-comparison">
              <div>
                <strong>Current image</strong>
                <img alt={item.alt} src={item.src} />
                {item.name} · {fileSize(item.size)}
              </div>
              <div>
                <strong>New image</strong>
                {preview && <img src={preview} alt="Replacement preview" />}
                {file.name} · {fileSize(file.size)}
              </div>
            </div>
            {error && <p role="alert">{error}</p>}
            <footer>
              <button type="button" disabled={saving} onClick={() => choose(undefined)}>
                Cancel
              </button>
              <button type="button" disabled={saving || !version || !!error} onClick={confirm}>
                {saving ? "Replacing…" : "Replace everywhere"}
              </button>
            </footer>
          </dialog>,
          document.body,
        )}
    </>
  )
}
