"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { Ellipsis, Trash2, AlertCircle, X } from "lucide-react"
import "./action-menu.css"

// Native popovers stay above scrolling tables and support Escape and outside dismissal.
export function ActionMenu({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  function items() {
    return Array.from(
      menu.current?.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]") || [],
    )
  }
  useEffect(() => {
    const panel = menu.current!
    const position = () => {
      if (!panel.matches(":popover-open") || !trigger.current) return
      const r = trigger.current.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) {
        panel.hidePopover()
        return
      }
      const top =
        r.bottom + 6 + panel.offsetHeight <= innerHeight - 8
          ? r.bottom + 6
          : r.top - panel.offsetHeight - 6
      panel.style.top = Math.max(8, top) + "px"
      panel.style.left =
        Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8, r.right - panel.offsetWidth)) +
        "px"
    }
    function stopTracking() {
      window.removeEventListener("resize", position)
      window.removeEventListener("scroll", position, true)
    }
    function toggle() {
      if (!panel.matches(":popover-open")) return stopTracking()
      position()
      items()[0]?.focus({ preventScroll: true })
      window.addEventListener("resize", position)
      window.addEventListener("scroll", position, true)
    }
    panel.addEventListener("toggle", toggle)
    return () => {
      panel.removeEventListener("toggle", toggle)
      stopTracking()
    }
  }, [])
  return (
    <>
      <button
        className="act-trigger"
        type="button"
        ref={trigger}
        popoverTarget={id}
        aria-label={label}
        title={label}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            menu.current?.showPopover()
          }
        }}
      >
        <Ellipsis />
      </button>
      <div
        role="group"
        aria-label={label}
        className="act-menu"
        id={id}
        popover="auto"
        ref={menu}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation()
            return
          }
          if (!["ArrowDown", "ArrowUp", "End", "Home"].includes(e.key)) return
          e.preventDefault()
          const list = items(),
            i = list.indexOf(document.activeElement as HTMLElement)
          list[
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? list.length - 1
                : (i + list.length + (e.key === "ArrowDown" ? 1 : -1)) % list.length
          ]?.focus()
        }}
        onClick={(e) => {
          if ((e.target as Element).closest("a,button")) menu.current?.hidePopover()
        }}
      >
        {children}
      </div>
    </>
  )
}

type Confirmation = {
  title: string
  description: string
  label: string
  blocked?: boolean
  onConfirm: () => void
}
export function ConfirmationDialog({
  title,
  description,
  label,
  blocked,
  onConfirm,
  close,
  busy = false,
  error,
}: Confirmation & { close: () => void; busy?: boolean; error?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const descriptionId = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="act-confirm"
      role="alertdialog"
      aria-label={title}
      aria-describedby={descriptionId}
      ref={ref}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) close()
      }}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (!busy && e.target === e.currentTarget) close()
      }}
    >
      <section>
        <div>
          {blocked ? <AlertCircle /> : <Trash2 />}
          <button disabled={busy} type="button" aria-label="Close dialog" onClick={close}>
            <X />
          </button>
        </div>
        <h2>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button disabled={busy} type="button" onClick={close}>
            {blocked ? "Close" : "Cancel"}
          </button>
          {!blocked && (
            <button disabled={busy} type="button" className="act-danger" onClick={onConfirm}>
              {label}
            </button>
          )}
        </footer>
      </section>
    </dialog>
  )
}

export function useConfirmation() {
  const [question, set] = useState<Confirmation>()
  const confirmation = question && (
    <ConfirmationDialog
      {...question}
      close={() => set(undefined)}
      onConfirm={() => {
        set(undefined)
        question.onConfirm()
      }}
    />
  )
  return { confirmAction: set, confirmation }
}
