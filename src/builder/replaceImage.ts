import { request } from "./useWorkspace"
import { fileLimit } from "./media"

export function replacementFor(endpoint: string, source: string) {
  const site = endpoint.match(/^\/api\/team\/([a-f0-9]{24})\/studio$/)?.[1]
  const url = new URL(
    source,
    typeof location === "undefined" ? "http://localhost" : location.origin,
  )
  const match = url.pathname.match(/^\/api\/studio\/([a-f0-9]{24})\/images\/([a-f0-9]{24})$/)
  if (
    typeof location === "undefined" ||
    url.origin !== location.origin ||
    !site ||
    match?.[1] !== site
  )
    return
  return async (file: File, version: string) => {
    if (file.size > fileLimit) throw Error("Reduce the dimensions or quality to stay below 4 MB.")
    const data = new FormData()
    data.append("file", file)
    data.append("replace", match[2])
    data.append("version", version)
    await request(endpoint, data)
    window.dispatchEvent(new Event("bucket-changed"))
    // Evict the previous decoded image in both the editor and its parent without changing the saved URL.
    const docs = [
      document,
      ...Array.from(
        document.querySelectorAll<HTMLIFrameElement>('iframe[title="Article editor"]'),
        (frame) => frame.contentDocument,
      ),
    ]
    const images = docs
      .flatMap((doc) => Array.from(doc?.images || []))
      .filter((img) => img.src === url.href)
    for (const img of images) img.removeAttribute("src")
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    for (const img of images)
      if (img.isConnected && !img.hasAttribute("src")) img.setAttribute("src", source)
  }
}
