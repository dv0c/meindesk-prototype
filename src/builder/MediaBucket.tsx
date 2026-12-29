"use client"
import "./preferences.css"
import {usePreferences} from "./Preferences"
import { MediaContextMenu, MediaLibraryArea } from "./MediaContextMenu"
import { replacementFor } from "./replaceImage"
import { ImageStudioButton } from "@/article-editor/ImageStudioButton"
import { BuilderSelect } from "./BuilderSelect"
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal, flushSync } from "react-dom"
import {
  LayoutGrid,
  List,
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
  Folder,
  FolderPlus,
  ChevronRight,
  Ellipsis,
  FolderOpen,
  CheckSquare,
} from "lucide-react"
import { type MediaItem, type MediaLibrary, mediaTypes, fileLimit, fileSize } from "./media"
import { request } from "./useWorkspace"
import { node, type Block } from "./model"
import "./media-bucket.css"

export async function saveImageCopy(
  url: string,
  file: File,
  alt = "",
  caption = "",
  folder?: string | null,
) {
  const data = new FormData()
  data.append("file", file)
  if (folder) data.append("folder", folder)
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
  const {dark}=usePreferences()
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
  const [clipboard, setClipboard] = useState<{
    mode: "cut" | "copy"
    source: string | string[]
  } | null>(null)
  const cutSource = clipboard?.mode === "cut" ? clipboard.source : null
  const [folder, openFolder] = useState<string | null | undefined>(undefined)
  const [folderAction, setFolderAction] = useState<"create" | "rename" | "delete" | null>(null)
  const folderDrag = useRef<string | null>(null)
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set())
  function expandPath(path: string) {
    setCollapsed(
      (prev) => new Set([...prev].filter((name) => name !== path && !path.startsWith(name + "/"))),
    )
  }
  function showFolder(path: string | null | undefined, action: typeof folderAction = null) {
    target([])
    setBulk(false)
    openFolder(path)
    search("")
    startFolderAction(action, path)
    if (path) expandPath(path)
  }
  function startFolderAction(action: typeof folderAction, path = folder) {
    setFolderAction(action)
    rename(action === "rename" ? (path?.split("/").at(-1) ?? "") : "")
    warn("")
  }
  function canDrop(name: string | null | undefined) {
    const source = folderDrag.current
    if (source) return name !== null && name !== source && !name?.startsWith(source + "/")
    return name !== undefined && dragging.current.length > 0
  }
  const [folderName, rename] = useState("")
  const [listView, setListView] = useState(false)
  const [bulk, setBulk] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const dragging = useRef<string[]>([])
  const [hover, highlight] = useState<string | null | undefined>()
  const folders = [...(library?.folders ?? [])].sort((a, b) => {
    const left = a.split("/"),
      right = b.split("/")
    for (let i = 0; i < Math.min(left.length, right.length); i++) {
      const order = left[i].localeCompare(right[i])
      if (order) return order
    }
    return left.length - right.length
  })
  const parents = new Set(
    folders.filter((f) => f.includes("/")).map((f) => f.slice(0, f.lastIndexOf("/"))),
  )
  const visibleFolders = folders.filter(
    (path) => ![...collapsed].some((parent) => path.startsWith(parent + "/")),
  )
  const assets = library?.items || []
  const active = selected.at(-1)
  const byId = new Map(assets.map((a) => [a.id, a]))
  const selectedIds = new Set(selected)
  const chosen = selected.map((id) => byId.get(id)).filter((a): a is MediaItem => !!a)
  const images = chosen.length > 1 && chosen.every((a) => a.mime.startsWith("image/"))
  const items = assets.filter(
    (a) =>
      (folder === undefined || (a.folder ?? null) === folder) &&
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
    setDeleting(false)
    pick(ids)
    edit(all.find((a) => a.id === ids.at(-1)))
    remove(false)
    announce("")
    warn("")
  }
  const managing = bulk || (!multiple && chosen.length > 1)
  const actions = !dirty && (managing || chosen.length > 1)
  const showDetails = editing && !managing && !deleting
  function select(id: string, additive: boolean, range: boolean) {
    if (busy) return
    if (dirty) {
      warn("Save or discard the attachment details first.")
      return
    }
    if (additive || range) setBulk(true)
    if (range && active) {
      const start = items.findIndex((i) => i.id === active),
        end = items.findIndex((i) => i.id === id)
      if (start >= 0) {
        target([
          ...new Set([
            ...selected,
            ...items.slice(Math.min(start, end), Math.max(start, end) + 1).map((i) => i.id),
          ]),
        ])
        return
      }
    }
    target(
      multiple || bulk || additive || range
        ? selected.includes(id)
          ? selected.filter((i) => i !== id)
          : [...selected, id]
        : [id],
    )
  }
  function stage(mode: "cut" | "copy", source: string | string[]) {
    if (busy || dirty) return
    setClipboard({ mode, source })
    warn("")
    const label =
      typeof source === "string"
        ? source
        : source.length === 1
          ? byId.get(source[0])?.name
          : source.length + " files"
    announce(
      label +
        (mode === "copy" ? " copied." : " ready to move.") +
        " Choose a destination and paste.",
    )
  }
  async function paste() {
    if (!clipboard || dirty || busy) return
    const { mode, source } = clipboard
    const destination = folder ?? null
    if (mode === "cut") {
      if (typeof source === "string") await changeFolder("mediaFolderMove", source, destination)
      else await organize("mediaMove", source, destination)
      return
    }
    wait("Copying…")
    warn("")
    announce("")
    try {
      const result = await request(url, { op: "mediaCopy", source, destination })
      window.dispatchEvent(new Event("bucket-changed"))
      const fresh = await refresh()
      search("")
      show(kind || "")
      startFolderAction(null)
      setBulk(false)
      if (result.root) {
        target([], fresh.items)
        if (destination) expandPath(destination)
        announce("Folder copied: " + result.root)
      } else {
        target(multiple ? result.ids : result.ids.slice(-1), fresh.items)
        announce(result.ids.length === 1 ? "File copied." : result.ids.length + " files copied.")
      }
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait("")
    }
  }
  function clipboardKeys(event: React.KeyboardEvent<HTMLDialogElement>) {
    event.stopPropagation()
    const el = event.target as HTMLElement
    if (
      tab !== "Media library" ||
      busy ||
      dirty ||
      event.altKey ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      !(event.metaKey || event.ctrlKey) ||
      el.closest("input,textarea,select,[contenteditable=true],[role=menu]") ||
      el.closest("dialog") !== ref.current
    )
      return
    if (event.code === "KeyV" && clipboard) {
      event.preventDefault()
      if (!event.repeat) void paste()
    } else if (event.code === "KeyX" || event.code === "KeyC") {
      if (window.getSelection()?.toString()) return
      const source = selected.length ? selected : folder
      if (!source) return
      event.preventDefault()
      if (!event.repeat) stage(event.code === "KeyX" ? "cut" : "copy", source)
    }
  }
  async function changeFolder(
    op: "mediaFolder" | "mediaFolderRename" | "mediaFolderMove" | "mediaFolderDelete",
    source = folder,
    parent: string | null = folder ?? null,
  ) {
    if (dirty || busy) return
    wait("Updating folders…")
    warn("")
    announce("")
    try {
      const result = await request(url, { op, source, parent, name: folderName.trim() })
      if (
        op !== "mediaFolder" &&
        source &&
        typeof clipboard?.source === "string" &&
        (clipboard.source === source || clipboard.source.startsWith(source + "/"))
      )
        setClipboard(null)
      window.dispatchEvent(new Event("bucket-changed"))
      const fresh = await refresh()
      startFolderAction(null)
      if (op !== "mediaFolder" || !selected.length) {
        target([], fresh.items)
        setBulk(false)
        openFolder(result.name)
        setCollapsed(
          (prev) =>
            new Set(
              [...prev].filter(
                (name) =>
                  fresh.folders.includes(name) &&
                  !result.name?.startsWith(name + "/") &&
                  name !== result.name,
              ),
            ),
        )
        search("")
      }
      announce(
        op === "mediaFolderDelete"
          ? "Folder deleted. All files and subfolders kept."
          : op === "mediaFolder"
            ? "Folder created."
            : op === "mediaFolderMove"
              ? "Folder moved."
              : "Folder renamed.",
      )
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait("")
    }
  }
  async function organize(
    op: "mediaMove" | "mediaDelete",
    ids: string[],
    destination?: string | null,
  ) {
    if (dirty || busy) return
    wait(op === "mediaMove" ? "Moving…" : "Deleting…")
    warn("")
    announce("")
    try {
      await request(url, { op, ids, folder: destination })
      if (
        Array.isArray(clipboard?.source) &&
        (op === "mediaDelete" || clipboard.mode === "cut") &&
        clipboard.source.some((id) => ids.includes(id))
      )
        setClipboard(null)
      window.dispatchEvent(new Event("bucket-changed"))
      const fresh = await refresh()
      target([], fresh.items)
      setBulk(false)
      announce(
        op === "mediaDelete"
          ? ids.length + (ids.length === 1 ? " file deleted." : " files deleted.")
          : ids.length + " moved to " + (destination ?? "Unfiled") + ".",
      )
    } catch (e) {
      warn((e as Error).message)
      setDeleting(false)
    } finally {
      wait("")
    }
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
        if (folder) data.append("folder", folder)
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
        announce("Uploaded " + ids.length + (ids.length === 1 ? " file." : " files."))
      }
      warn(failure)
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait("")
      if (input.current) input.current.value = ""
    }
  }
  async function copyUrl(src: string) {
    try {
      await navigator.clipboard.writeText(new URL(src, location.origin).href)
      announce("URL copied.")
    } catch {
      warn("Could not copy the URL.")
    }
  }
  function replaceFromComputer(id: string) {
    // Mount the clicked file's picker before the user gesture ends.
    flushSync(() => {
      startFolderAction(null)
      setBulk(false)
      target([id])
    })
    ref.current?.querySelector<HTMLButtonElement>(".mb-body .mb-replace")?.click()
  }
  function keepControlMenu(event: React.SyntheticEvent) {
    if (
      event.target instanceof Element &&
      event.target.closest("button,input,textarea,aside,.mb-filters,[role=menu]")
    )
      event.stopPropagation()
  }
  function fileAction(id: string, action: "rename" | "studio" | "delete") {
    const ids = selectedIds.has(id) ? selected : [id]
    startFolderAction(null)
    target(ids)
    setBulk(ids.length > 1)
    if (action === "delete") {
      if (ids.length > 1) setDeleting(true)
      else remove(true)
    }
    requestAnimationFrame(() => {
      const el = ref.current
      if (action === "rename") {
        const name = el?.querySelector<HTMLInputElement>(".mb-filename")
        name?.focus()
        name?.select()
      }
      if (action === "studio")
        el?.querySelector<HTMLButtonElement>(".mb-body .photo-launch")?.click()
      if (action === "delete")
        el?.querySelector<HTMLButtonElement>(
          ".mb-body aside .mb-delete,.mb-batch .mb-delete",
        )?.scrollIntoView({ block: "nearest" })
    })
  }
  async function update(deleting = false) {
    if (!editing || busy) return
    wait(deleting ? "Deleting…" : "Saving…")
    warn("")
    try {
      const { id, name, alt, caption } = editing
      await request(url, { op: deleting ? "mediaDelete" : "mediaUpdate", id, name, alt, caption })
      if (deleting && Array.isArray(clipboard?.source) && clipboard.source.includes(id))
        setClipboard(null)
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
    if (!chosen.length || !choose || busy || managing || deleting) return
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
      data-mode={dark?"dark":"light"}
      className="media-bucket"
      aria-label="Media Bucket"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onKeyDown={clipboardKeys}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
    >
      <div
        className="mb-layout"
        onDragOver={(e) => {
          e.preventDefault()
          if (e.dataTransfer.types.includes("Files")) over(true)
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
          {tab === "Media library" && (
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
          )}
          <nav>
            <button
              type="button"
              disabled={!!dirty || !!busy}
              onClick={() => view(tab === "Media library" ? "Upload files" : "Media library")}
            >
              {tab === "Media library" ? (
                <>
                  <UploadCloud />
                  Upload files
                </>
              ) : (
                <>
                  <Images />
                  Back to library
                </>
              )}
            </button>
            {tab === "Media library" && (
              <>
                <button
                  type="button"
                  aria-pressed={bulk}
                  disabled={!!busy || !!dirty}
                  onClick={() => {
                    if (bulk) target([])
                    setBulk(!bulk)
                  }}
                >
                  <CheckSquare />
                  {bulk ? "Exit selection" : "Select"}
                </button>
              </>
            )}
          </nav>
          <button type="button" aria-label="Close Media Bucket" onClick={dismiss}>
            <X />
          </button>
        </header>

        {tab === "Media library" && (
          <>
            {folderAction === "delete" && folder && (
              <div className="mb-folder-tools" role="alert">
                <span>
                  Delete “{folder}”? Files and subfolders move up one level. Image URLs stay the
                  same.
                </span>
                <button type="button" disabled={!!busy} onClick={() => startFolderAction(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!!busy || !!dirty}
                  className="mb-delete"
                  onClick={() => changeFolder("mediaFolderDelete")}
                >
                  Confirm delete folder
                </button>
              </div>
            )}
            {(folderAction === "create" || folderAction === "rename") && (
              <form
                className="mb-new"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (folderName.trim())
                    void changeFolder(
                      folderAction === "rename" ? "mediaFolderRename" : "mediaFolder",
                    )
                }}
              >
                <strong>
                  {folderAction === "rename"
                    ? "Rename " + folder
                    : folder
                      ? "New folder in " + folder
                      : "New folder"}
                </strong>
                <input
                  aria-label="Folder name"
                  autoFocus
                  maxLength={64}
                  pattern={String.raw`[^\x2f\x5c]+`}
                  title="Folder names cannot contain slashes"
                  required
                  placeholder="Folder name"
                  value={folderName}
                  onChange={(e) => rename(e.target.value)}
                />
                <button
                  type="submit"
                  className="mb-primary"
                  disabled={!!busy || !!dirty || !folderName.trim()}
                >
                  {folderAction === "rename" ? "Save name" : "Create"}
                </button>
                <button type="button" onClick={() => startFolderAction(null)}>
                  Cancel
                </button>
              </form>
            )}
            {actions && (
              <div className="mb-batch">
                {deleting ? (
                  <>
                    <strong>
                      Delete {chosen.length} {chosen.length === 1 ? "file" : "files"} permanently?
                      This cannot be undone.
                    </strong>
                    <button type="button" disabled={!!busy} onClick={() => setDeleting(false)}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!!busy}
                      className="mb-delete"
                      onClick={() => organize("mediaDelete", selected)}
                    >
                      Confirm delete
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={!!busy || !items.length}
                      onClick={() => target(items.map((a) => a.id))}
                    >
                      Select all ({items.length})
                    </button>
                    {chosen.length > 0 && !busy && (
                      <>
                        <BuilderSelect
                          aria-label="Move to"
                          value="/"
                          onChange={(e) => {
                            if (e.target.value !== "/")
                              void organize("mediaMove", selected, e.target.value || null)
                          }}
                        >
                          <option value="/">Move to…</option>
                          <option value="">Unfiled</option>
                          {folders.map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                        </BuilderSelect>
                        {library?.owner && (
                          <button
                            type="button"
                            className="mb-delete"
                            onClick={() => {
                              remove(false)
                              setDeleting(true)
                            }}
                          >
                            <Trash2 /> Delete ({chosen.length})
                          </button>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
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
          <MediaLibraryArea
            dialog={ref}
            disabled={!!dirty || !!busy}
            folder={folder}
            create={() => showFolder(folder, "create")}
            upload={() => input.current?.click()}
            paste={clipboard ? paste : undefined}
          >
            <div
              onContextMenu={keepControlMenu}
              onPointerDown={keepControlMenu}
              className="mb-folders"
              aria-label="Folders"
              role="group"
            >
              {[undefined, null, ...visibleFolders].map((name) => {
                const button = (
                  <button
                    type="button"
                    key={name ?? (name === null ? "/" : "//")}
                    title={
                      name === undefined
                        ? "All files · Drop a folder here to move it to the top level"
                        : "Drop files here to move to " + (name ?? "Unfiled")
                    }
                    disabled={!!busy || !!dirty}
                    aria-pressed={folder === name}
                    data-cut={!!name && cutSource === name}
                    aria-label={name ?? (name === null ? "Unfiled" : "All files")}
                    style={
                      { "--depth": name ? name.split("/").length - 1 : 0 } as React.CSSProperties
                    }
                    draggable={!!name && !busy && !dirty}
                    onDragStart={(e) => {
                      if (!name || busy || dirty) {
                        e.preventDefault()
                        return
                      }
                      folderDrag.current = name
                      e.dataTransfer.effectAllowed = "move"
                      e.dataTransfer.setData("application/x-prototype-folder", name)
                    }}
                    onDragEnd={() => {
                      folderDrag.current = null
                      highlight(undefined)
                    }}
                    data-drop={hover === (name === undefined ? "/" : name)}
                    onClick={() => {
                      if (folder !== name) showFolder(name)
                      else if (name) expandPath(name)
                    }}
                    onDragOver={(e) => {
                      if (!canDrop(name)) return
                      e.preventDefault()
                      e.stopPropagation()
                      e.dataTransfer.dropEffect = "move"
                      highlight(name === undefined ? "/" : name)
                    }}
                    onDragLeave={() => highlight(undefined)}
                    onDrop={(e) => {
                      if (!canDrop(name)) return
                      e.preventDefault()
                      e.stopPropagation()
                      highlight(undefined)
                      if (folderDrag.current) {
                        void changeFolder("mediaFolderMove", folderDrag.current, name ?? null)
                        folderDrag.current = null
                      } else void organize("mediaMove", dragging.current, name)
                      dragging.current = []
                    }}
                  >
                    {name === undefined ? (
                      <Images />
                    ) : folder === name ? (
                      <FolderOpen />
                    ) : (
                      <Folder />
                    )}
                    <span
                      data-parent={
                        name?.includes("/") ? name.slice(0, name.lastIndexOf("/") + 1) : undefined
                      }
                    >
                      {name === undefined ? "All files" : (name?.split("/").at(-1) ?? "Unfiled")}
                    </span>
                  </button>
                )
                if (name === undefined) return button
                if (name === null)
                  return (
                    <Fragment key="unfiled">
                      {button}
                      <div className="mb-tree-title">
                        Folders
                        <button
                          type="button"
                          className="mb-create"
                          title={folder ? "New subfolder" : "New folder"}
                          aria-label={folder ? "New subfolder" : "New folder"}
                          disabled={!!busy || !!dirty}
                          onClick={() =>
                            startFolderAction(folderAction === "create" ? null : "create")
                          }
                        >
                          <FolderPlus />
                        </button>
                      </div>
                    </Fragment>
                  )
                return (
                  <div
                    key={name}
                    className="mb-branch"
                    style={{ "--depth": name.split("/").length - 1 } as React.CSSProperties}
                  >
                    {parents.has(name) && (
                      <button
                        type="button"
                        className="mb-toggle"
                        aria-label={(collapsed.has(name) ? "Expand " : "Collapse ") + name}
                        aria-expanded={!collapsed.has(name)}
                        onClick={() => {
                          setCollapsed((prev) => {
                            const next = new Set(prev)
                            if (next.has(name)) next.delete(name)
                            else next.add(name)
                            return next
                          })
                        }}
                      >
                        <ChevronRight />
                      </button>
                    )}
                    <MediaContextMenu
                      dialog={ref}
                      title={name}
                      path={name}
                      disabled={!!dirty || !!busy}
                      folders={folders}
                      stage={(mode) => stage(mode, name)}
                      open={() => showFolder(name)}
                      create={() => showFolder(name, "create")}
                      rename={() => showFolder(name, "rename")}
                      move={(parent) => void changeFolder("mediaFolderMove", name, parent)}
                      remove={library?.owner ? () => showFolder(name, "delete") : undefined}
                    >
                      {button}
                    </MediaContextMenu>
                    <button
                      type="button"
                      className="mb-more"
                      aria-haspopup="menu"
                      aria-label={"Actions for " + name}
                      disabled={!!busy || !!dirty}
                      onClick={(event) => {
                        // Open the same Radix menu as a right-click, anchored below this control.
                        const trigger = event.currentTarget.previousElementSibling
                        const rect = event.currentTarget.getBoundingClientRect()
                        trigger?.dispatchEvent(
                          new MouseEvent("contextmenu", {
                            bubbles: true,
                            cancelable: true,
                            clientX: rect.left,
                            clientY: rect.bottom,
                          }),
                        )
                      }}
                    >
                      <Ellipsis />
                    </button>
                  </div>
                )
              })}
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
            </div>
            <div
              onContextMenu={keepControlMenu}
              onPointerDown={keepControlMenu}
              className={"mb-body" + (showDetails ? " mb-active" : "")}
            >
              <section>
                <div className="mb-filters">
                  <strong title={folder ?? undefined}>
                    {folder?.split("/").join("  /  ") ??
                      (folder === null ? "Unfiled" : "All files")}
                  </strong>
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

                  <div className="mb-mode">
                    <button
                      type="button"
                      title="Grid view"
                      aria-label="Grid view"
                      aria-pressed={!listView}
                      onClick={() => setListView(false)}
                    >
                      <LayoutGrid />
                    </button>
                    <button
                      type="button"
                      title="List view"
                      aria-label="List view"
                      aria-pressed={listView}
                      onClick={() => setListView(true)}
                    >
                      <List />
                    </button>
                  </div>
                </div>
                <div className="mb-tiles" data-list={listView}>
                  {items.map((a) => (
                    <MediaContextMenu
                      key={a.id}
                      dialog={ref}
                      title={a.name}
                      disabled={!!busy || !!dirty}
                      folders={folders}
                      count={selectedIds.has(a.id) ? selected.length : 1}
                      studio={
                        a.mime.startsWith("image/") ? () => fileAction(a.id, "studio") : undefined
                      }
                      replace={
                        library?.owner && a.mime.startsWith("image/")
                          ? () => replaceFromComputer(a.id)
                          : undefined
                      }
                      copyUrl={() => void copyUrl(a.src)}
                      stage={(mode) => stage(mode, selectedIds.has(a.id) ? selected : [a.id])}
                      rename={() => fileAction(a.id, "rename")}
                      move={(path) =>
                        void organize("mediaMove", selectedIds.has(a.id) ? selected : [a.id], path)
                      }
                      remove={library?.owner ? () => fileAction(a.id, "delete") : undefined}
                    >
                      <button
                        type="button"
                        aria-label={a.name}
                        title={a.name}
                        aria-pressed={selectedIds.has(a.id)}
                        data-current={active === a.id}
                        data-cut={Array.isArray(cutSource) && cutSource.includes(a.id)}
                        draggable={!busy && !dirty}
                        onDragStart={(e) => {
                          if (busy || dirty) {
                            e.preventDefault()
                            return
                          }
                          dragging.current = selectedIds.has(a.id) ? selected : [a.id]
                          e.dataTransfer.effectAllowed = "move"
                          e.dataTransfer.setData("application/x-prototype-media", a.id)
                        }}
                        onDragEnd={() => {
                          dragging.current = []
                          highlight(undefined)
                        }}
                        onClick={(e) => select(a.id, e.ctrlKey || e.metaKey, e.shiftKey)}
                      >
                        <span className="mb-preview">
                          {a.mime.startsWith("image/") ? (
                            <img draggable={false} loading="lazy" src={a.src} alt={a.alt} />
                          ) : (
                            <span>{a.mime.startsWith("audio/") ? <FileAudio2 /> : <Film />}</span>
                          )}
                        </span>
                        <span className="mb-name">{a.name}</span>
                        {listView && (
                          <>
                            <small>{a.mime.split("/")[1]?.toUpperCase()}</small>
                            <small>{new Date(a.date).toLocaleDateString()}</small>
                          </>
                        )}
                        <small>{fileSize(a.size)}</small>
                        {selectedIds.has(a.id) && (
                          <b>
                            <Check />
                          </b>
                        )}
                      </button>
                    </MediaContextMenu>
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
                    <button
                      type="button"
                      className="mb-outline"
                      onClick={() => view("Upload files")}
                    >
                      Upload files
                    </button>
                  </div>
                )}
              </section>
              {showDetails && (
                <aside key={editing.id}>
                  <h3>File details</h3>
                  <small className="mb-location">
                    <Folder />
                    {editing.folder ?? "Unfiled"}
                  </small>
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
                          const { id } = await saveImageCopy(
                            url,
                            file,
                            editing.alt,
                            editing.caption,
                            editing.folder,
                          )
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
                      className="mb-filename"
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
                  <button type="button" onClick={() => copyUrl(editing.src)}>
                    <Copy />
                    Copy URL
                  </button>
                  {library?.owner &&
                    chosen.length === 1 &&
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
          </MediaLibraryArea>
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
            <span>{selected.length ? selected.length + " selected" : items.length + " files"}</span>
          )}
          {!!chosen.length && !dirty && (
            <button type="button" disabled={!!busy} onClick={() => target([])}>
              Clear
            </button>
          )}
          {images && onGallery && !managing && !deleting && (
            <label>
              <input type="checkbox" checked={gallery} onChange={(e) => group(e.target.checked)} />
              Group as gallery
            </label>
          )}
          {managing ? (
            <button
              type="button"
              className="mb-primary"
              disabled={!!busy}
              onClick={() => {
                target([])
                setBulk(false)
              }}
            >
              Done
            </button>
          ) : choose ? (
            <button
              type="button"
              className="mb-primary"
              disabled={
                !!busy ||
                managing ||
                deleting ||
                !chosen.length ||
                !!dirty ||
                tab !== "Media library"
              }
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
  const {dark}=usePreferences()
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
            data-mode={dark?"dark":"light"}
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
