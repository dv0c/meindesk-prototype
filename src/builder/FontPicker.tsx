import { createPortal } from "react-dom"
import { useState, useRef } from "react"
import { Check, ChevronDown, Search, X } from "lucide-react"
import "./font-picker.css"

const fonts = [
  [
    "Sans",
    "Inter",
    "Manrope",
    "Roboto",
    "Noto Sans",
    "Space Grotesk",
    "Arial",
    "Verdana",
    "Trebuchet MS",
  ],
  ["Serif", "Noto Serif", "DM Serif Display", "Georgia", "Times New Roman"],
  ["Display", "Anton", "Impact"],
  ["Mono", "Roboto Mono", "Courier New"],
]
export function FontPicker({
  value,
  set,
  label = "Font family",
}: {
  value: string
  set: (v: string) => void
  label?: string
}) {
  const [shown, show] = useState(false)
  const ref = useRef<HTMLDialogElement>(null)
  const [query, search] = useState(""),
    [category, filter] = useState("All"),
    [sample, type] = useState("")
  const current = (value || "Inherit").split(",")[0].replace(/['"]/g, "")
  const list = fonts.flatMap(([group, ...names]) =>
    names
      .filter(
        (name) =>
          (category === "All" || category === group) &&
          name.toLowerCase().includes(query.trim().toLowerCase()),
      )
      .map((name) => ({ name, group })),
  )
  return (
    <div className="font-control">
      <button
        type="button"
        className="font-open"
        aria-label={label}
        onClick={() => {
          search("")
          filter("All")
          show(true)
        }}
      >
        <span>{label}</span>
        <b style={{ fontFamily: value }}>{current}</b>
        <ChevronDown size={14} />
      </button>
      {shown &&
        createPortal(
          <dialog
            ref={(el) => {
              ref.current = el
              if (el && !el.open) el.showModal()
            }}
            onClose={() => show(false)}
            className="font-library"
            aria-label="Font library"
            onKeyDown={(e) => e.stopPropagation()}
            onCancel={(e) => e.stopPropagation()}
          >
            <header>
              <strong>
                Font library <small>{list.length} families</small>
              </strong>
              <button type="button" aria-label="Close fonts" onClick={() => ref.current?.close()}>
                <X />
              </button>
            </header>
            <div className="font-tools">
              <label>
                <Search size={16} />
                <input
                  autoFocus
                  aria-label="Search fonts"
                  placeholder="Search families"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <input
                aria-label="Preview text"
                placeholder="Preview text · Δοκίμασε ελληνικά"
                value={sample}
                onChange={(e) => type(e.target.value)}
              />
            </div>
            <nav>
              {["All", ...fonts.map((f) => f[0])].map((g) => (
                <button
                  type="button"
                  key={g}
                  aria-pressed={category === g}
                  onClick={() => filter(g)}
                >
                  {g}
                </button>
              ))}
            </nav>
            <article>
              {list.map(({ name, group }) => {
                const family =
                  name +
                  ", " +
                  (group === "Serif" ? "serif" : group === "Mono" ? "monospace" : "sans-serif")
                return (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={name === current}
                    onClick={() => {
                      set(family)
                      ref.current?.close()
                    }}
                  >
                    <small>
                      {name} · {group}
                      {name === current && <Check size={14} />}
                    </small>
                    <span style={{ fontFamily: family }}>{sample || "Good design. Καλημέρα"}</span>
                  </button>
                )
              })}
              {!list.length && <p>No matching fonts</p>}
            </article>
            <footer>
              <input
                aria-label="Custom font family"
                placeholder="Custom CSS font stack"
                key={value}
                defaultValue={value}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    set(e.currentTarget.value)
                    ref.current?.close()
                  }
                }}
              />
              <button
                type="button"
                onClick={(e) => {
                  set((e.currentTarget.previousElementSibling as HTMLInputElement).value)
                  ref.current?.close()
                }}
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => {
                  set("")
                  ref.current?.close()
                }}
              >
                Reset
              </button>
            </footer>
          </dialog>,
          document.body,
        )}
    </div>
  )
}
