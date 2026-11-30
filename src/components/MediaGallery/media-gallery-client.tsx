"use client"

import { useMemo, useState } from "react"
import { useParams } from "next/navigation"
import NextImage from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
// @ts-ignore
import { CldUploadButton, type CldUploadWidgetResults, type CldErrorEvent } from "next-cloudinary"
import {
  UploadCloud,
  MoreVertical,
  Trash2,
  Download,
  Copy,
  Eye,
  Loader2,
  ImageIcon,
  Grid3X3,
  List,
  Pencil,
  FolderInput,
  X,
} from "lucide-react"
import { MediaImageEditor } from "@/components/MediaGallery/media-image-editor"
import {
  MediaFolderBreadcrumbs,
  MediaFolderTree,
} from "@/components/MediaGallery/media-folder-tree"
import { MediaMoveDialog, type MediaMoveResult } from "@/components/MediaGallery/media-move-dialog"
import type { Media } from "@/types/media-gallery"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { useMediaGallery } from "@/hooks/use-media-gallery"
import { useMediaGalleryUsage } from "@/hooks/use-media-gallery-usage"
import { useMediaGalleryFilters } from "@/hooks/use-media-gallery-filters"
import { useMediaFolders } from "@/hooks/use-media-folders"
import { MediaGalleryFilters } from "@/components/MediaGallery/media-gallery-filters"
import { findUsageForMediaUrl } from "@/lib/media-gallery-usage"
import { filterMediaByFolder, hasActiveFilters } from "@/lib/media-gallery-filters"
import { getFolderFromPublicId } from "@/lib/media-folder-path"

interface MediaGalleryClientProps {
  onSelect?: (url: string) => void
}

