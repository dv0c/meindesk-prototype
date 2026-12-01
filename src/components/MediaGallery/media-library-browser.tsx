"use client"

import { useEffect, useMemo, useState } from "react"
import NextImage from "next/image"
import {
  ChevronRight,
  Folder,
  FolderPlus,
  ImageIcon,
  Loader2,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
  Upload,
  FolderInput,
} from "lucide-react"
// @ts-ignore
import { CldUploadButton, type CldUploadWidgetResults, type CldErrorEvent } from "next-cloudinary"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { MediaMoveDialog, type MediaMoveResult } from "@/components/MediaGallery/media-move-dialog"
import { MediaImageEditor } from "@/components/MediaGallery/media-image-editor"
import { MediaGalleryFilters } from "@/components/MediaGallery/media-gallery-filters"
import { applyMediaFilters, filterMediaByFolder } from "@/lib/media-gallery-filters"
import { useMediaGalleryFilters } from "@/hooks/use-media-gallery-filters"
import {
  UNFILED_FOLDER,
  countUnfiledMedia,
  filterMediaByKind,
  folderBreadcrumbSegments,
  getChildFolderTiles,
  getUnfiledMedia,
  isUnfiledSelection,
  matchFolderTilesSearch,
  matchMediaSearch,
  type MediaChildFolderTile,
} from "@/lib/media-folder-nav"
import { buildChildFolderPath, getFolderFromPublicId, sanitizeFolderSegment } from "@/lib/media-folder-path"
import type {
  Media,
  MediaFolderNode,
  MediaFolderSelection,
  MediaUsageIndex,
} from "@/types/media-gallery"

type KindFilter = "" | "IMAGE" | "VIDEO" | "DOCUMENT"

const EMPTY_USAGE: MediaUsageIndex = { byUrl: {}, articles: [], categories: [] }

export interface MediaLibraryBrowserProps {
  siteId: string
  media: Media[]
  folders: MediaFolderNode[]
  selectedFolder: MediaFolderSelection
  onSelectFolder: (folder: MediaFolderSelection) => void
  uploadFolderPath: string
  usageIndex?: MediaUsageIndex
  isLoading?: boolean
  foldersLoading?: boolean
  compact?: boolean
  /** When true, clicking an image selects it for insert instead of preview/edit */
  selectionMode?: "organize" | "pick"
  multiSelect?: boolean
  pickedIds?: Set<string>
  onPickToggle?: (item: Media) => void
  onCreateFolder: (path: string) => Promise<string | null>
  onRenameFolder: (from: string, to: string) => Promise<string | null>
  onDeleteFolder: (path: string) => Promise<void>
  onMediaChange: (updater: (prev: Media[]) => Media[]) => void
  onRefetchMedia: () => void
  onRefetchFolders: () => void
  onDeleteMedia: (publicId: string) => Promise<void>
  className?: string
}

