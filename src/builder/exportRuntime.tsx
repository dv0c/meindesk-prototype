import { createRoot } from "react-dom/client"
import { Sheet } from "./view"
import { PreviewCart } from "./Shop"
import type { Library } from "./model"

const { docs, files } = (
  window as unknown as { website: { docs: Library; files: Record<string, string> } }
).website
const page = docs[document.body.dataset.page!]
createRoot(document.getElementById("site")!).render(
  <PreviewCart>
    <Sheet
      siteId="export"
      docs={docs}
      page={page}
      open={(id) => {
        if (files[id]) location.assign(files[id])
      }}
    />
  </PreviewCart>,
)

const paths = (window as unknown as { website: { paths: Record<string, string> } }).website.paths
function links() {
  for (const link of document.querySelectorAll("a[href^='/']")) {
    const url = link.getAttribute("href")!
    const [path] = url.split(/[?#]/)
    if (Object.hasOwn(paths, path)) link.setAttribute("href", paths[path] + url.slice(path.length))
  }
}
new MutationObserver(links).observe(document.getElementById("site")!, {
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: ["href"],
})
links()
