import { useLayoutEffect, useRef } from "react"

type Point = { x: number; y: number }
type View = Point & { zoom: number; auto?: boolean }

export function useCanvasCamera(
  current: View,
  pan: (p: Point) => void,
  scale: (z: number) => void,
) {
  const goal = useRef<View | null>(null)
  const frame = useRef(0)
  function stop() {
    cancelAnimationFrame(frame.current)
    goal.current = null
  }
  function finish(end: View) {
    stop()
    pan({ x: end.x, y: end.y })
    scale(end.auto ? 0 : end.zoom)
  }
  useLayoutEffect(() => {
    // Background tabs suspend animation frames while presence keeps updating.
    function settle() {
      if (document.hidden && goal.current) finish(goal.current)
    }
    document.addEventListener("visibilitychange", settle)
    return () => {
      document.removeEventListener("visibilitychange", settle)
      stop()
    }
  }, [])
  function aim(next: View) {
    if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return finish(next)
    const running = goal.current !== null
    goal.current = next
    if (running) return
    let { x, y, zoom } = current
    let last = performance.now()
    function step(time: number) {
      const end = goal.current
      if (!end) return
      const t = 1 - Math.exp(-Math.min(32, Math.max(1, time - last)) / 44)
      last = time
      x += (end.x - x) * t
      y += (end.y - y) * t
      zoom += (end.zoom - zoom) * t
      if (
        (Math.abs(end.x - x) < 0.12 &&
          Math.abs(end.y - y) < 0.12 &&
          Math.abs(end.zoom - zoom) < 0.0001)
      ) {
        finish(end)
        return
      }
      pan({ x, y })
      scale(zoom)
      frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }
  return { aim, stop, target: () => goal.current ?? current }
}
