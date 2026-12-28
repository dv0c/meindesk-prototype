import { useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react"

type View = { x: number; y: number; zoom: number; auto?: boolean }

type Preview = (view: View) => false | (() => void)

function createCamera(initialZoom: number) {
  let view: View = { x: 0, y: 0, zoom: initialZoom, auto: true }
  let pending: View | null = null
  let frame: number | null = null
  const listeners = new Set<() => void>()

  let idle: ReturnType<typeof setTimeout> | undefined
  let preview: Preview | undefined
  let release: (() => void) | undefined
  function publish() {
    clearTimeout(idle)
    idle = undefined
    release?.()
    release = undefined
    listeners.forEach(notify => notify())
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
    pending = null
  }

  function aim(next: View) {
    stop()
    if (view.x === next.x && view.y === next.y && view.zoom === next.zoom && !!view.auto === !!next.auto && !idle) return
    view = next
    publish()
  }

  function flush() {
    if (pending) aim(pending)
  }

  function paint() {
    frame = null
    if (!pending) return
    // Apply every wheel frame immediately. Reconcile controls once the gesture ends.
    const cleanup = (idle || pending.zoom !== view.zoom) && preview?.(pending)
    if (cleanup) {
      release = cleanup
      view = pending
      pending = null
      clearTimeout(idle)
      idle = setTimeout(publish, 80)
    } else flush()
  }

  function queue(next: View) {
    if (document.hidden) return aim(next)
    pending = next
    if (frame === null) frame = requestAnimationFrame(paint)
  }

  return {
    aim, queue, stop, flush,
    setPreview(fn?: typeof preview) {
      preview = fn
      if (!fn) {
        release?.()
        release = undefined
        clearTimeout(idle)
        idle = undefined
      }
    },
    target: () => pending ?? view,
    snapshot: () => view,
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => { listeners.delete(notify) }
    },
  }
}

export function useCanvasCamera(fitZoom: number) {
  const [camera] = useState(() => createCamera(fitZoom))
  useLayoutEffect(() => {
    const view = camera.target()
    if (view.auto) camera.aim({ ...view, zoom: fitZoom })
  }, [camera, fitZoom])
  useLayoutEffect(() => {
    function settle() {
      if (document.hidden) camera.flush()
    }
    document.addEventListener("visibilitychange", settle)
    return () => {
      document.removeEventListener("visibilitychange", settle)
      camera.stop()
    }
  }, [camera])
  return camera
}

// Subscribe only the viewport. The layer tree and inspector stay idle during navigation.
export function CanvasViewport({ camera, children, preview }: {
  camera: ReturnType<typeof createCamera>
  preview: Preview
  children: (view: View) => ReactNode
}) {
  const view = useSyncExternalStore(camera.subscribe, camera.snapshot, camera.snapshot)
  useLayoutEffect(() => {
    camera.setPreview(preview)
    return () => camera.setPreview()
  }, [camera, preview])
  return children(view)
}
