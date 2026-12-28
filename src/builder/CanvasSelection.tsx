import type { Doc, Library } from "./model"
import { useState, type ReactNode, useEffect, useLayoutEffect, useRef, type RefObject } from "react"

export function layerRects(sheet: HTMLElement) {
  return Array.from(sheet.querySelectorAll<HTMLElement>("[data-layer]")).filter(
    (el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden",
  )
}
export function targets(sheet: HTMLElement, el: HTMLElement, base: DOMRect) {
  const x: number[] = [],
    y: number[] = []
  for (const other of layerRects(sheet)) {
    if (el.contains(other)) continue
    const r = other.getBoundingClientRect()
    x.push(r.left - base.left, r.left - base.left + r.width / 2, r.right - base.left)
    y.push(r.top - base.top, r.top - base.top + r.height / 2, r.bottom - base.top)
  }
  return { x, y }
}
export function marquee(
  e: React.PointerEvent,
  sheet: HTMLElement,
  select: (ids: string[]) => void,
) {
  const canvas = e.currentTarget as HTMLElement
  const rect = canvas.getBoundingClientRect()
  const x = e.clientX,
    y = e.clientY
  const box = document.createElement("div")
  box.className = "selection-band"
  const items = layerRects(sheet).map((el) => ({ el, r: el.getBoundingClientRect() }))
  let ids: string[] = []
  function move(ev: PointerEvent) {
    const left = Math.min(x, ev.clientX),
      top = Math.min(y, ev.clientY),
      width = Math.abs(x - ev.clientX),
      height = Math.abs(y - ev.clientY)
    if (!box.parentNode) {
      if (width + height < 5) return
      canvas.append(box)
    }
    Object.assign(box.style, {
      left: left - rect.left + "px",
      top: top - rect.top + "px",
      width: width + "px",
      height: height + "px",
    })
    const hits = items.filter(
      ({ r }) => r.right > left && r.left < left + width && r.bottom > top && r.top < top + height,
    )
    const parents = new Set(
      hits.flatMap(({ el }) => {
        const result: Element[] = []
        for (let p = el.parentElement; p && p !== sheet; p = p.parentElement) result.push(p)
        return result
      }),
    )
    ids = hits.filter(({ el }) => !parents.has(el)).map(({ el }) => el.dataset.layer!)
    for (const { el } of items) el.toggleAttribute("data-band", ids.includes(el.dataset.layer!))
  }
  function end(ev: Event) {
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", end)
    window.removeEventListener("pointercancel", end)
    window.removeEventListener("blur", end)
    window.removeEventListener("keydown", key, true)
    for (const { el } of items) el.removeAttribute("data-band")
    if (box.parentNode) {
      box.remove()
      const stop = (e: Event) => {
        e.stopPropagation()
        e.preventDefault()
      }
      if (ev.type === "pointerup") {
        window.addEventListener("click", stop, true)
        setTimeout(() => window.removeEventListener("click", stop, true), 0)
        select([...new Set(ids)])
      }
    }
  }
  function key(ev: KeyboardEvent) {
    if (ev.key === "Escape") {
      ev.stopPropagation()
      end(ev)
    }
  }
  window.addEventListener("keydown", key, true)
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", end)
  window.addEventListener("pointercancel", end)
  window.addEventListener("blur", end)
}
type LayerBox = { left: number; top: number; right: number; bottom: number; width: number; el: HTMLElement }

// Updating selection geometry must not render the whole editor a second time.
export function LayerHandles({ paper, canvas, selected, refresh, children }: {
  paper: RefObject<HTMLDivElement | null>
  canvas: RefObject<HTMLDivElement | null>
  selected: string
  refresh: RefObject<(() => void) | null>
  children: (box: LayerBox) => ReactNode
}) {
  const [box, setBox] = useState<LayerBox | null>(null)
  const target = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    const frame = canvas.current
    if (!frame) return
    const measure = () => {
      const el = target.current
      if (!el?.isConnected) return setBox(null)
      const origin = frame.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      const left = rect.left - origin.left, top = rect.top - origin.top
      const right = left + rect.width, bottom = top + rect.height
      setBox(prev => prev?.el === el && prev.left === left && prev.top === top &&
        prev.right === right && prev.bottom === bottom ? prev : { el, left, top, right, bottom, width: rect.width })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    window.addEventListener("scroll", measure, true)
    refresh.current = () => {
      const el = paper.current?.querySelector<HTMLElement>('[data-layer="' + CSS.escape(selected) + '"]') ?? null
      if (target.current !== el) {
        if (target.current) observer.unobserve(target.current)
        target.current = el
        if (el) observer.observe(el)
      }
      measure()
    }
    return () => {
      observer.disconnect()
      target.current = null
      refresh.current = null
      window.removeEventListener("scroll", measure, true)
    }
  }, [paper, canvas, refresh, selected])
  useLayoutEffect(() => { refresh.current?.() }, [children, refresh])
  return box?.el.isConnected ? children(box) : null
}

