import { useEffect, useState, useRef } from "react"
const url = "/api/studio/installations"
export function useInstallations() {
  const [ids, set] = useState<string[]>([])
  const [error, warn] = useState("")
  const [busy, lock] = useState("loading")
  const version = useRef(0)
  const writing = useRef(false)
  async function load() {
    if (writing.current) return
    const seq = ++version.current
    try {
      const r = await fetch(url, { cache: "no-store" })
      if (!r.ok) throw Error()
      const list = await r.json()
      if (seq === version.current) {
        set(list)
        warn("")
      }
    } catch {
      if (seq === version.current) warn("Could not load your installations.")
    } finally {
      if (seq === version.current) lock("")
    }
  }
  useEffect(() => {
    load()
    window.addEventListener("focus", load)
    window.addEventListener("market-update", load)
    return () => {
      version.current++
      window.removeEventListener("focus", load)
      window.removeEventListener("market-update", load)
    }
  }, [])
  async function toggle(asset: string) {
    if (busy || writing.current) return
    version.current++
    writing.current = true
    lock(asset)
    warn("")
    const install = !ids.includes(asset)
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ asset, install }),
      })
      if (!r.ok) throw Error()
      set((old) => (install ? [asset, ...old] : old.filter((x) => x !== asset)))
      window.dispatchEvent(new Event("market-update"))
      return true
    } catch {
      warn("Could not update your account. Try again.")
      return false
    } finally {
      writing.current = false
      lock("")
    }
  }
  return { ids, busy, error, toggle, load }
}
