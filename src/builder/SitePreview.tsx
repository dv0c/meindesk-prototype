import { BuilderSelect } from "./BuilderSelect"
import { useLayoutEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Download,
  RotateCw,
  Globe,
} from "lucide-react"
import { pathOf, type Library } from "./model"
import { PreviewCart } from "./Shop"
import { Sheet } from "./view"

export default function SitePreview({
  docs,
  start,
  siteId,
  width,
  close,
  release,
  exportPage,
}: {
  docs: Library
  start: string
  siteId: string
  width: number
  close: () => void
  release: boolean
  exportPage: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, progress] = useState("")
  const [error, fail] = useState("")
  async function archive() {
    fail("")
    progress("Preparing…")
    try {
      const { exportSite } = await import("./siteExport")
      const blob = await exportSite(docs, progress)
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = "website.zip"
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 60000)
      dialog.current?.close()
    } catch (e) {
      fail(e instanceof Error ? e.message : "Export failed")
    } finally {
      progress("")
    }
  }
  const [trail, remember] = useState([start])
  const [at, step] = useState(0)
  const [size, resize] = useState(width)
  const [available, measure] = useState(0)
  const [version, refresh] = useState(0)
  const outer = useRef<HTMLDivElement>(null)
  const id = trail[at]
  const page = docs[id] || docs.home
  const pages = Object.values(docs).filter((d) => d.id === start || pathOf(d, docs))
  useLayoutEffect(() => {
    const el = outer.current!
    const observer = new ResizeObserver(() => measure(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const zoom = available && size ? Math.min(1, available / size) : 1
  function go(next: string) {
    if (!docs[next] || id === next) return
    remember([...trail.slice(0, at + 1), next])
    step(at + 1)
  }
  return (
    <PreviewCart>
      <div className="ms ms-preview pv">
        <header className="pv-bar">
          <button className="pv-back" onClick={close} title="Return (Esc)">
            <ArrowLeft />
            <span>{release ? "Back to publish" : "Back to editor"}</span>
          </button>
          <div className="pv-route">
            <button aria-label="Previous page" disabled={!at} onClick={() => step(at - 1)}>
              <ChevronLeft />
            </button>
            <button
              aria-label="Next page"
              disabled={at === trail.length - 1}
              onClick={() => step(at + 1)}
            >
              <ChevronRight />
            </button>
            <button aria-label="Refresh preview" onClick={() => refresh(version + 1)}>
              <RotateCw />
            </button>
            <label>
              <Globe />
              <BuilderSelect
                aria-label="Preview page"
                value={page.id}
                onChange={(e) => go(e.target.value)}
              >
                {pages.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} · {pathOf(d, docs) || d.kind}
                  </option>
                ))}
              </BuilderSelect>
            </label>
          </div>
          <div className="pv-size">
            {[Maximize2, Monitor, Tablet, Smartphone].map((Icon, i) => {
              const px = [0, 1200, 900, 390][i]
              return (
                <button
                  key={px}
                  aria-pressed={size === px}
                  title={["Fit window", "Desktop", "Tablet", "Phone"][i]}
                  onClick={() => resize(px)}
                >
                  <Icon />
                </button>
              )
            })}
          </div>
          <label className="pv-width">
            <input
              key={size}
              type="number"
              aria-label="Viewport width"
              min="280"
              max="2560"
              placeholder={String(available)}
              defaultValue={size || ""}
              onBlur={(e) => {
                const val = e.target.value
                  ? Math.max(280, Math.min(2560, Math.round(Number(e.target.value))))
                  : 0
                e.target.value = val ? String(val) : ""
                resize(val)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur()
              }}
            />
            px
          </label>
          <button
            title="Export site"
            aria-label="Export site"
            onClick={() => dialog.current?.showModal()}
          >
            <Download />
          </button>
        </header>
        <dialog
          ref={dialog}
          className="pv-export"
          aria-label="Export site"
          onKeyDown={(e) => e.stopPropagation()}
        >
          <h2>Export site</h2>
          <p>
            {pages.length} pages · {release ? "Release" : "Draft"} content included
          </p>
          <button disabled={!!status} onClick={archive}>
            <Download size={18} /> {status || "Download website ZIP"}
          </button>
          <p>
            HTML, styles, local media, fonts and animations. External embeds need internet. Forms
            and checkout run in preview mode. Custom components require the SDK.
          </p>
          <button disabled={!!status} onClick={exportPage}>
            Current page · HTML snapshot
          </button>
          {error && <p role="alert">{error}</p>}
          <button onClick={() => dialog.current?.close()}>Close</button>
        </dialog>
        <div className="pv-stage">
          <div className="pv-space" ref={outer}>
            <div className="pv-frame" key={id + version} style={{ width: size || "100%", zoom }}>
              <Sheet preview docs={docs} siteId={siteId} page={page} open={go} />
            </div>
          </div>
        </div>
        <footer className="pv-footer">
          <b>{release ? "Release preview" : "Draft preview"}</b>
          <span>{pathOf(page, docs) || page.title}</span>
          <span>
            {size || available} px · {Math.round(zoom * 100)}%
          </span>
        </footer>
      </div>
    </PreviewCart>
  )
}