export function CanvasSelection({
  paper,
  selected,
  multi,
  factor,
  docs,
  page,
}: {
  paper: RefObject<HTMLDivElement | null>
  selected: string
  multi: string[]
  docs: Library
  page: Doc
  factor: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const sheet = paper.current
    if (!sheet || !multi.length || !selected) return
    const ids = new Set(multi)
    const els = Array.from(sheet.querySelectorAll<HTMLElement>("[data-layer]")).filter(e => ids.has(e.dataset.layer!))
    els.forEach((el) => el.setAttribute("data-band", ""))
    return () => els.forEach((el) => el.removeAttribute("data-band"))
  }, [paper, selected, multi, docs, page])
  useEffect(() => {
    const root = ref.current!,
      sheet = paper.current
    if (!sheet || !selected) return
    const source = sheet.querySelector<HTMLElement>('[data-layer="' + CSS.escape(selected) + '"]')
    if (!source) return
    let target: Element = sheet
    function clear() {
      if (root.firstChild) root.replaceChildren()
    }
    function draw() {
      clear()
      const a = source!.getBoundingClientRect(),
        b = target.getBoundingClientRect(),
        o = root.getBoundingClientRect()
      function line(from: number, to: number, pos: number, vertical: boolean) {
        const length = Math.abs(to - from)
        if (length < 0.5) return
        const bar = document.createElement("i")
        bar.className = "measure-gap"
        bar.style.cssText = vertical
          ? "left:" +
            (pos - o.left) +
            "px;top:" +
            (Math.min(from, to) - o.top) +
            "px;height:" +
            length +
            "px;width:1px"
          : "top:" +
            (pos - o.top) +
            "px;left:" +
            (Math.min(from, to) - o.left) +
            "px;width:" +
            length +
            "px;height:1px"
        const label = document.createElement("b")
        label.textContent = Math.round(length / factor) + " px"
        bar.append(label)
        root.append(bar)
      }
      const cx = a.left + a.width / 2,
        cy = a.top + a.height / 2
      if (a.right <= b.left || b.right <= a.left)
        line(Math.min(a.right, b.right), Math.max(a.left, b.left), cy, false)
      else {
        line(a.left, b.left, cy, false)
        line(a.right, b.right, cy, false)
      }
      if (a.bottom <= b.top || b.bottom <= a.top)
        line(Math.min(a.bottom, b.bottom), Math.max(a.top, b.top), cx, true)
      else {
        line(a.top, b.top, cx, true)
        line(a.bottom, b.bottom, cx, true)
      }
    }
    function hover(e: PointerEvent) {
      const hit = (e.target as Element).closest?.("[data-layer]")
      target = hit && hit !== source && sheet!.contains(hit) ? hit : sheet!
      if (e.altKey) draw()
      else clear()
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Alt" && e.type === "keydown") draw()
      else if (!e.altKey) clear()
    }
    window.addEventListener("pointermove", hover)
    window.addEventListener("keydown", key)
    window.addEventListener("keyup", key)
    window.addEventListener("blur", clear)
    return () => {
      clear()
      window.removeEventListener("pointermove", hover)
      window.removeEventListener("keydown", key)
      window.removeEventListener("keyup", key)
      window.removeEventListener("blur", clear)
    }
  }, [selected, factor, paper])
  return <div ref={ref} className="measure-root" />
}
