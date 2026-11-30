"use client"

import { useParams } from "next/navigation"
import { toast } from "sonner"
import { MediaLibraryBrowser } from "@/components/MediaGallery/media-library-browser"
import { useMediaGallery } from "@/hooks/use-media-gallery"
import { useMediaFolders } from "@/hooks/use-media-folders"
import { useMediaGalleryUsage } from "@/hooks/use-media-gallery-usage"

export function MediaGalleryClient() {
  const params = useParams()
  const siteId = params.siteId as string

  const { media, isLoading, refetch, removeMedia, setMedia } = useMediaGallery(siteId)
  const { usageIndex } = useMediaGalleryUsage(siteId)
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
  } = useMediaFolders(siteId)

  const handleDeleteMedia = async (publicId: string) => {
    const response = await fetch(
      `/api/team/${siteId}/media-gallery?public_id=${encodeURIComponent(publicId)}&siteId=${encodeURIComponent(siteId)}`,
      { method: "DELETE" },
    )
    if (!response.ok) {
      const errorResult = await response.json().catch(() => ({ error: "Failed to delete" }))
      throw new Error(errorResult.error || "Failed to delete image")
    }
    removeMedia(publicId)
  }

  return (
    <MediaLibraryBrowser
      siteId={siteId}
      media={media}
      folders={folders}
      selectedFolder={selectedFolder}
      onSelectFolder={setSelectedFolder}
      uploadFolderPath={uploadFolderPath}
      usageIndex={usageIndex}
      isLoading={isLoading}
      foldersLoading={foldersLoading}
      selectionMode="organize"
      onCreateFolder={createFolder}
      onRenameFolder={renameFolder}
      onDeleteFolder={deleteFolder}
      onMediaChange={setMedia}
      onRefetchMedia={refetch}
      onRefetchFolders={refetchFolders}
      onDeleteMedia={async (publicId) => {
        try {
          await handleDeleteMedia(publicId)
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Failed to delete")
          throw err
        }
      }}
      className="mx-auto max-w-7xl"
    />
  )
}
