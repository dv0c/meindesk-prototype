import { verifyMobileNav, type NavCheck } from "./agentNavigation"
import { siteWidths } from "./responsiveSite"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { Sheet } from "./view"
import { PreviewCart } from "./Shop"
import { devices, inspectLayout, type Device, type Finding } from "./agentLayout"
import type { Library } from "./model"

export async function checkPreview(
  docs: Library,
  pages: string[],
  siteId: string,
  signal: AbortSignal,
  pendingWidgetSources: readonly string[] = [],
  navigation?: NavCheck,
) {
  const results: Finding[] = []
  await Promise.all(
    (Object.keys(devices) as Device[]).map(async (device) => {
      const [width, height] = devices[device]
      const iframe = document.createElement("iframe")
      iframe.inert = true
      iframe.setAttribute("aria-hidden", "true")
      iframe.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px;opacity:0;pointer-events:none;border:0;max-width:none`
      document.body.append(iframe)
      const doc = iframe.contentDocument!
      const root = createRoot(doc.body.appendChild(doc.createElement("div")))
      try {
        for (const style of document.head.querySelectorAll('style,link[rel="stylesheet"]'))
          doc.head.append(style.cloneNode(true))
        const reset = doc.createElement("style")
        reset.textContent =
          "body{margin:0}.pv-frame{height:100vh;contain:paint;overflow:clip}.pv-scroll{height:100%;overflow:auto;scrollbar-width:none}*{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}"
        doc.head.append(reset)
        for (const id of pages) {
          signal.throwIfAborted()
          flushSync(() =>
            root.render(
              <div className="pv-frame" key={id}>
                <div className="pv-scroll">
                  <PreviewCart>
                    <Sheet
                      pendingWidgetSources={pendingWidgetSources}
                      preview
                      siteId={siteId}
                      docs={docs}
                      page={docs[id]}
                      open={() => {}}
                    />
                  </PreviewCart>
                </div>
              </div>,
            ),
          )
          const frame = doc.querySelector<HTMLElement>(".pv-scroll")
          if (!frame?.querySelector(".md-site")) throw Error("Preview render failed.")
          const ready = async () => {
            await Promise.all(
              Array.from(doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'), (link) =>
                link.sheet
                  ? undefined
                  : new Promise<void>((resolve, reject) => {
                      link.onload = () => resolve()
                      link.onerror = () => reject(Error("Preview stylesheet unavailable."))
                    }),
              ),
            )
            frame.getBoundingClientRect()
            await Promise.all([
              doc.fonts.ready,
              ...Array.from(doc.images)
                .filter((image) => image.loading !== "lazy" && !image.complete)
                .map((image) => image.decode().catch(() => undefined)),
            ])
            await new Promise((resolve) => setTimeout(resolve, 80))
          }
          let timer: ReturnType<typeof setTimeout> | undefined
          try {
            await Promise.race([
              ready(),
              new Promise<never>((_, reject) => {
                timer = setTimeout(() => reject(Error("Preview timed out.")), 5000)
              }),
            ])
          } finally {
            clearTimeout(timer)
          }
          signal.throwIfAborted()
          if (navigation)
            verifyMobileNav(frame, navigation, width < siteWidths(docs.site.data)[1], docs[id].title)
          results.push(...inspectLayout(frame, id, device))
        }
      } finally {
        root.unmount()
        iframe.remove()
      }
    }),
  )
  return results
}
