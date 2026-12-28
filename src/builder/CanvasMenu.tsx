import { Search } from "lucide-react"
import { useState, useLayoutEffect, useRef } from "react"
import { createPortal } from "react-dom"
import "./canvas-menu.css"

export type CanvasCommand = [string, string, () => void]
export function CanvasMenu({
  x,
  y,
  title,
  commands,
  close,
}: {
  x: number
  y: number
  title: string
  commands: CanvasCommand[]
  close: () => void
}) {
  const [query, search] = useState("")
  const results = commands.filter(([label]) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    el.style.left = Math.max(6, Math.min(x, innerWidth - el.offsetWidth - 6)) + "px"
    el.style.top = Math.max(6, Math.min(y, innerHeight - el.offsetHeight - 6)) + "px"
    return () => el.close()
  }, [x, y])
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      className="canvas-actions"
      onCancel={close}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) {
          if (e.key === "Enter") e.currentTarget.querySelector("button")?.click()
          if (e.key !== "ArrowDown") return
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
          e.preventDefault()
          const buttons = Array.from(e.currentTarget.querySelectorAll("button"))
          const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
          if (!buttons.length) return
          buttons[
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? buttons.length - 1
                : (i + buttons.length + (e.key === "ArrowDown" ? 1 : -1)) % buttons.length
          ].focus()
        }
      }}
    >
      <label>
        <Search size={15} />
        <input
          aria-label="Search commands"
          placeholder="Type to search…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {(!results.length || title === "Canvas shortcuts") && (
        <strong>{results.length ? title : "No matching actions"}</strong>
      )}
      {title === "Canvas shortcuts" && (
        <div className="canvas-reference">
          {[
            ["Select / Hand", "V / H"],
            ["Pan", "Space + drag"],
            ["Insert text", "T"],
            ["Move / reorder", "Arrows"],
            ["Draw frame / stack", "F / S"],
            ["Grid / Masonry", "Shift G / M"],
            ["Image / Video", "Shift I / V"],
            ["Square / 15° rotation", "Shift"],
            ["Focus / Snapping", "Shift F / S"],
            ["Large nudge", "Shift + Arrows"],
            ["Resize", "Alt + Arrows"],
            ["Lock drag axis", "Shift"],
            ["Ignore guides", "Alt"],
            ["Zoom", "Ctrl/⌘ + / −"],
            ["Search layers", "Ctrl/⌘ F"],
            ["Undo / Redo", "Ctrl/⌘ (Shift) Z"],
            ["Cancel drag", "Esc"],
          ].map(([label, key]) => (
            <div key={label}>
              {label}
              <kbd>{key}</kbd>
            </div>
          ))}
        </div>
      )}
      {results.map(([label, key, run]) => (
        <button
          type="button"
          key={label}
          data-command={label}
          onClick={() => {
            ref.current?.close()
            close()
            run()
          }}
        >
          {label}
          <kbd>{key}</kbd>
        </button>
      ))}
    </dialog>,
    document.body,
  )
}
