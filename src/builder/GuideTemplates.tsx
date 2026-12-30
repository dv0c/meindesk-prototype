import { useEffect, useRef, useState } from "react"
import { Check, Eye } from "lucide-react"
import { guidePreset, presetsFor } from "./guidePresets"

export function GuideTemplates({
  kind,
  value,
  preview,
  apply,
}: {
  kind: string
  value: string
  preview: (name: string) => void
  apply: (name: string) => void
}) {
  const saved = guidePreset(kind, value)
  const [candidate, set] = useState("")
  const touch = useRef(false)
  const trying = useRef(false)
  useEffect(() => {
    const cancel = (e: KeyboardEvent) => {
      if (!trying.current || e.key !== "Escape") return
      e.preventDefault()
      e.stopPropagation()
      trying.current = false
      set("")
      preview("")
    }
    window.addEventListener("keydown", cancel, true)
    return () => {
      window.removeEventListener("keydown", cancel, true)
      if (trying.current) preview("")
    }
  }, [preview])
  function show(name: string) {
    trying.current = !!name
    set(name)
    preview(name)
  }
  function choose(name: string) {
    show("")
    if (saved !== name) apply(name)
  }
  if (!saved) return null
  return (
    <fieldset
      className="guide-presets"
      data-kind={kind}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show("")
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") show("")
      }}
    >
      <legend>Template</legend>
      <small aria-live="polite">
        {candidate ? (
          <>
            <Eye size={12} /> Preview · {candidate}
          </>
        ) : (
          "Hover to preview · Click to apply"
        )}
      </small>
      {presetsFor(kind).map((name) => (
        <button
          type="button"
          key={name}
          data-preview={name}
          data-search={kind === "GuideSearch" || undefined}
          data-trying={candidate === name || undefined}
          aria-pressed={saved === name}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") {
              touch.current = false
              show(name)
            }
          }}
          onPointerDown={(e) => {
            touch.current = e.pointerType === "touch"
          }}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible") && !touch.current) show(name)
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") show("")
          }}
          onClick={(e) => {
            if (touch.current && e.detail !== 0) {
              show(name)
              return
            }
            choose(name)
          }}
        >
          <span aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {name}
          {name === saved && <Check size={11} />}
        </button>
      ))}
      {candidate && touch.current && (
        <>
          <button type="button" onClick={() => show("")}>
            Cancel
          </button>
          <button type="button" onClick={() => choose(candidate)}>
            Apply
          </button>
        </>
      )}
    </fieldset>
  )
}
