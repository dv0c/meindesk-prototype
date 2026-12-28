import { connectOverlay, overlayEvent } from "./overlayLinks"
import { flushSync } from "react-dom"
import { find, parent, type Block, type Doc } from "./model"
import { layerZone } from "./view"

import { place, type Placement } from "./placement"
export { place, type Placement }

export function trackInsertion(
  canvas: HTMLElement,
  sheet: HTMLElement,
  page: Doc,
  block: Block,
  label: string,
  render: (doc?: Doc) => void,
) {
  const moving = find(page.nodes, block.id)
  let closed = false
  const marker = document.createElement("div")
  marker.className = "canvas-insertion"
  const tag = document.createElement("span")
  marker.append(tag)
  marker.hidden = true
  canvas.append(marker)
  let slot: Placement | undefined
  let highlighted: HTMLElement | undefined
  function highlight(region?:HTMLElement){
    if(region===highlighted)return
    highlighted?.removeAttribute("data-card-drop")
    highlighted=region
    region?.setAttribute("data-card-drop","true")
  }
  let lastX = 0,
    lastY = 0
  const animations = new Map<HTMLElement, Animation>()
  function layers() {
    return Array.from(sheet.querySelectorAll<HTMLElement>("[data-layer]"))
  }
  function change(next?: Placement) {
    if (next?.index === slot?.index && next?.parentId === slot?.parentId) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const before = new Map<HTMLElement, DOMRect>()
    if (!reduce) for (const el of layers()) before.set(el, el.getBoundingClientRect())
    const origin = Array.from(before).find(([el]) => el.dataset.layer === block.id)?.[1]
    for (const a of animations.values()) a.cancel()
    animations.clear()
    slot = next
    const draft = next ? structuredClone(page) : undefined
    if (draft && next) place(draft, next)
    flushSync(() => render(draft))
    const scale = sheet.getBoundingClientRect().width / sheet.offsetWidth || 1
    const moved = new Set<Element>()
    const after = layers().map((el) => ({ el, rect: el.getBoundingClientRect() }))
    for (const { el, rect } of after) {
      if (next && el.dataset.layer === block.id) {
        el.dataset.inserting = "true"
        if (!moving && !reduce) el.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 160 })
      }
      const old = before.get(el) ?? (el.dataset.layer === block.id ? origin : undefined)
      if (!old) continue
      const x = (old.x - rect.x) / scale,
        y = (old.y - rect.y) / scale
      if (Math.abs(x) + Math.abs(y) < 0.5) continue
      // Nested layers already travel with their moving ancestor.
      let ancestor = el.parentElement
      while (ancestor && ancestor !== sheet && !moved.has(ancestor))
        ancestor = ancestor.parentElement
      if (ancestor && moved.has(ancestor)) continue
      moved.add(el)
      animations.set(
        el,
        el.animate([{ translate: x + "px " + y + "px" }, { translate: "0px 0px" }], {
          duration: 225,
          easing: "cubic-bezier(.2,.8,.2,1)",
          composite: "add",
        }),
      )
    }
  }
  function hide() {
    highlight()
    marker.hidden = true
    sheet.querySelectorAll("[data-inserting]").forEach((el) => el.removeAttribute("data-inserting"))
    change()
  }
  function clear(commit = false) {
    if (closed) return
    closed = true
    highlight()
    marker.remove()
    document.removeEventListener("dragover", over, true)
    document.removeEventListener("drop", cancel)
    document.removeEventListener("dragend", cancel, true)
    canvas.removeEventListener("dragleave", leave)
    window.removeEventListener("pagehide", cancel)
    window.removeEventListener("keydown", escape, true)
    sheet.querySelectorAll("[data-inserting]").forEach((el) => el.removeAttribute("data-inserting"))
    if (commit) render(undefined)
    else hide()
  }
  function escape(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      cancel()
    }
  }
  function cancel() {
    clear()
  }
  function leave(e: DragEvent) {
    if (
      !canvas.contains(e.relatedTarget as Node) &&
      !canvas.contains(document.elementFromPoint(e.clientX, e.clientY))
    )
      hide()
  }
  function over(e: DragEvent) {
    if (!(e.target instanceof Element) || !canvas.contains(e.target)) return hide()
    e.preventDefault()
    e.stopPropagation()
    preview(e, e.target)
  }
  function preview(e: MouseEvent, hit?: Element) {
    if (closed) return
    const el = hit ?? document.elementFromPoint(e.clientX, e.clientY)
    if (!el || !canvas.contains(el)) return hide()
    if (moving && el.closest('[data-layer="' + CSS.escape(block.id) + '"]')) return
    if (
      slot &&
      (el.closest("[data-inserting]") || Math.hypot(lastX - e.clientX, lastY - e.clientY) < 5)
    )
      return
    const layer = el.closest<HTMLElement>("[data-panel-target], [data-layer]") ?? sheet.querySelector<HTMLElement>(".md-overlay-panel[data-layer]")
    const target =
      layer && sheet.contains(layer) ? find(page.nodes, layer.dataset.panelTarget || layer.dataset.layer!) : undefined
    if (layer && sheet.contains(layer) && !target) return hide()
    if (moving && target && find([moving], target.id)) return
    const attaching = !moving && !!overlayEvent(block)
    if (attaching) connectOverlay(block, page.nodes, target)
    const zone = !attaching && target && layer ? layerZone(layer, e, target) : "after"
    const inside = zone === "inside",
      after = zone === "after" || zone === "right"
    const par = target ? (inside ? target : parent(page.nodes, target.id)) : undefined
    const list = par?.children || page.nodes
    const index = inside || !target ? list.length : list.indexOf(target) + (after ? 1 : 0)
    if (slot?.index !== index || slot?.parentId !== (par?.id || "")) {
      lastX = e.clientX
      lastY = e.clientY
      const next = { parentId: par?.id || "", index, block }
      // A live draft would resize the three adjacent targets under the pointer.
      // Keep direct Card drops stable. Inner layers still preview their insertion order.
      const region = inside && target?.p.cardSlot
        ? layer?.closest<HTMLElement>(".md-card-editor > .md-panel-body") : undefined
      if(region){
        if(!highlighted && slot) change()
        slot=next
        highlight(region)
      }else{
        highlight()
        change(next)
      }
    }
    const frame = canvas.getBoundingClientRect()
    const rect = sheet.querySelector("[data-inserting]")?.getBoundingClientRect()
    marker.hidden = false
    const pos = inside ? "Inside" : after ? "After" : "Before"
    tag.textContent =
      attaching
        ? label + (block.p.triggerLayer && target ? " → " + (target.name || target.type) : " · Choose trigger in Content")
        : label + " · " + (target ? pos + " " + (target.name || target.type) : "End of page")
    tag.style.left =
      Math.max(
        5,
        Math.min(frame.width - tag.offsetWidth - 5, (rect?.left ?? e.clientX) - frame.left),
      ) + "px"
    tag.style.top =
      Math.max(5, Math.min(frame.height - 32, (rect?.top ?? e.clientY) - frame.top - 28)) + "px"
  }
  document.addEventListener("dragover", over, true)
  document.addEventListener("drop", cancel)
  document.addEventListener("dragend", cancel, true)
  canvas.addEventListener("dragleave", leave)
  window.addEventListener("pagehide", cancel)
  window.addEventListener("keydown", escape, true)
  return {
    cancel,
    preview,
    take() {
      if (closed) return
      const result = slot
      slot = undefined
      clear(true)
      return result
    },
  }
}

// Use pointer events for direct manipulation. Native HTML drag suppresses key events.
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
      }
    },
    opts,
  )
  return cancel
}
