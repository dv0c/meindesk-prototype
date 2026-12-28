import { useEffect, useState, useRef } from "react"
import { librarySchema, type Entry } from "./motionLibrary"

const url = "/api/studio/motion-library",
  demoKey = "prototype:motion:1"
export function useMotionLibrary(site: string, legacy: string) {
  const demo = site === "try"
  const [items, set] = useState<Entry[]>([])
  const [status, report] = useState("Loading presets…")
  const [retry, reload] = useState(0)
  const revision = useRef(0),
    busy = useRef(false)
  const ready = useRef(false)
  async function write(next: Entry[], migrate?: string) {
    if (new Blob([JSON.stringify(next)]).size > 4000000) throw Error("Library exceeds 4 MB")
    if (demo) localStorage.setItem(demoKey, JSON.stringify(next))
    else {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: revision.current, items: next, migrate }),
      })
      if (!response.ok)
        throw Error(
          response.status === 409
            ? "Library changed elsewhere. Reload before editing."
            : "Could not save library.",
        )
      revision.current++
    }
  }
  useEffect(() => {
    let alive = true
    async function load() {
      if (busy.current) return
      ready.current = false
      report("Loading presets…")
      try {
        const row = demo
          ? { items: localStorage.getItem(demoKey), revision: 0, migrated: [] }
          : await fetch(url, { cache: "no-store" }).then((r) => {
              if (!r.ok) throw Error()
              return r.json()
            })
        if (!alive) return
        revision.current = row.revision
        const current = librarySchema.parse(JSON.parse(row.items || "[]"))
        if (legacy && (demo ? !row.items : !row.migrated.includes(site))) {
          const old = librarySchema.parse(JSON.parse(legacy))
          const merged = librarySchema.parse([
            ...current,
            ...old.filter((p) => !current.some((c) => c.customId === p.customId)),
          ])
          await write(merged, site)
          if (!alive) return
          set(merged)
        } else set(current)
        ready.current = true
        report("")
      } catch {
        if (alive) report("Library unavailable. Reload to try again.")
      }
    }
    load()
    // A native file picker restores window focus before the import event.
    // Refresh on tab switches without interrupting file selection.
    function onVisible() {
      if (document.visibilityState === "visible") load()
    }
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("motion-library-changed", load)
    return () => {
      window.removeEventListener("motion-library-changed", load)
      alive = false
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [site, retry])
  function save(next: Entry[]) {
    if (!ready.current || busy.current) return false
    const parsed = librarySchema.safeParse(next)
    if (!parsed.success) {
      report("Invalid preset or library limit reached.")
      return false
    }
    busy.current = true
    report("Saving presets…")
    set(parsed.data)
    write(parsed.data)
      .then(() => report(""))
      .catch((e) => {
        set(items)
        ready.current = false
        report("Not saved. " + e.message)
      })
      .finally(() => {
        busy.current = false
      })
    return true
  }
  return { items, save, status, reload: () => reload((v) => v + 1), demo }
}
