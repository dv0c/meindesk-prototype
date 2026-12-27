import { strToU8, zipSync, type Zippable } from "fflate"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { pathOf, type Library } from "./model"
import { PreviewCart } from "./Shop"
import { Sheet } from "./view"

async function bytes(url: string) {
  const response = await fetch(url)
  if (!response.ok || response.headers.get("content-type")?.includes("text/html"))
    throw Error("Could not load " + url)
  return new Uint8Array(await response.arrayBuffer())
}
function escapeHTML(s: string) {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;")
}
export async function exportSite(input: Library, progress: (s: string) => void) {
  progress("Preparing site…")
  const docs = structuredClone(input)
  for (const d of Object.values(docs)) {
    delete d.data.file
    delete d.data.motionPresets
    delete d.data.componentPreview
  }
  const pages = Object.values(docs).filter((d) => pathOf(d, docs))
  const files = Object.fromEntries(
    pages.map((d, i) => [d.id, d.id === "home" ? "index.html" : "page-" + (i + 1) + ".html"]),
  )
  const paths = Object.fromEntries(pages.map((d) => [pathOf(d, docs), files[d.id]]))
  const [js, style] = await Promise.all(
    ["js", "css"].map((ext) => bytes("/article-editor/website." + ext)),
  )
  const pack: Zippable = { "website.js": js }
  const assets = new Map<string, string>()
  const collect = (url: string) => {
    if (url.includes("..")) return url
    if (!assets.has(url)) assets.set(url, "assets/" + assets.size + "-" + url.split("/").pop())
    return "./" + assets.get(url)
  }
  const local = /(^|["'(\s])\/(?:images|assets|fonts|api\/studio\/[\w-]+\/images)\/[\w.\/-]+/g
  const rewrite = (s: string) =>
    s.replace(local, (url, prefix) => prefix + collect(url.slice(prefix.length)))
  const data = rewrite(JSON.stringify(docs))
  const localDocs: Library = JSON.parse(data)
  pack["website.css"] = strToU8(
    "*{box-sizing:border-box}body{margin:0}button,input,textarea,select{font:inherit}" +
      rewrite(new TextDecoder().decode(style)),
  )
  for (const family of [
    "inter",
    "manrope",
    "roboto",
    "noto-sans",
    "noto-serif",
    "roboto-mono",
    "anton",
    "dm-serif-display",
    "space-grotesk",
  ]) {
    collect(
      "/assets/" +
        (["anton", "dm-serif-display", "space-grotesk"].includes(family)
          ? "editions"
          : "builder-fonts") +
        "/" +
        family +
        "-LICENSE.txt",
    )
  }
  const queue = [...assets]
  let count = 0
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (queue.length) {
        const [url, file] = queue.shift()!
        pack[file] = await bytes(url)
        progress("Packing assets · " + ++count + " / " + assets.size)
      }
    }),
  )
  pack["site-data.js"] = strToU8(
    "window.website=" + JSON.stringify({ docs: localDocs, files, paths }),
  )
  for (const page of pages) {
    progress("Rendering " + page.title)
    const container = document.createElement("div")
    const root = createRoot(container)
    try {
      flushSync(() =>
        root.render(
          <PreviewCart>
            <Sheet siteId="export" preview docs={localDocs} page={localDocs[page.id]} />
          </PreviewCart>,
        ),
      )
      for (const a of container.querySelectorAll("a[href]")) {
        const url = a.getAttribute("href")!
        const [path] = url.split(/[?#]/)
        if (Object.hasOwn(paths, path)) a.setAttribute("href", paths[path] + url.slice(path.length))
      }
      pack[files[page.id]] = strToU8(
        `<!doctype html><html lang="${escapeHTML(docs.site.data.language || "en")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHTML(page.data.seoTitle || page.title)}</title><meta name="description" content="${escapeHTML(page.data.description || "")}"><link rel="stylesheet" href="website.css"></head><body data-page="${escapeHTML(page.id)}"><div id="site">${container.innerHTML}</div><script src="site-data.js"></script><script src="website.js"></script></body></html>`,
      )
    } finally {
      root.unmount()
    }
  }
  pack["README.txt"] = strToU8(
    "Extract the entire folder and open index.html or serve it on a static host. Includes draft content. External media and embeds require internet. Custom React integrations require the SDK. Forms and checkout are preview only.\n\n" +
      Object.entries(paths)
        .map(([path, file]) => path + " → " + file)
        .join("\n"),
  )
  progress("Creating archive…")
  return new Blob([new Uint8Array(zipSync(pack, { level: 1 }))], { type: "application/zip" })
}