export function MediaGalleryClient({ onSelect }: MediaGalleryClientProps) {
  const params = useParams()
  const siteId = params.siteId as string

  const { media: mediaItems, isLoading, refetch, removeMedia, setMedia } = useMediaGallery(siteId)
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

  const folderScopedMedia = useMemo(
    () => filterMediaByFolder(mediaItems, selectedFolder),
    [mediaItems, selectedFolder],
  )

  const {
    filters,
    updateFilters,
    clearFilters,
    filteredMedia: filteredItems,
    availableMonths,
    articleOptions,
    categoryOptions,
  } = useMediaGalleryFilters(folderScopedMedia, usageIndex)

  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<Media | null>(null)
  const [editingItem, setEditingItem] = useState<Media | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [moveItems, setMoveItems] = useState<Media[]>([])
  const [moveOpen, setMoveOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filtersActive = hasActiveFilters(filters)

  const selectedMedia = useMemo(
    () => filteredItems.filter((item) => item.public_id && selectedIds.has(item.public_id)),
    [filteredItems, selectedIds],
  )

  const allFilteredSelected =
    filteredItems.length > 0 &&
    filteredItems.every((item) => item.public_id && selectedIds.has(item.public_id))

  const toggleSelect = (publicId: string | undefined) => {
    if (!publicId) return
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(publicId)) next.delete(publicId)
      else next.add(publicId)
      return next
    })
  }

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        for (const item of filteredItems) {
          if (item.public_id) next.delete(item.public_id)
        }
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        for (const item of filteredItems) {
          if (item.public_id) next.add(item.public_id)
        }
        return next
      })
    }
  }

  const clearSelection = () => setSelectedIds(new Set())

  const handleEditClick = (item: Media) => {
    setEditingItem(item)
    setEditorOpen(true)
  }

  const withFolder = (item: Media): Media => ({
    ...item,
    folder: item.folder || (item.public_id ? getFolderFromPublicId(item.public_id) : undefined),
  })

  const handleMoveClick = (item: Media) => {
    setMoveItems([withFolder(item)])
    setMoveOpen(true)
  }

  const handleBulkMoveClick = () => {
    if (selectedMedia.length === 0) return
    setMoveItems(selectedMedia.map(withFolder))
    setMoveOpen(true)
  }

  const handleMoved = (results: MediaMoveResult[]) => {
    if (results.length === 0) {
      refetch()
      return
    }
    const byFrom = new Map(results.map((r) => [r.from_public_id, r]))
    setMedia((prev) =>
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
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const r of results) {
        next.delete(r.from_public_id)
        next.delete(r.public_id)
      }
      return next
    })
    setMoveItems([])
    refetchFolders()
  }

  const handleEditorComplete = (result: { url: string; public_id?: string }) => {
    const wasReplace =
      editingItem?.public_id && result.public_id === editingItem.public_id

    if (wasReplace && editingItem?.public_id) {
      setMedia((prev) =>
        prev.map((m) =>
          m.public_id === editingItem.public_id
            ? { ...m, url: result.url }
            : m,
        ),
      )
    } else {
      refetch()
    }
    setEditingItem(null)
    setEditorOpen(false)
  }

  const handleUploadSuccess = (result: CldUploadWidgetResults) => {
    setIsUploading(false)
    if (result.event === "success" && typeof result.info === "object" && result.info !== null) {
      const info = result.info as { original_filename?: string; public_id: string; secure_url: string }
      toast.success(`Image "${info.original_filename || info.public_id}" uploaded successfully!`)
      refetch()
      refetchFolders()
    }
  }

  const handleUploadError = (errorEvent: CldErrorEvent) => {
    setIsUploading(false)
    let errorMessage = "Upload failed. Please try again."
    if (typeof errorEvent === "object" && errorEvent !== null && "status" in errorEvent) {
      const status = (errorEvent as { status: number }).status
      if (status === 420 || status === 429) {
        errorMessage = "Upload failed: Rate limit exceeded. Please try again later."
      }
    }
    toast.error(errorMessage)
  }

  const handleDeleteClick = (item: Media) => {
    setItemToDelete(item)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!itemToDelete?.public_id || !siteId) {
      toast.error("Cannot delete image: Missing image data or Site ID.")
      return
    }

    setIsDeleting(itemToDelete.public_id)
    setShowDeleteConfirm(false)

    try {
      const response = await fetch(
        `/api/team/${siteId}/media-gallery?public_id=${encodeURIComponent(itemToDelete.public_id)}&siteId=${encodeURIComponent(siteId)}`,
        { method: "DELETE" },
      )

      if (!response.ok) {
        const errorResult = await response.json().catch(() => ({ error: "Failed to parse error response" }))
        throw new Error(errorResult.error || `Failed to delete image. Status: ${response.status}`)
      }

      toast.success(`Image "${itemToDelete.name || itemToDelete.public_id}" deleted successfully.`)
      removeMedia(itemToDelete.public_id)
    } catch (error) {
      console.error("Delete error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to delete image")
    } finally {
      setIsDeleting(null)
      setItemToDelete(null)
    }
  }

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url)
    toast.success("Image URL copied to clipboard!")
  }

  const downloadImage = (url: string, name: string) => {
    const link = document.createElement("a")
    link.href = url
    link.download = name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getUsageBadges = (item: Media) => {
    const usage = findUsageForMediaUrl(item.url, item.public_id, usageIndex)
    const badges: string[] = []
    for (const article of usage.articles) {
      badges.push(`Article: ${article.title}`)
    }
    for (const category of usage.categories) {
      badges.push(`Category: ${category.name}`)
    }
    return badges
  }

  const uploadOptions = {
    maxFiles: 10,
    folder: `${uploadFolderPath}/`,
    cropping: true,
    tags: ["gallery_image", siteId, "user_upload"],
  }

  const EmptyState = () => (
    <div className="flex max-h-[60vh] flex-col items-center justify-center py-20 text-center border border-dashed rounded-lg bg-muted/10 m-6">
      <div className="bg-muted/20 p-4 rounded-full mb-4">
        <ImageIcon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-base font-medium mb-1">No assets found</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
        {filtersActive
          ? "Try adjusting your filters or search terms."
          : selectedFolder !== "all"
            ? "This folder is empty. Upload images here or create a subfolder."
            : "Upload your first image to get started."}
      </p>
      {!filtersActive && (
        <CldUploadButton
          options={uploadOptions}
          onSuccess={handleUploadSuccess}
          onError={handleUploadError}
          uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "esiln4yu"}
        >
          <Button variant="outline" size="sm">
            <UploadCloud className="mr-2 h-4 w-4" />
            Upload Image
          </Button>
        </CldUploadButton>
      )}
    </div>
  )

  const itemActions = (item: Media) => (
    <>
      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(item.url, "_blank") }}>
        <Eye className="mr-2 h-3.5 w-3.5" />
        View
      </DropdownMenuItem>
      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditClick(item) }}>
        <Pencil className="mr-2 h-3.5 w-3.5" />
        Edit
      </DropdownMenuItem>
      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleMoveClick(item) }}>
        <FolderInput className="mr-2 h-3.5 w-3.5" />
        Move to folder
      </DropdownMenuItem>
      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); copyToClipboard(item.url) }}>
        <Copy className="mr-2 h-3.5 w-3.5" />
        Copy link
      </DropdownMenuItem>
      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); downloadImage(item.url, item.name || "image") }}>
        <Download className="mr-2 h-3.5 w-3.5" />
        Download
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={(e) => { e.stopPropagation(); handleDeleteClick(item) }}
        className="text-destructive focus:text-destructive"
      >
        <Trash2 className="mr-2 h-3.5 w-3.5" />
        Delete
      </DropdownMenuItem>
    </>
  )

  const GridView = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 p-6">
      {filteredItems.map((item) => {
        const isChecked = !!(item.public_id && selectedIds.has(item.public_id))
        return (
          <div key={item.public_id} className="group relative flex flex-col gap-2">
            <div
              className={cn(
                "relative aspect-square w-full rounded-md border bg-muted/20 overflow-hidden shadow-sm transition-all duration-200 hover:shadow-md",
                onSelect && "cursor-pointer ring-offset-2 hover:ring-2 ring-primary/20",
                isChecked && "ring-2 ring-primary",
              )}
              onClick={() => onSelect && onSelect(item.url)}
            >
              <NextImage
                src={item.url}
                alt={item.alt || item.name || "Image"}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {!onSelect && (
                <>
                  <div
                    className={cn(
                      "absolute top-2 left-2 z-10",
                      isChecked ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                    )}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => toggleSelect(item.public_id)}
                      className="h-5 w-5 border-background bg-background/90 shadow-sm data-[state=checked]:bg-primary"
                      aria-label={`Select ${item.name || "asset"}`}
                    />
                  </div>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="icon" className="h-6 w-6 shadow-sm">
                          <MoreVertical className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        {itemActions(item)}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </>
              )}
            </div>
            <div className="space-y-0.5 px-0.5">
              <p className="text-xs font-medium truncate select-all" title={item.name || item.public_id}>
                {item.name || item.public_id}
              </p>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-wide">
                <span>{item.type?.split("/")[1] || "—"}</span>
                <span>{formatFileSize(item.size)}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )

  const ListView = () => (
    <div className="p-6">
      <div className="rounded-md border bg-background text-sm shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent border-b">
              {!onSelect && (
                <TableHead className="w-10">
                  <Checkbox
                    checked={allFilteredSelected}
                    onCheckedChange={toggleSelectAllFiltered}
                    aria-label="Select all"
                  />
                </TableHead>
              )}
              <TableHead className="w-[100px]">Preview</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Dimensions</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.map((item) => {
              const usageBadges = getUsageBadges(item)
              const isChecked = !!(item.public_id && selectedIds.has(item.public_id))
              return (
                <TableRow
                  key={item.public_id}
                  className={cn(
                    "group border-b last:border-0 hover:bg-muted/40",
                    isChecked && "bg-muted/30",
                  )}
                >
                  {!onSelect && (
                    <TableCell className="py-2">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleSelect(item.public_id)}
                        aria-label={`Select ${item.name || "asset"}`}
                      />
                    </TableCell>
                  )}
                  <TableCell className="py-2">
                    <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted border">
                      <NextImage src={item.url} alt={item.name || "Image"} fill className="object-cover" />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    <span className="truncate max-w-[200px] block" title={item.name || item.public_id}>
                      {item.name || item.public_id}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {usageBadges.length === 0 ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        usageBadges.slice(0, 2).map((label) => (
                          <Badge key={label} variant="secondary" className="text-[10px] font-normal truncate max-w-full">
                            {label}
                          </Badge>
                        ))
                      )}
                      {usageBadges.length > 2 && (
                        <Badge variant="outline" className="text-[10px]">
                          +{usageBadges.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {item.width} x {item.height}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs font-mono">
                    {formatFileSize(item.size)}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {formatDate(item.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => copyToClipboard(item.url)}>
                        <Copy className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem onClick={() => handleEditClick(item)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleMoveClick(item)}>
                            <FolderInput className="mr-2 h-4 w-4" /> Move to folder
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteClick(item)} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex max-w-7xl mx-auto h-full w-full bg-background/50">
      <MediaFolderTree
        siteId={siteId}
        folders={folders}
        selectedFolder={selectedFolder}
        onSelect={(folder) => {
          setSelectedFolder(folder)
          clearSelection()
        }}
        onCreate={createFolder}
        onRename={renameFolder}
        onDelete={deleteFolder}
        isLoading={foldersLoading}
        className="w-44 sm:w-56 shrink-0"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="px-6 py-4 border-b bg-background/95 backdrop-blur z-10 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex items-center border rounded-md bg-muted/20 p-0.5 shrink-0">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-7 w-7 rounded-sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-7 w-7 rounded-sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
              <MediaFolderBreadcrumbs
                siteId={siteId}
                selectedFolder={selectedFolder}
                onSelect={(folder) => {
                  setSelectedFolder(folder)
                  clearSelection()
                }}
                className="min-w-0"
              />
            </div>

            <CldUploadButton
              options={uploadOptions}
              onOpen={() => setIsUploading(true)}
              onUploadAdded={() => setIsUploading(true)}
              onSuccess={handleUploadSuccess}
              onError={handleUploadError}
              onClose={() => setIsUploading(false)}
              uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "prototype"}
              className="w-auto"
            >
              <Button disabled={isUploading} size="sm" className="h-9">
                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
                Upload
              </Button>
            </CldUploadButton>
          </div>

          <MediaGalleryFilters
            filters={filters}
            onFiltersChange={updateFilters}
            onClear={clearFilters}
            availableMonths={availableMonths}
            articleOptions={articleOptions}
            categoryOptions={categoryOptions}
            resultCount={filteredItems.length}
            totalCount={folderScopedMedia.length}
          />
        </div>

        {!onSelect && selectedIds.size > 0 && (
          <div className="flex items-center gap-3 border-b bg-muted/40 px-6 py-2.5">
            <Checkbox
              checked={allFilteredSelected}
              onCheckedChange={toggleSelectAllFiltered}
              aria-label="Select all visible"
            />
            <span className="text-sm font-medium">
              {selectedMedia.length} selected
            </span>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleBulkMoveClick}>
                <FolderInput className="mr-2 h-4 w-4" />
                Move to folder
              </Button>
              <Button variant="ghost" size="sm" onClick={clearSelection}>
                <X className="mr-1 h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>
        )}

        <ScrollArea className="flex-1">
          {filteredItems.length === 0 ? (
            <EmptyState />
          ) : viewMode === "grid" ? (
            <GridView />
          ) : (
            <ListView />
          )}
        </ScrollArea>
      </div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Asset</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this asset? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={!!isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <MediaMoveDialog
        open={moveOpen}
        onOpenChange={(open) => {
          setMoveOpen(open)
          if (!open) setMoveItems([])
        }}
        siteId={siteId}
        items={moveItems}
        folders={folders}
        createParentPath={selectedFolder === "all" ? siteId : String(selectedFolder)}
        onCreateFolder={createFolder}
        onMoved={handleMoved}
      />

      {editingItem && (
        <MediaImageEditor
          open={editorOpen}
          onOpenChange={setEditorOpen}
          imageUrl={editingItem.url}
          publicId={editingItem.public_id}
          siteId={siteId}
          onComplete={handleEditorComplete}
        />
      )}
    </div>
  )
}
