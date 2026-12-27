import { useLayoutEffect, useRef, type ReactNode, type RefObject, type PointerEvent } from "react"

// Pan a fixed canvas with transforms. Keep labels and ruler in viewport coordinates.
export function TimelineSurface({
  lanes,
  panBy,
  children,
  follow,
  selected,
  expanded,
  master,
}: {
  panBy: RefObject<(dx: number, dy: number) => void>
  lanes: RefObject<HTMLDivElement | null>
  children: ReactNode
  follow: boolean
  selected?: string
  expanded: boolean
  master: boolean
}) {
  const xRail = useRef<HTMLDivElement>(null)
  const yRail = useRef<HTMLDivElement>(null)
  const camera = useRef({ x: 0, y: 0, width: 0, height: 0 })
  function pan(x: number, y: number) {
    const view = lanes.current
    if (!view) return
    const c = camera.current
    c.x = Math.max(0, Math.min(x, c.width - view.clientWidth))
    c.y = Math.max(0, Math.min(y, c.height - view.clientHeight))
    view.style.setProperty("--pan-x", c.x + "px")
    view.style.setProperty("--pan-y", c.y + "px")
    for (const [rail, pos, size, viewport, axis] of [
      [xRail.current, c.x, c.width, view.clientWidth, "width"],
      [yRail.current, c.y, c.height, view.clientHeight, "height"],
    ] as const) {
      if (!rail) continue
      rail.hidden = size <= viewport
      if (rail.hidden) continue
      const thumb = rail.firstElementChild as HTMLElement
      const length = axis === "width" ? rail.clientWidth : rail.clientHeight
      const extent = Math.max(24, (length * viewport) / size)
      thumb.style[axis] = extent + "px"
      thumb.style[axis === "width" ? "left" : "top"] =
        ((length - extent) * pos) / (size - viewport) + "px"
    }
  }
  useLayoutEffect(() => {
    const view = lanes.current!
    const canvas = view.firstElementChild as HTMLElement
    const c = camera.current
    panBy.current = (dx, dy) => pan(c.x + dx, c.y + dy)
    function resize() {
      c.width = canvas.offsetWidth
      c.height = canvas.offsetHeight
      pan(c.x, c.y)
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return
      event.preventDefault()
      const scale = event.deltaMode === 1 ? 16 : 1
      pan(
        c.x + (event.shiftKey ? event.deltaY : event.deltaX) * scale,
        c.y + (event.shiftKey ? 0 : event.deltaY) * scale,
      )
    }
    const observer = new ResizeObserver(resize)
    observer.observe(view)
    observer.observe(canvas)
    view.addEventListener("wheel", wheel, { passive: false })
    resize()
    return () => {
      observer.disconnect()
      view.removeEventListener("wheel", wheel)
    }
  }, [])
  useLayoutEffect(() => {
    const view = lanes.current!
    const row =
      selected && view.querySelector<HTMLElement>('[data-track="' + CSS.escape(selected) + '"]')
    if (!row) return
    const c = camera.current
    c.height = (view.firstElementChild as HTMLElement).offsetHeight
    const top = row.getBoundingClientRect().top - view.getBoundingClientRect().top
    const bottom = top + row.offsetHeight + (expanded ? 5 * 27 : 0)
    if (top < 30 || bottom > view.clientHeight - 10) pan(c.x, c.y + top - 32)
  }, [master, selected, expanded])
  useLayoutEffect(() => {
    if (!follow) return
    const view = lanes.current!
    const marker = view.querySelector(".seq-ruler i")
    if (!marker) return
    const x = marker.getBoundingClientRect().left - view.getBoundingClientRect().left
    const c = camera.current
    if (x > view.clientWidth - 15 || x < 190) pan(c.x + x - 210, c.y)
  })
  function rail(event: PointerEvent<HTMLDivElement>, vertical: boolean) {
    const el = event.currentTarget
    const thumb = el.firstElementChild as HTMLElement
    const bounds = el.getBoundingClientRect()
    const size = vertical ? thumb.offsetHeight : thumb.offsetWidth
    const c = camera.current,
      view = lanes.current!
    const start = vertical ? event.clientY : event.clientX
    const gap =
      event.target === thumb
        ? start -
          (vertical ? thumb.getBoundingClientRect().top : thumb.getBoundingClientRect().left)
        : size / 2
    el.setPointerCapture(event.pointerId)
    function move(e: { clientX: number; clientY: number }) {
      if (vertical)
        pan(
          c.x,
          ((e.clientY - bounds.top - gap) * (c.height - view.clientHeight)) /
            (bounds.height - size),
        )
      else
        pan(
          ((e.clientX - bounds.left - gap) * (c.width - view.clientWidth)) / (bounds.width - size),
          c.y,
        )
    }
    el.onpointermove = move
    el.onlostpointercapture = () => {
      el.onpointermove = null
    }
    move(event)
  }
  return (
    <div className="seq-timeline">
      <div
        className="seq-lanes"
        ref={lanes}
        onPointerDownCapture={(e) => {
          if (
            e.button !== 1 &&
            !(e.pointerType === "touch" && (e.target as HTMLElement).closest(".seq-track > button"))
          )
            return
          e.preventDefault()
          e.stopPropagation()
          const view = e.currentTarget
          const { x, y } = camera.current
          view.setPointerCapture(e.pointerId)
          view.onpointermove = (event) =>
            pan(x + e.clientX - event.clientX, y + e.clientY - event.clientY)
          view.onlostpointercapture = () => {
            view.onpointermove = null
          }
        }}
      >
        {children}
      </div>
      <div ref={xRail} className="seq-pan seq-pan-x" onPointerDown={(e) => rail(e, false)}>
        <div />
      </div>
      <div ref={yRail} className="seq-pan seq-pan-y" onPointerDown={(e) => rail(e, true)}>
        <div />
      </div>
    </div>
  )
}
