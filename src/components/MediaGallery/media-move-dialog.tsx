"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { ChevronRight, Folder, FolderPlus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { buildChildFolderPath, sanitizeFolderSegment } from "@/lib/media-folder-path"
import {
  folderBreadcrumbSegments,
  getChildFolderTiles,
  type MediaChildFolderTile,
} from "@/lib/media-folder-nav"
import type { Media, MediaFolderNode, MediaFolderSelection } from "@/types/media-gallery"

export type MediaMoveResult = {
  from_public_id: string
  public_id: string
  url: string
  folder: string
}

interface MediaMoveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  siteId: string
  items: Media[]
  folders: MediaFolderNode[]
  media?: Media[]
  /** Starting browse path when dialog opens */
  createParentPath?: string
  onCreateFolder?: (path: string) => Promise<string | null>
  onMoved: (results: MediaMoveResult[]) => void
}

export function MediaMoveDialog({
  open,
  onOpenChange,
  siteId,
  items,
  folders,
  media = [],
  createParentPath,
  onCreateFolder,
  onMoved,
}: MediaMoveDialogProps) {
  const count = items.length
  const [browsePath, setBrowsePath] = useState<MediaFolderSelection>("all")
  const [busy, setBusy] = useState(false)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")

  const newFolderPreview = useMemo(
    () => sanitizeFolderSegment(newFolderName),
    [newFolderName],
  )

  const atRoot = !browsePath || browsePath === "all" || browsePath === siteId
  const canMoveHere = !atRoot && browsePath !== siteId

  const childTiles: MediaChildFolderTile[] = useMemo(
    () => getChildFolderTiles(folders, browsePath, siteId, media),
    [folders, browsePath, siteId, media],
  )

  const crumbs = useMemo(
    () => folderBreadcrumbSegments(siteId, browsePath),
    [siteId, browsePath],
  )

  useEffect(() => {
    if (!open) return
    const start =
      createParentPath && createParentPath !== "all" && createParentPath !== siteId
        ? createParentPath
        : "all"
    setBrowsePath(start)
    setShowNewFolder(false)
    setNewFolderName("")
  }, [open, createParentPath, siteId])

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setBrowsePath("all")
      setShowNewFolder(false)
      setNewFolderName("")
    }
    onOpenChange(next)
  }

  const handleCreateFolder = async () => {
    if (!onCreateFolder) return
    setBusy(true)
    try {
      const parent = atRoot ? siteId : String(browsePath)
      const { path } = buildChildFolderPath(siteId, parent, newFolderName)
      const created = await onCreateFolder(path)
      if (created) {
        setBrowsePath(created)
        setShowNewFolder(false)
        setNewFolderName("")
        toast.success("Folder created")
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create folder")
    } finally {
      setBusy(false)
    }
  }

  const handleMove = async () => {
    const publicIds = items
      .map((item) => item.public_id)
      .filter((id): id is string => Boolean(id))

    if (publicIds.length === 0 || !canMoveHere) {
      toast.error("Choose a destination folder")
      return
    }

    const target = String(browsePath)
    setBusy(true)
    try {
      const isBulk = publicIds.length > 1
      const response = await fetch(`/api/team/${siteId}/media-gallery`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isBulk
            ? { public_ids: publicIds, to_folder: target }
            : { public_id: publicIds[0], to_folder: target },
        ),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || "Failed to move asset")
      }

      if (isBulk) {
        const moved: MediaMoveResult[] = (data.moved || []).map(
          (m: {
            from_public_id?: string
            public_id: string
            url: string
            folder: string
          }) => ({
            from_public_id: m.from_public_id || m.public_id,
            public_id: m.public_id,
            url: m.url,
            folder: m.folder,
          }),
        )
        const failedCount = (data.failed || []).length
        if (moved.length > 0) {
          toast.success(
            failedCount > 0
              ? `Moved ${moved.length} asset(s); ${failedCount} failed. Old URLs may break.`
              : `Moved ${moved.length} asset(s). Old URLs may break.`,
          )
          onMoved(moved)
        } else {
          toast.error("No assets were moved")
        }
        if (failedCount > 0 && moved.length === 0) {
          const first = data.failed[0]?.error
          toast.error(first || "Failed to move assets")
        }
      } else {
        const result: MediaMoveResult = {
          from_public_id: publicIds[0],
          public_id: data.public_id,
          url: data.url,
          folder: data.folder,
        }
        toast.success("Asset moved. Existing page URLs may still point to the old link.")
        onMoved([result])
      }
      handleOpenChange(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to move asset")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {count > 1 ? `Move ${count} assets to folder` : "Move to folder"}
          </DialogTitle>
          <DialogDescription>
            Browse folders like the media library, then move here. Moving changes the
            Cloudinary path — old links may break.
          </DialogDescription>
        </DialogHeader>

        <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1 text-[13px]">
          <button
            type="button"
            onClick={() => setBrowsePath("all")}
            className={cn(
              "font-semibold transition",
              atRoot ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Media
          </button>
          {crumbs.map((crumb) => (
            <span key={crumb.path} className="flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
              <button
                type="button"
                onClick={() => setBrowsePath(crumb.path)}
                className={cn(
                  "font-semibold capitalize transition",
                  crumb.path === browsePath
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {crumb.label}
              </button>
            </span>
          ))}
        </nav>

        <div className="min-h-0 flex-1 space-y-3 overflow-auto">
          {childTiles.length === 0 ? (
            <p className="rounded-lg border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">
              {atRoot
                ? "No folders yet. Create one below, then move here."
                : "No subfolders. You can move assets into this folder."}
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {childTiles.map((child) => (
                <button
                  key={child.path}
                  type="button"
                  onClick={() => setBrowsePath(child.path)}
                  className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border border-border/80 bg-muted/30 px-2 text-center transition hover:border-muted-foreground/40 hover:bg-muted/50"
                >
                  <Folder
                    className="h-8 w-8 text-foreground"
                    strokeWidth={1.5}
                    fill="currentColor"
                    fillOpacity={0.08}
                  />
                  <span className="w-full truncate text-[11px] font-semibold capitalize text-foreground">
                    {child.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground/70">{child.count}</span>
                </button>
              ))}
            </div>
          )}

          {onCreateFolder && (
            <div className="space-y-2">
              {!showNewFolder ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full gap-1.5"
                  onClick={() => setShowNewFolder(true)}
                  disabled={busy}
                >
                  <FolderPlus className="h-4 w-4" />
                  New folder
                </Button>
              ) : (
                <div className="space-y-2 rounded-md border p-3">
                  <Label className="text-xs">New folder name</Label>
                  <Input
                    autoFocus
                    placeholder="e.g. PSYXOTHERPAIA - 30/05/2025-v1"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void handleCreateFolder()}
                  />
                  {newFolderPreview.rewrittenSlash && newFolderPreview.sanitized && (
                    <p className="text-xs text-muted-foreground">
                      Saved as &quot;{newFolderPreview.sanitized}&quot; (slashes become hyphens).
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowNewFolder(false)
                        setNewFolderName("")
                      }}
                      disabled={busy}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleCreateFolder()}
                      disabled={busy || !newFolderPreview.sanitized}
                    >
                      Create
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <p className="mr-auto text-xs text-muted-foreground">
            {canMoveHere
              ? `Move into “${String(browsePath).replace(`${siteId}/`, "")}”`
              : "Open a folder to move here"}
          </p>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={() => void handleMove()}
            disabled={busy || !canMoveHere || items.length === 0}
          >
            {count > 1 ? `Move ${count} here` : "Move here"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
