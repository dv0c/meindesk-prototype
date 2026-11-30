"use client"

import { useMemo, useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Pencil } from "lucide-react"
import { MediaImageEditor } from "@/components/MediaGallery/media-image-editor"
import { MediaLibraryBrowser } from "@/components/MediaGallery/media-library-browser"
import { useMediaGallery } from "@/hooks/use-media-gallery"
import { useMediaFolders } from "@/hooks/use-media-folders"
import { useMediaGalleryUsage } from "@/hooks/use-media-gallery-usage"
import type { Media } from "@/types/media-gallery"

export interface MediaItem {
  id: string
  url: string
  alt?: string
  createdAt: string
  public_id?: string
  name?: string
  size?: number
  width?: number
  height?: number
  type?: string
  folder?: string
}

function toMediaItem(media: Media): MediaItem {
  return {
    id: media.id,
    url: media.url,
    alt: media.alt ?? undefined,
    createdAt: media.createdAt,
    public_id: media.public_id,
    name: media.name,
    size: media.size,
    width: media.width,
    height: media.height,
    type: media.type,
    folder: media.folder,
  }
}

interface MediaLibraryDialogProps {
  siteId: string
  isOpen: boolean
  onClose: () => void
  onSelect: (items: MediaItem[]) => void
  multiSelect?: boolean
  allowEdit?: boolean
  suggestedAspectRatio?: number
}

export default function MediaLibraryDialog({
  siteId,
  isOpen,
  onClose,
  onSelect,
  multiSelect = false,
  allowEdit = true,
  suggestedAspectRatio,
}: MediaLibraryDialogProps) {
  const { media: mediaItems, isLoading, refetch, removeMedia, setMedia } = useMediaGallery(siteId, {
    enabled: isOpen,
  })
  const { usageIndex } = useMediaGalleryUsage(siteId, { enabled: isOpen })
  const {
    folders,
    isLoading: foldersLoading,
    selectedFolder,
    setSelectedFolder,
    uploadFolderPath,
    createFolder,
    renameFolder,
    deleteFolder,
    refetch: refetchFolders,
  } = useMediaFolders(siteId, { enabled: isOpen })

  const [selectedItems, setSelectedItems] = useState<MediaItem[]>([])
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null)

  const pickedIds = useMemo(
    () => new Set(selectedItems.map((item) => item.id)),
    [selectedItems],
  )

  const handlePickToggle = (media: Media) => {
    const item = toMediaItem(media)
    if (multiSelect) {
      setSelectedItems((prev) =>
        prev.some((p) => p.id === item.id)
          ? prev.filter((p) => p.id !== item.id)
          : [...prev, item],
      )
    } else {
      setSelectedItems([item])
    }
  }

  const handleDeleteMedia = async (publicId: string) => {
    await axios.delete(
      `/api/team/${siteId}/media-gallery?public_id=${encodeURIComponent(publicId)}`,
    )
    removeMedia(publicId)
    setSelectedItems((prev) => prev.filter((item) => item.public_id !== publicId))
  }

  const handleSubmit = () => {
    if (selectedItems.length === 0) {
      toast.error("Select at least one image.")
      return
    }
    onSelect(selectedItems)
    onClose()
    setSelectedItems([])
  }

  const handleOpenEditor = () => {
    if (selectedItems.length !== 1) return
    setEditingItem(selectedItems[0])
    setEditorOpen(true)
  }

  const handleEditorComplete = (result: { url: string; public_id?: string }) => {
    const updated: MediaItem = {
      ...selectedItems[0],
      url: result.url,
      public_id: result.public_id ?? selectedItems[0].public_id,
      id: result.public_id ?? selectedItems[0].id,
    }
    onSelect([updated])
    setEditorOpen(false)
    setEditingItem(null)
    setSelectedItems([])
    onClose()
    refetch()
  }

  const handleDialogClose = () => {
    setSelectedItems([])
    setEditorOpen(false)
    setEditingItem(null)
    onClose()
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && handleDialogClose()}>
        <DialogContent className="!max-w-5xl flex h-[85vh] w-full min-h-0 flex-col overflow-hidden p-0">
          <DialogHeader className="shrink-0 border-b px-6 py-4">
            <DialogTitle>Select Media</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Library for site and CMS uploads.
            </p>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-hidden px-4 pt-3">
            <MediaLibraryBrowser
              siteId={siteId}
              media={mediaItems}
              folders={folders}
              selectedFolder={selectedFolder}
              onSelectFolder={setSelectedFolder}
              uploadFolderPath={uploadFolderPath}
              usageIndex={usageIndex}
              isLoading={isLoading}
              foldersLoading={foldersLoading}
              compact
              selectionMode="pick"
              multiSelect={multiSelect}
              pickedIds={pickedIds}
              onPickToggle={handlePickToggle}
              onCreateFolder={createFolder}
              onRenameFolder={renameFolder}
              onDeleteFolder={deleteFolder}
              onMediaChange={setMedia}
              onRefetchMedia={refetch}
              onRefetchFolders={refetchFolders}
              onDeleteMedia={handleDeleteMedia}
              className="h-full"
            />
          </div>

          <DialogFooter className="shrink-0 border-t p-4 sm:p-6">
            <p className="mr-auto text-sm text-muted-foreground">
              {selectedItems.length} item(s) selected
            </p>
            <Button variant="outline" onClick={handleDialogClose}>
              Cancel
            </Button>
            {allowEdit && (
              <Button
                variant="secondary"
                disabled={selectedItems.length !== 1}
                onClick={handleOpenEditor}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
            <Button onClick={handleSubmit} disabled={selectedItems.length === 0}>
              {multiSelect ? `Use ${selectedItems.length} selected` : "Use selected"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {editingItem && (
        <MediaImageEditor
          open={editorOpen}
          onOpenChange={setEditorOpen}
          imageUrl={editingItem.url}
          publicId={editingItem.public_id}
          siteId={siteId}
          defaultAspectRatio={suggestedAspectRatio}
          onComplete={handleEditorComplete}
        />
      )}
    </>
  )
}
