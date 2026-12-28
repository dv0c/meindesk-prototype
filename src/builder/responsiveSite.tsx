"use client"
import React, { useEffect, useRef } from "react"
import type { Dict } from "./model"

export function siteWidths(data: Dict) {
  const size = (value: string, fallback: number) =>
    Number.isInteger(+value) && +value >= 240 && +value <= 4096 ? +value : fallback
  const tablet = size(data.tabletBelow, 1200)
  return [tablet, Math.min(tablet - 1, size(data.phoneBelow, 810))]
}

export function MoreResults({ more }: { more: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          more()
        }
      },
      { rootMargin: "150px" },
    )
    const button = ref.current
    const sheet = button.closest(".md-site")?.querySelector<HTMLLinkElement>('link[rel="stylesheet"]')
    const observe = () => observer.observe(button)
    if (sheet && !sheet.sheet) sheet.addEventListener("load", observe, { once: true })
    else observe()
    return () => {
      sheet?.removeEventListener("load", observe)
      observer.disconnect()
    }
  }, [more])
  return (
    <div data-more="">
      <button ref={ref} type="button" onClick={more}>
        Φόρτωση περισσότερων
      </button>
    </div>
  )
}

const tags = new Set(
  "header div a span nav p ul li button section h1 strong br aside figure img footer ol article main h2 hr b h3 i em iframe u h4 h5 h6".split(
    " ",
  ),
)
export function semanticTag(tag: string) {
  return tags.has(tag) ? tag : "div"
}

export async function activateControl(button: HTMLElement, action: string, url: string) {
  const root = button.closest<HTMLElement>(".md-site")
  if (action === "menu" && root) {
    const open = root.toggleAttribute("data-menu-open")
    const trigger = root.querySelector<HTMLElement>('[data-control="menu"]')
    trigger?.setAttribute("aria-expanded", String(open))
    if (open) root.querySelector<HTMLElement>("[data-drawer] a")?.focus({ preventScroll: true })
    else trigger?.focus({ preventScroll: true })
  }
  if (action === "submenu") {
    const group = button.closest("li")
    button.setAttribute("aria-expanded", String(group?.toggleAttribute("data-expanded")))
  }
  if (action === "copy") {
    try {
      await navigator.clipboard.writeText(url)
      button.setAttribute("data-message", "Αντιγράφηκε")
    } catch {
      button.setAttribute("data-message", "Αποτυχία αντιγραφής")
    }
    setTimeout(() => button.removeAttribute("data-message"), 2000)
  }
  const share =
    action === "facebook"
      ? "https://www.facebook.com/sharer/sharer.php?u="
      : action === "twitter"
        ? "https://twitter.com/intent/tweet?url="
        : ""
  if (share) window.open(share + encodeURIComponent(url), "_blank", "noopener,noreferrer")
}
