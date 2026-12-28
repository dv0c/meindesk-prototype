import { useEffect, useState } from "react"
import { marketSchema, type Listing } from "./marketTemplate"
export function useMarketTemplates(enabled = true, id = "", installed = false) {
  const [rows, set] = useState<Listing[]>([])
  const [error, warn] = useState("")
  const [loading, busy] = useState(true)
  const [version, refresh] = useState(0)
  useEffect(() => {
    const reload = () => refresh((n) => n + 1)
    window.addEventListener("market-update", reload)
    return () => window.removeEventListener("market-update", reload)
  }, [])
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    busy(true)
    warn("")
    fetch(
      "/api/studio/market-templates" +
        (installed ? "?installed=1" : id ? "?id=" + encodeURIComponent(id) : ""),
      {
        signal: controller.signal,
        cache: "no-store",
      },
    )
      .then(async (r) => {
        if (!r.ok) throw Error()
        const result: Listing[] = await r.json()
        if (!controller.signal.aborted)
          set(result.map((r) => ({ ...r, template: marketSchema.parse(r.template) })))
      })
      .catch(() => {
        if (!controller.signal.aborted) warn("Could not load community templates.")
      })
      .finally(() => {
        if (!controller.signal.aborted) busy(false)
      })
    return () => controller.abort()
  }, [enabled, id, installed, version])
  return { rows, error, loading }
}
