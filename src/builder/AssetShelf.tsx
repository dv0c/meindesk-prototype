import { useRef, useLayoutEffect, useState, useEffect, type DragEvent } from "react"
import { createPortal } from "react-dom"
import { ChevronDown } from "lucide-react"
import type { library } from "./BlockLibrary"
import { Sheet } from "./view"
import type { Doc, Library } from "./model"
import "./asset-shelf.css"

type Entry = ReturnType<typeof library>[number]
type Site = { docs: Library; page: Doc; siteId: string; width: number }
function LiveSample({ entry, site }: { entry: Entry; site: Site }) {
  const [block] = useState(() => entry.make())
  const frame = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = frame.current!
    const content = box.firstElementChild as HTMLElement
    function fit() {
      const scale = Math.min(
        1,
        box.clientWidth / content.offsetWidth,
        box.clientHeight / Math.max(1, content.offsetHeight),
      )
      content.style.transform = "scale(" + scale + ")"
    }
    const observer = new ResizeObserver(fit)
    observer.observe(content)
    observer.observe(box)
    fit()
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={frame} className="asset-live" inert>
      <div style={{ width: site.width }}>
        <Sheet
          siteId={site.siteId}
          docs={site.docs}
          page={site.page}
          isolatedBlock={block}
          preview
        />
      </div>
    </div>
  )
}
export function AssetShelf({
  start,
  site,
  items,
  add,
  drag,
}: {
  site: Site
  start: (e: React.PointerEvent, item: Entry) => void
  items: Entry[]
  add: (item: Entry) => void
  drag: (e: DragEvent<HTMLButtonElement>, id: string) => void
}) {
  const [active, show] = useState<{ item: Entry; left: number; top: number }>()
  useEffect(() => {
    if (!active) return
    const clear = () => show(undefined)
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") clear()
    }
    window.addEventListener("keydown", key)
    window.addEventListener("scroll", clear, true)
    window.addEventListener("resize", clear)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("scroll", clear, true)
      window.removeEventListener("resize", clear)
    }
  }, [active])
  function preview(item: Entry, el: HTMLElement) {
    const r = el.getBoundingClientRect()
    const left = el.closest(".ms-left")!.getBoundingClientRect().right + 10
    show({
      item,
      left: Math.max(8, Math.min(innerWidth - 338, left)),
      top: Math.max(
        8,
        Math.min(innerHeight - 290, left + 330 > innerWidth ? r.top - 282 : r.top - 12),
      ),
    })
  }
  const groups = new Map<string, Entry[]>()
  for (const item of items) {
    if (!groups.has(item.group)) groups.set(item.group, [])
    groups.get(item.group)!.push(item)
  }
  const entry = active?.item
  return (
    <div className="asset-shelf">
      <p className="asset-help">{items.length ? "Click a block to add it, or drag it onto the canvas." : "No matching blocks. Try a shorter search."}</p>
      {Array.from(groups, ([group, entries]) => (
        <details open key={group}>
          <summary>
            <ChevronDown size={13} />
            {group}
            <small>{entries.length}</small>
          </summary>
          <div>
            {entries.map((item) => (
              <button
                type="button"
                key={item.key}
                draggable
                onPointerDown={(e) => {
                  if (e.pointerType === "mouse" && e.button === 0) {
                    show(undefined)
                    start(e, item)
                  }
                }}
                onMouseEnter={(e) => preview(item, e.currentTarget)}
                onMouseLeave={() => show(undefined)}
                onFocus={(e) => preview(item, e.currentTarget)}
                onBlur={() => show(undefined)}
                onDragStart={(e) => {
                  show(undefined)
                  drag(e, "new:" + item.key)
                }}
                onClick={() => {
                  show(undefined)
                  add(item)
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </details>
      ))}
      {active &&
        entry &&
        createPortal(
          <aside className="asset-peek" aria-hidden>
            <div style={{ left: active.left, top: active.top }}>
              <LiveSample key={entry.key} entry={entry} site={site} />
              <strong>{entry.label}</strong>
              <small>{entry.group} · Click to insert or drag to canvas</small>
            </div>
          </aside>,
          document.body,
        )}
    </div>
  )
}
