import { BuilderSelect } from "./BuilderSelect"
import { useLayoutEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Maximize2,
  Download,
  RotateCw,
  Globe,
} from "lucide-react"
import { pathOf, type Library } from "./model"
import { PreviewCart } from "./Shop"
import Reader from "@/app/prototype/docs/Reader"
import { Sheet } from "./view"

export default function SitePreview({
  docs,
  start,
  siteId,
  width,
  close,
  release,
  exportPage,
  invite,
  publish,
}: {
  docs: Library
  start: string
  siteId: string
  width: number
  close: () => void
  release: boolean
  exportPage: () => void
  invite?: () => void
  publish?: () => void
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
  const [height, setHeight] = useState(0)
  const [space, setSpace] = useState(0)
  const [available, measure] = useState(0)
  const [version, refresh] = useState(0)
  const outer = useRef<HTMLDivElement>(null)
  const id = trail[at]
  const page = docs[id] || docs.home
  const pages = Object.values(docs).filter((d) => d.id === start || pathOf(d, docs))
  useLayoutEffect(() => {
    const el = outer.current!
    measure(el.clientWidth)
    setSpace(el.clientHeight)
    const observer = new ResizeObserver(() => {
      measure(el.clientWidth)
      setSpace(el.clientHeight)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const zoom = Math.min(
    1,
    available && size ? available / size : 1,
    space && height ? space / height : 1,
  )
  const h = height || Math.round(space / zoom)
  function drag(e: React.PointerEvent, dir: number) {
    e.currentTarget.setPointerCapture(e.pointerId)
    const startX = e.clientX,
      startY = e.clientY
    const move = (ev: PointerEvent) =>
      dir
        ? resize(
            Math.max(
              280,
              Math.min(
                3840,
                Math.round((size || available) + (dir * 2 * (ev.clientX - startX)) / zoom),
              ),
            ),
          )
        : setHeight(Math.max(160, Math.min(4096, Math.round(h + (ev.clientY - startY) / zoom))))
    window.addEventListener("pointermove", move)
    e.currentTarget.addEventListener(
      "lostpointercapture",
      () => window.removeEventListener("pointermove", move),
      { once: true },
    )
  }
  const frame = useRef<HTMLDivElement>(null)
  function scrollToStart() {
    frame.current?.scrollTo({ top: 0, left: 0, behavior: "instant" })
    outer.current?.scrollTo({ top: 0, left: 0, behavior: "instant" })
  }
  useLayoutEffect(scrollToStart, [id])
  function go(next: string) {
    if (!docs[next]) return
    if (id === next) return scrollToStart()
    remember([...trail.slice(0, at + 1), next])
    step(at + 1)
  }
  return (
    <PreviewCart>
      <div className="ms ms-preview pv">
        <header className="pv-bar">
          <button className="pv-back" onClick={close} title="Return (Esc)">
            <ArrowLeft />
            <span>{release ? "Back to publish" : "Back"}</span>
          </button>
          <button title="Refresh preview" onClick={() => refresh(version + 1)}>
            <RotateCw />
          </button>
          <button
            title="Fit window"
            onClick={() => {
              resize(0)
              setHeight(0)
            }}
          >
            <Maximize2 />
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
          <div className="pv-dims">
            <BuilderSelect
              aria-label="Device"
              value={!size ? "0" : size < 810 ? "352" : size < 1200 ? "900" : "1200"}
              onChange={(e) => resize(Number(e.target.value))}
            >
              <option value="1200">Desktop</option>
              <option value="900">Tablet</option>
              <option value="352">Phone</option>
              <option value="0">Fit</option>
            </BuilderSelect>
            {["W", "H"].map((axis, i) => (
              <label key={axis}>
                <input
                  type="number"
                  key={i ? h : size || available}
                  aria-label={i ? "Viewport height" : "Viewport width"}
                  defaultValue={i ? h : size || available}
                  onBlur={(e) => {
                    const v = Math.max(
                      i ? 160 : 280,
                      Math.min(i ? 4096 : 3840, Math.round(Number(e.target.value))),
                    )
                    e.target.value = String(v)
                    if (i) setHeight(v)
                    else resize(v)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur()
                  }}
                />
                {axis}
              </label>
            ))}
          </div>
          <button title="Replay preview" onClick={() => refresh(version + 1)}>
            <Play />
          </button>
          {invite && (
            <button className="pv-invite" onClick={invite}>
              Invite
            </button>
          )}
          {publish && (
            <button className="pv-publish" onClick={publish}>
              Publish
            </button>
          )}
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
            <div
              className="pv-bounds"
              style={{ width: (size || available) * zoom, height: h * zoom }}
            >
              {[-1, 1, 0].map((dir) => (
                <div
                  key={dir}
                  className={"pv-grip grip" + dir}
                  onPointerDown={(e) => drag(e, dir)}
                />
              ))}
              <div
                className="pv-frame"
                key={id + version}
                style={{ width: size || available, height: h, zoom }}
              >
                <div className="pv-scroll" ref={frame}>
                  {page.data.apiDocs==="yes"?<Reader docs={docs} pageId={page.id} id={siteId}/>:<Sheet preview docs={docs} siteId={siteId} page={page} open={go} />}
                </div>
              </div>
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
