/** Letters, numbers, spaces, hyphens, underscores, periods, parentheses */
const SEGMENT_RE = /^[a-zA-Z0-9._() -]+$/
const MAX_DEPTH = 12

export function normalizeFolderPath(path: string): string {
  return path
    .replace(/\\/g, "/")
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean)
    .join("/")
}

/**
 * Sanitize a single folder name segment (not a full path).
 * `/` becomes `-` because Cloudinary uses `/` as a path separator.
 */
export function sanitizeFolderSegment(name: string): {
  sanitized: string
  rewrittenSlash: boolean
} {
  const trimmed = name.trim().replace(/\s+/g, " ")
  const rewrittenSlash = trimmed.includes("/")
  const withoutSlash = trimmed.replace(/\//g, "-")
  // Collapse accidental double hyphens from date rewrites like 30--05
  const sanitized = withoutSlash.replace(/-{2,}/g, "-").trim()
  return { sanitized, rewrittenSlash }
}

export function getFolderFromPublicId(publicId: string): string {
  const parts = publicId.split("/")
  if (parts.length <= 1) return ""
  return parts.slice(0, -1).join("/")
}

/**
 * Build a site-scoped folder path from parent + raw name, sanitizing the name segment.
 */
export function buildChildFolderPath(
  siteId: string,
  parentPath: string,
  rawName: string,
): { path: string; name: string; rewrittenSlash: boolean } {
  const { sanitized, rewrittenSlash } = sanitizeFolderSegment(rawName)
  if (!sanitized) {
    throw new Error("Enter a folder name")
  }
  if (!SEGMENT_RE.test(sanitized) || sanitized.includes("..")) {
    throw new Error(
      "Folder names may only contain letters, numbers, spaces, hyphens, underscores, periods, and parentheses",
    )
  }
  const parent =
    !parentPath || parentPath === "all" || parentPath === siteId
      ? siteId
      : assertSiteFolderPath(siteId, parentPath)
  const path = parent === siteId ? `${siteId}/${sanitized}` : `${parent}/${sanitized}`
  return { path: assertSiteFolderPath(siteId, path), name: sanitized, rewrittenSlash }
}

export function assertSiteFolderPath(siteId: string, path: string): string {
  if (!siteId || !/^[0-9a-fA-F]{24}$/.test(siteId)) {
    throw new Error("Invalid Site ID")
  }

  const normalized = normalizeFolderPath(path)

  if (!normalized || normalized === siteId) {
    return siteId
  }

  if (!normalized.startsWith(`${siteId}/`)) {
    throw new Error("Folder path must be under this site")
  }

  if (normalized.includes("..")) {
    throw new Error("Invalid folder path")
  }

  const segments = normalized.split("/")
  if (segments.length > MAX_DEPTH) {
    throw new Error("Folder nesting is too deep")
  }

  for (const segment of segments.slice(1)) {
    // Sanitize legacy/incoming segments that may still contain `/`-rewritten forms
    const { sanitized } = sanitizeFolderSegment(segment)
    if (sanitized !== segment) {
      throw new Error(
        "Folder names cannot contain '/'. Use hyphens for dates (e.g. 30-05-2025).",
      )
    }
    if (!SEGMENT_RE.test(segment) || segment === "." || segment === "..") {
      throw new Error(
        "Folder names may only contain letters, numbers, spaces, hyphens, underscores, periods, and parentheses",
      )
    }
  }

  return normalized
}

export function assertSiteAssetPublicId(siteId: string, publicId: string): string {
  const normalized = normalizeFolderPath(publicId)
  if (!normalized.startsWith(`${siteId}/`)) {
    throw new Error("Asset does not belong to this site")
  }
  if (normalized.includes("..")) {
    throw new Error("Invalid public_id")
  }
  return normalized
}

export function buildDefaultUploadFolder(siteId: string, selectedFolder: string | null): string {
  if (!selectedFolder || selectedFolder === "all" || selectedFolder === siteId) {
    return `${siteId}/uploads`
  }
  return assertSiteFolderPath(siteId, selectedFolder)
}

export function isDirectChildOfFolder(publicId: string, folderPath: string): boolean {
  const folder = getFolderFromPublicId(publicId)
  return folder === folderPath
}

export function isUnderFolder(publicId: string, folderPath: string): boolean {
  return publicId === folderPath || publicId.startsWith(`${folderPath}/`)
}