export function MediaLibraryBrowser({
  siteId,
  media,
  folders,
  selectedFolder,
  onSelectFolder,
  uploadFolderPath,
  usageIndex = EMPTY_USAGE,
  isLoading,
  foldersLoading,
  compact,
  selectionMode = "organize",
  pickedIds,
  onPickToggle,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onMediaChange,
  onRefetchMedia,
  onRefetchFolders,
  onDeleteMedia,
  className,
}: MediaLibraryBrowserProps) {
  const [kind, setKind] = useState<KindFilter>("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [newFolderOpen, setNewFolderOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [moveItems, setMoveItems] = useState<Media[]>([])
  const [moveOpen, setMoveOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Media | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [deleteFolderPath, setDeleteFolderPath] = useState<string | null>(null)
  const [renameFolderPath, setRenameFolderPath] = useState<string | null>(null)
  const [renameFolderName, setRenameFolderName] = useState("")
  const [itemToDelete, setItemToDelete] = useState<Media | null>(null)
  const [busy, setBusy] = useState(false)

  const {
    filters,
    updateFilters,
    clearFilters,
    availableMonths,
    articleOptions,
    categoryOptions,
  } = useMediaGalleryFilters(media, usageIndex)

  const searching = Boolean(filters.search.trim())
  const atRoot = !selectedFolder || selectedFolder === "all" || selectedFolder === siteId
  const viewingUnfiled = isUnfiledSelection(selectedFolder)
  const unfiledCount = useMemo(
    () => countUnfiledMedia(media, siteId, folders),
    [media, siteId, folders],
  )

  useEffect(() => {
    setSelectedIds(new Set())
  }, [selectedFolder, kind, filters.search, filters.month, filters.articleId, filters.categoryId, filters.usage, filters.sort])

  const childTiles = useMemo(
    () => getChildFolderTiles(folders, selectedFolder, siteId, media),
    [folders, selectedFolder, siteId, media],
  )

  const crumbs = useMemo(
    () => folderBreadcrumbSegments(siteId, selectedFolder),
    [siteId, selectedFolder],
  )

  const folderScoped = useMemo(() => {
    if (searching) return matchMediaSearch(media, filters.search)
    if (atRoot) return getUnfiledMedia(media, siteId, folders)
    return filterMediaByFolder(media, selectedFolder, siteId, folders)
  }, [media, selectedFolder, atRoot, searching, filters.search, siteId, folders])

  const visibleFolders: MediaChildFolderTile[] = useMemo(() => {
    if (viewingUnfiled) return []
    if (searching) {
      const deep: MediaChildFolderTile[] = []
      const walk = (nodes: MediaFolderNode[]) => {
        for (const n of nodes) {
          deep.push({
            path: n.path,
            label: n.name,
            count: media.filter((m) => {
              const f = m.folder || (m.public_id ? getFolderFromPublicId(m.public_id) : "")
              return f === n.path || f.startsWith(`${n.path}/`)
            }).length,
          })
          walk(n.children)
        }
      }
      walk(folders)
      return matchFolderTilesSearch(deep, filters.search)
    }
    return childTiles
  }, [searching, filters.search, folders, media, childTiles, viewingUnfiled])

  const visibleMedia = useMemo(() => {
    const scoped = searching ? matchMediaSearch(media, filters.search) : folderScoped
    return applyMediaFilters(
      filterMediaByKind(scoped, kind),
      { ...filters, search: "" },
      usageIndex,
    )
  }, [folderScoped, kind, filters, usageIndex, searching, media])

  const showFolderTiles = (!searching && !viewingUnfiled && (atRoot || childTiles.length > 0)) || (searching && visibleFolders.length > 0)
  const showUnfiledTile = atRoot && !searching
  const hasFolderTiles = showUnfiledTile || (!searching && !viewingUnfiled && childTiles.length > 0) || (searching && visibleFolders.length > 0)
  const isEmpty =
    searching
      ? visibleFolders.length === 0 && visibleMedia.length === 0
      : !hasFolderTiles && visibleMedia.length === 0

  const pageIds = visibleMedia.map((m) => m.public_id).filter(Boolean) as string[]
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id))

  const selectedMedia = useMemo(
    () => media.filter((m) => m.public_id && selectedIds.has(m.public_id)),
    [media, selectedIds],
  )

  const newFolderPreview = sanitizeFolderSegment(newFolderName)
  const renamePreview = sanitizeFolderSegment(renameFolderName)

  const uploadOptions = {
    maxFiles: 10,
    folder: `${uploadFolderPath}/`,
    cropping: true,
    tags: ["gallery_image", siteId, "user_upload"],
  }

  const toggleSelect = (publicId?: string) => {
    if (!publicId) return
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(publicId)) next.delete(publicId)
      else next.add(publicId)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        for (const id of pageIds) next.delete(id)
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        for (const id of pageIds) next.add(id)
        return next
      })
    }
  }

  const handleUploadSuccess = (result: CldUploadWidgetResults) => {
    setIsUploading(false)
    if (result.event === "success") {
      toast.success("Upload successful")
      onRefetchMedia()
      onRefetchFolders()
    }
  }

  const handleUploadError = (_e: CldErrorEvent) => {
    setIsUploading(false)
    toast.error("Upload failed. Please try again.")
  }

  const handleCreateFolder = async () => {
    setBusy(true)
    try {
      const parent = atRoot || viewingUnfiled ? siteId : String(selectedFolder)
      const { path } = buildChildFolderPath(siteId, parent, newFolderName)
      const created = await onCreateFolder(path)
      if (created) {
        setNewFolderOpen(false)
        setNewFolderName("")
        onSelectFolder(created)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create folder")
    } finally {
      setBusy(false)
    }
  }

  const handleRenameFolder = async () => {
    if (!renameFolderPath) return
    setBusy(true)
    try {
      const parent = renameFolderPath.includes("/")
        ? renameFolderPath.slice(0, renameFolderPath.lastIndexOf("/"))
        : siteId
      const { path: to } = buildChildFolderPath(siteId, parent, renameFolderName)
      await onRenameFolder(renameFolderPath, to)
      if (selectedFolder === renameFolderPath) onSelectFolder(to)
      setRenameFolderPath(null)
      setRenameFolderName("")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rename folder")
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteFolderConfirm = async () => {
    if (!deleteFolderPath) return
    setBusy(true)
    try {
      await onDeleteFolder(deleteFolderPath)
      setDeleteFolderPath(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete folder")
    } finally {
      setBusy(false)
    }
  }

  const handleMoved = (results: MediaMoveResult[]) => {
    if (results.length === 0) {
      onRefetchMedia()
      return
    }
    const byFrom = new Map(results.map((r) => [r.from_public_id, r]))
    onMediaChange((prev) =>
      prev.map((m) => {
        if (!m.public_id) return m
        const result = byFrom.get(m.public_id)
        if (!result) return m
        return {
          ...m,
          public_id: result.public_id,
          id: result.public_id,
          url: result.url,
          folder: result.folder,
          name: result.public_id.split("/").pop() || m.name,
        }
      }),
    )
    setSelectedIds(new Set())
    setMoveItems([])
    onRefetchFolders()
  }

  const withFolder = (item: Media): Media => ({
    ...item,
    folder: item.folder || (item.public_id ? getFolderFromPublicId(item.public_id) : undefined),
  })

  const openBulkMove = () => {
    if (selectedMedia.length === 0) return
    setMoveItems(selectedMedia.map(withFolder))
    setMoveOpen(true)
  }

  const confirmDeleteMedia = async () => {
    if (!itemToDelete?.public_id) return
    try {
      await onDeleteMedia(itemToDelete.public_id)
      toast.success("Asset deleted")
      setItemToDelete(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete")
    }
  }

  const kindPills: { value: KindFilter; label: string }[] = [
    { value: "", label: "All" },
    { value: "IMAGE", label: "Img" },
    { value: "VIDEO", label: "Vid" },
    { value: "DOCUMENT", label: "Doc" },
  ]

  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col bg-background", className)}>
      <div className={cn("shrink-0 space-y-4", compact ? "px-1 pb-2" : "px-6 pt-6 pb-4")}>
        {!compact && (
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Media</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Library for site and CMS uploads.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[12rem] flex-1">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              placeholder="Search alt, file, folder"
              className="h-10 rounded-lg pl-9"
            />
          </div>
          <div className="flex h-10 items-center gap-0.5 rounded-lg border bg-background p-0.5">
            {kindPills.map((pill) => (
              <button
                key={pill.value || "all"}
                type="button"
                onClick={() => setKind(pill.value)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-[12px] font-semibold transition",
                  kind === pill.value
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>
          <CldUploadButton
            options={uploadOptions}
            onOpen={() => setIsUploading(true)}
            onUploadAdded={() => setIsUploading(true)}
            onSuccess={handleUploadSuccess}
            onError={handleUploadError}
            onClose={() => setIsUploading(false)}
            uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "prototype"}
          >
            <Button
              disabled={isUploading}
              size="sm"
              className="h-10 gap-1.5 rounded-lg bg-foreground px-3 text-[13px] font-semibold text-background hover:bg-foreground/90"
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload
            </Button>
          </CldUploadButton>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 gap-1.5 rounded-lg px-3 text-[13px] font-semibold"
            onClick={() => setNewFolderOpen((o) => !o)}
          >
            <FolderPlus className="h-4 w-4" />
            New folder
          </Button>
        </div>

        <MediaGalleryFilters
          compact={compact}
          hideSearch
          hideCount
          filters={filters}
          onFiltersChange={updateFilters}
          onClear={clearFilters}
          availableMonths={availableMonths}
          articleOptions={articleOptions}
          categoryOptions={categoryOptions}
          resultCount={visibleMedia.length}
          totalCount={folderScoped.length}
        />

        {newFolderOpen && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/40 px-3 py-2">
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={
                atRoot || viewingUnfiled
                  ? "e.g. PSYXOTHERPAIA - 30/05/2025-v1"
                  : `name (creates under current folder)`
              }
              className="h-9 min-w-[10rem] flex-1"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  void handleCreateFolder()
                }
              }}
            />
            {newFolderPreview.rewrittenSlash && newFolderPreview.sanitized && (
              <p className="w-full text-xs text-muted-foreground sm:w-auto">
                Saved as &quot;{newFolderPreview.sanitized}&quot;
              </p>
            )}
            <Button
              size="sm"
              className="h-9"
              disabled={busy || !newFolderPreview.sanitized}
              onClick={() => void handleCreateFolder()}
            >
              Create
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-9"
              onClick={() => {
                setNewFolderOpen(false)
                setNewFolderName("")
              }}
            >
              Cancel
            </Button>
          </div>
        )}

        <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1 text-[13px]">
          <button
            type="button"
            onClick={() => {
              updateFilters({ search: "" })
              onSelectFolder("all")
            }}
            className={cn(
              "font-semibold transition",
              atRoot && !searching
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Media
          </button>
          {searching ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
              <span className="font-semibold text-foreground">Search results</span>
            </>
          ) : (
            crumbs.map((crumb) => (
              <span key={crumb.path} className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                <button
                  type="button"
                  onClick={() => onSelectFolder(crumb.path)}
                  className={cn(
                    "font-semibold capitalize transition",
                    crumb.path === selectedFolder
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {crumb.label}
                </button>
              </span>
            ))
          )}
        </nav>

        {selectionMode === "organize" && visibleMedia.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-muted-foreground">
              <Checkbox
                checked={allPageSelected}
                onCheckedChange={toggleSelectAll}
                aria-label="Select page"
              />
              Select page
            </label>
            <span className="text-[12px] text-muted-foreground/70">
              {visibleMedia.length} file{visibleMedia.length === 1 ? "" : "s"}
              {!atRoot ? ` · upload → ${uploadFolderPath.replace(`${siteId}/`, "")}` : ""}
            </span>
            {selectedIds.size > 0 && (
              <div className="ml-auto flex items-center gap-2">
                <span className="text-sm font-medium">{selectedMedia.length} selected</span>
                <Button variant="outline" size="sm" onClick={openBulkMove}>
                  <FolderInput className="mr-2 h-4 w-4" />
                  Move to folder
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                  Clear
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className={cn("min-h-0 flex-1 overflow-auto", compact ? "px-1" : "px-6 pb-6")}>
        {isLoading || foldersLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Folder className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <p className="text-base font-medium">
              {searching
                ? "No matches"
                : kind === "VIDEO" || kind === "DOCUMENT"
                  ? `No ${kind === "VIDEO" ? "videos" : "documents"}`
                  : atRoot
                    ? "No media yet"
                    : "This folder is empty"}
            </p>
            <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">
              {searching
                ? "Try another search or clear the query."
                : kind === "VIDEO" || kind === "DOCUMENT"
                  ? "This library currently stores images only."
                  : "Upload files or create a folder."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {showUnfiledTile && (
              <button
                type="button"
                onClick={() => onSelectFolder(UNFILED_FOLDER)}
                className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border border-border/80 bg-muted/30 px-2 text-center transition hover:border-muted-foreground/40 hover:bg-muted/50"
              >
                <Folder className="h-10 w-10 text-muted-foreground" strokeWidth={1.5} />
                <span className="w-full truncate text-[12px] font-semibold text-foreground">
                  Unfiled
                </span>
                <span className="text-[11px] text-muted-foreground/70">{unfiledCount}</span>
              </button>
            )}

            {showFolderTiles &&
              (searching ? visibleFolders : childTiles).map((child) => (
                <div key={child.path} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      updateFilters({ search: "" })
                      onSelectFolder(child.path)
                    }}
                    className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border border-border/80 bg-muted/30 px-2 text-center transition hover:border-muted-foreground/40 hover:bg-muted/50"
                  >
                    <Folder
                      className="h-10 w-10 text-foreground"
                      strokeWidth={1.5}
                      fill="currentColor"
                      fillOpacity={0.08}
                    />
                    <span className="w-full truncate text-[12px] font-semibold capitalize text-foreground">
                      {child.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground/70">{child.count}</span>
                  </button>
                  {selectionMode === "organize" && (
                    <div className="absolute top-1.5 right-1.5 z-10 opacity-0 transition group-hover:opacity-100">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="h-7 w-7 shadow-sm"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={() => {
                              setRenameFolderPath(child.path)
                              setRenameFolderName(child.label)
                            }}
                          >
                            <Pencil className="mr-2 h-3.5 w-3.5" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDeleteFolderPath(child.path)}
                          >
                            <Trash2 className="mr-2 h-3.5 w-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </div>
              ))}

            {visibleMedia.map((item) => {
              const isChecked =
                selectionMode === "pick"
                  ? !!(pickedIds && item.id && pickedIds.has(item.id))
                  : !!(item.public_id && selectedIds.has(item.public_id))
              return (
                <div key={item.public_id || item.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectionMode === "pick" && onPickToggle) {
                        onPickToggle(item)
                        return
                      }
                    }}
                    className={cn(
                      "relative aspect-square w-full overflow-hidden rounded-lg border bg-muted/40 text-left",
                      isChecked
                        ? "border-foreground ring-2 ring-foreground/40"
                        : "border-border/80",
                    )}
                  >
                    {item.url ? (
                      <NextImage
                        src={item.url}
                        alt={item.alt || item.name || "Image"}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <span
                      className="absolute top-1.5 left-1.5 z-20"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => {
                          if (selectionMode === "pick" && onPickToggle) {
                            onPickToggle(item)
                          } else {
                            toggleSelect(item.public_id)
                          }
                        }}
                        className="h-4 w-4 border-white/80 bg-white/90 shadow data-[state=checked]:bg-foreground"
                        aria-label={`Select ${item.name || "asset"}`}
                      />
                    </span>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="block truncate text-[11px] font-medium text-white">
                        {item.alt || item.name || item.public_id}
                      </span>
                    </div>
                  </button>

                  {selectionMode === "organize" && (
                    <div className="absolute top-1.5 right-1.5 z-20 opacity-0 transition group-hover:opacity-100">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="secondary" size="icon" className="h-7 w-7 shadow-sm">
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem
                            onClick={() => {
                              setEditingItem(item)
                              setEditorOpen(true)
                            }}
                          >
                            <Pencil className="mr-2 h-3.5 w-3.5" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setMoveItems([withFolder(item)])
                              setMoveOpen(true)
                            }}
                          >
                            <FolderInput className="mr-2 h-3.5 w-3.5" />
                            Move to folder
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setItemToDelete(item)}
                          >
                            <Trash2 className="mr-2 h-3.5 w-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <MediaMoveDialog
        open={moveOpen}
        onOpenChange={(open) => {
          setMoveOpen(open)
          if (!open) setMoveItems([])
        }}
        siteId={siteId}
        items={moveItems}
        folders={folders}
        media={media}
        createParentPath={
          atRoot || viewingUnfiled ? siteId : String(selectedFolder)
        }
        onCreateFolder={onCreateFolder}
        onMoved={handleMoved}
      />

      {editingItem && (
        <MediaImageEditor
          open={editorOpen}
          onOpenChange={setEditorOpen}
          imageUrl={editingItem.url}
          publicId={editingItem.public_id}
          siteId={siteId}
          onComplete={(result) => {
            const wasReplace =
              editingItem.public_id && result.public_id === editingItem.public_id
            if (wasReplace && editingItem.public_id) {
              onMediaChange((prev) =>
                prev.map((m) =>
                  m.public_id === editingItem.public_id ? { ...m, url: result.url } : m,
                ),
              )
            } else {
              onRefetchMedia()
            }
            setEditingItem(null)
            setEditorOpen(false)
          }}
        />
      )}

      <AlertDialog
        open={!!deleteFolderPath}
        onOpenChange={(open) => !open && setDeleteFolderPath(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete folder?</AlertDialogTitle>
            <AlertDialogDescription>
              The folder must be empty (no assets or subfolders). Move or delete contents first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFolderConfirm}
              disabled={busy}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!renameFolderPath}
        onOpenChange={(open) => !open && setRenameFolderPath(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rename folder</AlertDialogTitle>
            <AlertDialogDescription>
              Renaming updates the Cloudinary folder path for contained assets.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={renameFolderName}
            onChange={(e) => setRenameFolderName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void handleRenameFolder()}
          />
          {renamePreview.rewrittenSlash && renamePreview.sanitized && (
            <p className="text-xs text-muted-foreground">
              Saved as &quot;{renamePreview.sanitized}&quot;
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleRenameFolder()} disabled={busy}>
              Rename
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={(open) => !open && setItemToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete asset?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. Pages that use this URL may break.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void confirmDeleteMedia()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
