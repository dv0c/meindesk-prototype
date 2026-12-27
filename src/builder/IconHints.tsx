"use client"

import { useEffect } from "react"
import "./icon-hints.css"

// Delegation covers dynamic toolbars and controls mounted in portals and dialogs.
export function IconHints() {
  useEffect(() => {
    const hint = document.createElement("div")
    hint.className = "prototype-icon-hint"
    hint.setAttribute("role", "tooltip")
    hint.popover = "manual"
    let current: HTMLElement | null = null
    let timer = 0
    let restore = () => {}
    const observer = new MutationObserver(() => {
      if (current && !current.isConnected) close()
    })

    function close() {
      window.clearTimeout(timer)
      observer.disconnect()
      hint.remove()
      restore()
      restore = () => {}
      current = null
    }

    function enter(event: PointerEvent | FocusEvent) {
      if (event instanceof PointerEvent && (event.pointerType === "touch" || event.buttons)) return
      const el =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('button, a[href], summary, [role="button"]')
          : null
      if (!el || el === current || el.closest('.md-site, [data-slot="tooltip-trigger"]')) return
      if (event.type === "focusin" && !el.matches(":focus-visible")) return
      close()
      const title = el.getAttribute("title")
      const label =
        title || el.getAttribute("aria-label") || el.querySelector("svg title")?.textContent
      if (
        !label ||
        (!el.matches(".ws-avatar, .fr-user, .ms-resize") &&
          /[\p{L}\p{N}]{2}/u.test(el.innerText.trim()))
      )
        return

      current = el
      // Avoid displaying a second, native tooltip. Preserve the accessible name.
      if (title) {
        const named = el.hasAttribute("aria-label")
        if (!named) el.setAttribute("aria-label", title)
        el.removeAttribute("title")
        restore = () => {
          if (!el.hasAttribute("title")) el.title = title
          if (!named && el.getAttribute("aria-label") === title) el.removeAttribute("aria-label")
        }
      }
      timer = window.setTimeout(
        () => {
          if (!el.isConnected || !el.getClientRects().length) return close()
          hint.textContent = label
          document.body.append(hint)
          hint.showPopover?.()
          const rect = el.getBoundingClientRect()
          const x = rect.left + (rect.width - hint.offsetWidth) / 2
          const above = rect.top - hint.offsetHeight - 8
          hint.style.left = Math.max(6, Math.min(x, innerWidth - hint.offsetWidth - 6)) + "px"
          hint.style.top = (above >= 6 ? above : rect.bottom + 8) + "px"
          observer.observe(document.body, { childList: true, subtree: true })
        },
        event.type === "focusin" ? 0 : 320,
      )
    }
    function leave(event: PointerEvent | FocusEvent) {
      if (
        event.target instanceof Node &&
        current?.contains(event.target) &&
        !(event.relatedTarget instanceof Node && current.contains(event.relatedTarget))
      )
        close()
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") close()
    }
    const controller = new AbortController()
    const options = { capture: true, signal: controller.signal }
    document.addEventListener("pointerover", enter, options)
    document.addEventListener("pointerout", leave, options)
    document.addEventListener("focusin", enter, options)
    document.addEventListener("focusout", leave, options)
    document.addEventListener("keydown", key, options)
    for (const type of ["pointerdown", "scroll", "resize", "blur", "dragstart"])
      window.addEventListener(type, close, options)
    return () => {
      controller.abort()
      close()
    }
  }, [])
  return null
}
