"use client"
import { useEffect, useState } from "react"
import { registry } from "../Renderer"
export default function Preview() {
  const [payload, show] = useState<{ id: string; values: Record<string, unknown> }>()
  useEffect(() => {
    function read() {
      try {
        show(JSON.parse(decodeURIComponent(location.hash.slice(1))))
      } catch {
        show(undefined)
      }
    }
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [])
  const Component = payload && Object.hasOwn(registry, payload.id) ? registry[payload.id] : null
  return Component ? <Component {...payload!.values} /> : <p>Unknown component version</p>
}
