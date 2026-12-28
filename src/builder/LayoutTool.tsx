import * as Menu from "@radix-ui/react-dropdown-menu"
import {
  SquareDashed,
  Columns2,
  Grid2X2,
  PanelsLeftBottom,
  Image,
  Video,
  RotateCw,
} from "lucide-react"
import { useState, type PointerEvent as Pointer } from "react"
import { makeBlock } from "./starters"
import { find, type Block } from "./model"
import "./layout-tool.css"

const options = [
  ["Frame", "F", SquareDashed],
  ["Stack", "S", Columns2],
  ["Grid", "⇧G", Grid2X2],
  ["Masonry", "⇧M", PanelsLeftBottom],
  ["Image", "⇧I", Image],
  ["Video", "⇧V", Video],
] as const
export type Tool = (typeof options)[number][0]
export function layoutKey(k: string, shift: boolean) {
  return options.find(([, key]) => key === (shift ? "⇧" : "") + k.toUpperCase())?.[0]
}
export function LayoutTool({ tool, choose }: { tool?: Tool; choose: (t: Tool) => void }) {
  const Icon = options.find(([label]) => label === tool)?.[2] || SquareDashed
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        title="Layout"
        aria-label="Layout"
        aria-pressed={!!tool}
        className="layout-trigger"
      >
        <Icon />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className="layout-picker"
          align="start"
          sideOffset={10}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {options.map(([label, shortcut, Glyph]) => (
            <Menu.Item key={label} onSelect={() => choose(label)}>
              <Glyph size={15} />
              {label}
              <kbd>{shortcut}</kbd>
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
function gesture(move: (e: PointerEvent) => void, finish: (ok: boolean) => void) {
  function key(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation()
      end(e)
    }
  }
  function end(e: Event) {
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", end)
    window.removeEventListener("pointercancel", end)
    window.removeEventListener("blur", end)
    window.removeEventListener("keydown", key, true)
    if (e.type === "pointerup") {
      move(e as PointerEvent)
      const stop = (event: Event) => {
        event.preventDefault()
        event.stopPropagation()
      }
      window.addEventListener("click", stop, true)
      setTimeout(() => window.removeEventListener("click", stop, true), 0)
    }
    finish(e.type === "pointerup")
  }
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", end)
  window.addEventListener("pointercancel", end)
  window.addEventListener("blur", end)
  window.addEventListener("keydown", key, true)
}
// CSS rotate accumulates through nested frames. Convert the drawn center back
// into the containing block's coordinates before applying the inverse angle.
function ancestorAngle(node: HTMLElement | null) {
  let angle = 0
  for (let el = node; el && !el.classList.contains("ms-sheet"); el = el.parentElement) {
    angle += parseFloat(getComputedStyle(el).rotate) || 0
  }
  return angle
}

export function drawLayout(
  e: Pointer,
  tool: Tool,
  sheet: HTMLElement,
  nodes: Block[],
  factor: number,
  place: (block?: Block, parent?: string) => void,
) {
  e.preventDefault()
  e.stopPropagation()
  const canvas = e.currentTarget as HTMLElement
  const viewport = canvas.getBoundingClientRect()
  const root = sheet.querySelector<HTMLElement>(".md-site")!
  let host = (e.target as Element).closest<HTMLElement>("[data-layer]")
  while (host) {
    const item = find(nodes, host.dataset.layer!)
    if (item && ["Stack", "Grid", "Section"].includes(item.type)) break
    host = host.parentElement?.closest<HTMLElement>("[data-layer]") || null
  }
  const container = host || root
  const r = container.getBoundingClientRect()
  const x = e.clientX,
    y = e.clientY
  const preview = document.createElement("div")
  preview.className = "layout-drawing"
  canvas.append(preview)
  container.setAttribute("data-drawing-parent", "")
  let w = 0,
    h = 0,
    left = 0,
    top = 0
  gesture(
    (ev) => {
      const dx = ev.clientX - x,
        dy = ev.clientY - y
      w = Math.round(Math.abs(dx) / factor)
      h = ev.shiftKey ? w : Math.round(Math.abs(dy) / factor)
      left = x - (dx < 0 ? w * factor : 0)
      top = y - (dy < 0 ? h * factor : 0)
      Object.assign(preview.style, {
        left: left - viewport.left + "px",
        top: top - viewport.top + "px",
        width: w * factor + "px",
        height: h * factor + "px",
      })
      preview.dataset.size = w + " × " + h
    },
    (ok) => {
      preview.remove()
      container.removeAttribute("data-drawing-parent")
      if (!ok || w < 4 || h < 4) {
        place()
        return
      }
      const b = makeBlock(tool === "Frame" || tool === "Masonry" ? "Stack" : tool)
      b.name = tool
      b.children = []
      const angle = ancestorAngle(container)
      const dx = (left - r.left - r.width / 2) / factor + w / 2
      const dy = (top - r.top - r.height / 2) / factor + h / 2
      const local = new DOMMatrix().rotate(-angle).transformPoint({ x: dx, y: dy })
      b.styles.desktop = {
        ...(angle ? { rotate: -angle + "deg" } : {}),
        position: "absolute",
        left:
          Math.round(
            local.x + (container.offsetWidth - w) / 2 - container.clientLeft + container.scrollLeft,
          ) + "px",
        top:
          Math.round(
            local.y + (container.offsetHeight - h) / 2 - container.clientTop + container.scrollTop,
          ) + "px",
        width: w + "px",
        height: h + "px",
        ...(!["Image", "Video"].includes(tool) ? { background: "#badcff" } : {}),
        ...(tool === "Frame"
          ? { display: "block" }
          : tool === "Masonry"
            ? { display: "block", columnCount: "3", columnGap: "16px" }
            : tool === "Grid"
              ? { display: "grid", gridTemplateColumns: "repeat(2, 1fr)" }
              : {}),
      }
      place(b, host?.dataset.layer)
    },
  )
}
export function Rotation({
  el,
  angle,
  commit,
}: {
  el: HTMLElement
  angle: number
  commit: (deg: string) => void
}) {
  const [live, set] = useState<number>()
  const inherited = ancestorAngle(el.parentElement)
  const r = el.getBoundingClientRect(),
    canvas = el.closest(".ms-canvas")!.getBoundingClientRect()
  const scale =
    el.closest(".ms-sheet")!.getBoundingClientRect().width /
    (el.closest(".ms-sheet") as HTMLElement).offsetWidth
  const cx = r.x + r.width / 2,
    cy = r.y + r.height / 2
  const w = el.offsetWidth * scale,
    h = el.offsetHeight * scale
  function start(e: Pointer) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const rad = (x: number, y: number) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI
    const initial = rad(e.clientX, e.clientY),
      old = el.style.rotate
    let next = angle
    gesture(
      (ev) => {
        const step = ev.shiftKey ? 15 : 1
        next = Math.round((angle + rad(ev.clientX, ev.clientY) - initial) / step) * step
        next = ((((next + 540) % 360) + 360) % 360) - 180
        el.style.rotate = next + "deg"
        set(next)
      },
      (ok) => {
        el.style.rotate = old
        set(undefined)
        if (ok && next !== angle) commit(next + "deg")
      },
    )
  }
  return (
    <div
      className="layout-rotation"
      style={{
        width: w,
        height: h,
        left: cx - canvas.x - w / 2,
        top: cy - canvas.y - h / 2,
        transform: "rotate(" + (inherited + (live ?? angle)) + "deg)",
      }}
    >
      <button
        type="button"
        aria-label="Rotate layer"
        title="Rotate · Shift for 15°"
        onPointerDown={start}
      >
        <RotateCw size={13} />
      </button>
      {live !== undefined && <span>{live}°</span>}
    </div>
  )
}
