import { getFolderFromPublicId, isUnderFolder } from "@/lib/media-folder-path"
import type { Media, MediaFolderNode, MediaFolderSelection } from "@/types/media-gallery"

/** Virtual folder for assets whose parent path is exactly the site root */
export const UNFILED_FOLDER = "__unfiled__"

export type MediaChildFolderTile = {
  path: string
  label: string
  count: number
}

export function getMediaFolderPath(item: Media): string {
  return item.folder || (item.public_id ? getFolderFromPublicId(item.public_id) : "")
}

/** Flatten every folder path in the tree. */
export function collectFolderPaths(tree: MediaFolderNode[]): string[] {
  const paths: string[] = []
  const walk = (nodes: MediaFolderNode[]) => {
    for (const node of nodes) {
      paths.push(node.path)
      walk(node.children)
    }
  }
  walk(tree)
  return paths
}

/**
 * Unfiled = site-scoped asset whose folder is not equal to and not under
 * any path in the Cloudinary folder tree (e.g. default `uploads` when that
 * folder is not an Admin API folder entry).
 */
export function isUnfiledMedia(
  item: Media,
  siteId: string,
  treeOrPaths: MediaFolderNode[] | string[],
): boolean {
  const folder = getMediaFolderPath(item)
  if (!folder) return false
  if (folder !== siteId && !folder.startsWith(`${siteId}/`)) return false

  const knownPaths =
    treeOrPaths.length > 0 && typeof treeOrPaths[0] === "string"
      ? (treeOrPaths as string[])
      : collectFolderPaths(treeOrPaths as MediaFolderNode[])

  for (const known of knownPaths) {
    if (folder === known || folder.startsWith(`${known}/`)) {
      return false
    }
  }
  return true
}

export function getUnfiledMedia(
  media: Media[],
  siteId: string,
  treeOrPaths: MediaFolderNode[] | string[],
): Media[] {
  return media.filter((item) => isUnfiledMedia(item, siteId, treeOrPaths))
}

export function countUnfiledMedia(
  media: Media[],
  siteId: string,
  treeOrPaths: MediaFolderNode[] | string[],
): number {
  return getUnfiledMedia(media, siteId, treeOrPaths).length
}

export function isUnfiledSelection(selected: MediaFolderSelection): boolean {
  return selected === UNFILED_FOLDER
}

function findNode(nodes: MediaFolderNode[], path: string): MediaFolderNode | null {
  for (const node of nodes) {
    if (node.path === path) return node
    const found = findNode(node.children, path)
    if (found) return found
  }
  return null
}

/** Immediate child folders under site root (`all`) or a folder path. */
export function getChildFoldersAtPath(
  tree: MediaFolderNode[],
  selectedFolder: MediaFolderSelection,
  siteId: string,
): MediaFolderNode[] {
  if (isUnfiledSelection(selectedFolder)) return []
  if (!selectedFolder || selectedFolder === "all" || selectedFolder === siteId) {
    return tree
  }
  const node = findNode(tree, selectedFolder)
  return node?.children ?? []
}

/** Count media under a folder path (exact folder + all descendants). */
export function countMediaInFolder(media: Media[], folderPath: string): number {
  let total = 0
  for (const item of media) {
    const publicId = item.public_id
    if (!publicId) continue
    const folder = item.folder || getFolderFromPublicId(publicId)
    if (folder === folderPath || folder.startsWith(`${folderPath}/`)) {
      total++
    }
  }
  return total
}

export function getChildFolderTiles(
  tree: MediaFolderNode[],
  selectedFolder: MediaFolderSelection,
  siteId: string,
  media: Media[],
): MediaChildFolderTile[] {
  return getChildFoldersAtPath(tree, selectedFolder, siteId).map((node) => ({
    path: node.path,
    label: node.name,
    count: countMediaInFolder(media, node.path),
  }))
}

export function folderBreadcrumbSegments(
  siteId: string,
  selectedFolder: MediaFolderSelection,
): Array<{ path: string; label: string }> {
  if (!selectedFolder || selectedFolder === "all" || selectedFolder === siteId) {
    return []
  }
  if (isUnfiledSelection(selectedFolder)) {
    return [{ path: UNFILED_FOLDER, label: "Unfiled" }]
  }
  const relative = selectedFolder.startsWith(`${siteId}/`)
    ? selectedFolder.slice(siteId.length + 1)
    : selectedFolder
  const parts = relative.split("/").filter(Boolean)
  const segments: Array<{ path: string; label: string }> = []
  let acc = siteId
  for (const part of parts) {
    acc = `${acc}/${part}`
    segments.push({ path: acc, label: part })
  }
  return segments
}

export function matchMediaSearch(media: Media[], query: string): Media[] {
  const q = query.trim().toLowerCase()
  if (!q) return media
  return media.filter((item) => {
    const name = (item.name || "").toLowerCase()
    const alt = (item.alt || "").toLowerCase()
    const publicId = (item.public_id || "").toLowerCase()
    const folder = (item.folder || "").toLowerCase()
    return (
      name.includes(q) ||
      alt.includes(q) ||
      publicId.includes(q) ||
      folder.includes(q)
    )
  })
}

export function matchFolderTilesSearch(
  tiles: MediaChildFolderTile[],
  query: string,
): MediaChildFolderTile[] {
  const q = query.trim().toLowerCase()
  if (!q) return tiles
  return tiles.filter(
    (tile) =>
      tile.label.toLowerCase().includes(q) || tile.path.toLowerCase().includes(q),
  )
}

/** Flatten all folder paths from the tree for move dialogs / search. */
export function flattenFolderTree(
  folders: MediaFolderNode[],
  prefix = "",
): { path: string; label: string }[] {
  const result: { path: string; label: string }[] = []
  for (const node of folders) {
    const label = prefix ? `${prefix} / ${node.name}` : node.name
    result.push({ path: node.path, label })
    result.push(...flattenFolderTree(node.children, label))
  }
  return result
}

export function mediaIsImage(item: Media): boolean {
  return (item.type || "").startsWith("image/")
}

export function filterMediaByKind(
  media: Media[],
  kind: "" | "IMAGE" | "VIDEO" | "DOCUMENT",
): Media[] {
  if (!kind) return media
  if (kind === "IMAGE") return media.filter(mediaIsImage)
  if (kind === "VIDEO") {
    return media.filter((item) => (item.type || "").startsWith("video/"))
  }
  return media.filter((item) => {
    const t = item.type || ""
    return t.startsWith("application/") || t.includes("pdf") || t.startsWith("text/")
  })
}

export function isAssetInBrowseScope(
  publicId: string | undefined,
  folderPath: string,
): boolean {
  if (!publicId) return false
  return isUnderFolder(publicId, folderPath)
}
