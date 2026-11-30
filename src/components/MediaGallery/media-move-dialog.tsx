"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { flattenFolderPaths } from "@/components/MediaGallery/media-folder-tree"
import { buildChildFolderPath, sanitizeFolderSegment } from "@/lib/media-folder-path"
import type { Media, MediaFolderNode } from "@/types/media-gallery"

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
  /** One or many assets to move */
  items: Media[]
  folders: MediaFolderNode[]
  /** Parent path for new folders (active gallery folder, or site root) */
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
  createParentPath,
  onCreateFolder,
  onMoved,
}: MediaMoveDialogProps) {
  const options = flattenFolderPaths(folders)
  const count = items.length
  const [target, setTarget] = useState("")
  const [busy, setBusy] = useState(false)
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")

  const newFolderPreview = useMemo(
    () => sanitizeFolderSegment(newFolderName),
    [newFolderName],
  )

  const parentForCreate =
    createParentPath && createParentPath !== "all" ? createParentPath : siteId

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setTarget("")
      setShowNewFolder(false)
      setNewFolderName("")
    }
    onOpenChange(next)
  }

  const handleCreateFolder = async () => {
    if (!onCreateFolder) return
    setBusy(true)
    try {
      const { path } = buildChildFolderPath(siteId, parentForCreate, newFolderName)
      const created = await onCreateFolder(path)
      if (created) {
        setTarget(created)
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

    if (publicIds.length === 0 || !target) {
      toast.error("Choose a destination folder")
      return
    }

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
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {count > 1 ? `Move ${count} assets to folder` : "Move to folder"}
          </DialogTitle>
          <DialogDescription>
            Moving changes the Cloudinary path. Links that use the old URL may break.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {options.length === 0 && !showNewFolder ? (
            <p className="text-sm text-muted-foreground">
              No folders yet. Create one below, then move assets into it.
            </p>
          ) : (
            <div className="space-y-1.5">
              <Label className="text-xs">Destination</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Select folder" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((opt) => (
                    <SelectItem key={opt.path} value={opt.path}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {onCreateFolder && (
            <div className="space-y-2">
              {!showNewFolder ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setShowNewFolder(true)}
                  disabled={busy}
                >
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
                    onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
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
                      onClick={handleCreateFolder}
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

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={handleMove}
            disabled={busy || !target || items.length === 0}
          >
            {count > 1 ? `Move ${count}` : "Move"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
