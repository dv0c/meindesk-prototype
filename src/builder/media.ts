export type MediaItem = {
  folder?: string | null
  id: string
  name: string
  alt: string
  caption: string
  mime: string
  size: number
  date: string
  src: string
}
export type MediaLibrary = {
  folders: string[]
  items: MediaItem[]
  used: number
  limit: number
  plan: string
  owner: boolean
}
export const mediaTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "video/mp4",
  "video/webm",
]
export const fileLimit = 4_000_000
export function fileSize(bytes: number) {
  return bytes < 1000
    ? bytes + " B"
    : bytes < 1e6
      ? Number((bytes / 1000).toFixed(1)) + " KB"
      : Number((bytes / 1e6).toFixed(2)) + " MB"
}
export const mediaURL = (siteId: string, id: string) => "/api/studio/" + siteId + "/images/" + id
