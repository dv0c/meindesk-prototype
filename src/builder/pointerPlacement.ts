import type { trackInsertion, Placement } from "./trackInsertion"

export function pointerPlacement(
  start: PointerEvent,
  begin: () => ReturnType<typeof trackInsertion>,
  commit: (slot: Placement) => void,
) {
  const events = new AbortController()
  const opts = { capture: true, signal: events.signal }
  let session: ReturnType<typeof trackInsertion> | undefined
  function finish(apply = false) {
    if (events.signal.aborted) return
    events.abort()
    if (!session) return
    const suppress = (e: MouseEvent) => {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    window.addEventListener("click", suppress, { once: true, capture: true })
    const release = () => window.removeEventListener("click", suppress, true)
    if (apply) setTimeout(release, 0)
    else window.addEventListener("pointerdown", release, { once: true, capture: true })
    if (!apply) return session.cancel()
    const slot = session.take()
    if (slot) commit(slot)
  }
  function cancel() {
    finish()
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== start.pointerId) return
      if (!session && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 5) return
      session ??= begin()
      session.preview(e)
    },
    opts,
  )
  window.addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerId === start.pointerId) finish(true)
    },
    opts,
  )
  window.addEventListener("dragstart", (e) => e.preventDefault(), opts)
  window.addEventListener("pointercancel", cancel, opts)
  window.addEventListener("blur", cancel, opts)
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopImmediatePropagation()
        cancel()
      } else if (session && (e.key.length === 1 || ["Delete", "Backspace", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))) {
        // Do not run canvas shortcuts on the previously selected layer mid-drag.
        e.stopPropagation()
      }
    },
    opts,
  )
  return cancel
}
