import { useEffect, useRef, useState, type RefObject } from "react"
import { ArrowLeft, ArrowRight, RotateCw, Globe, House, Copy, Check } from "lucide-react"
import { localPath } from "./dashboardActions"

export function AgentAddress({
  frame,
  busy,
}: {
  frame: RefObject<HTMLIFrameElement | null>
  busy: boolean
}) {
  const [address, setAddress] = useState("")
  const [draft, edit] = useState<string>()
  const [error, warn] = useState("")
  const [copied, mark] = useState(false)
  const history = useRef<string[]>([])
  const cursor = useRef(-1)
  const pending = useRef<number | undefined>(undefined)
  const [loading, load] = useState(false)
  useEffect(() => {
    const el = frame.current
    if (!el) return
    let last = ""
    function sync(loaded = false) {
      const href = el?.contentDocument?.URL
      if (loaded) load(false)
      if (href === "about:blank") return
      if (!href || !localPath(href, location.origin)) {
        if (loaded) {
          pending.current = undefined
          last = ""
          setAddress("")
          warn("Outside the dashboard. Use Home to return.")
        }
        return
      }
      if (!loaded && href === last) return
      if (!loaded && pending.current !== undefined && history.current[pending.current] !== href) return
      if (pending.current !== undefined && history.current[pending.current] === href)
        cursor.current = pending.current
      else if (history.current[cursor.current] !== href) {
        history.current = history.current.slice(0, cursor.current + 1)
        history.current.push(href)
        cursor.current = history.current.length - 1
      }
      pending.current = undefined
      last = href
      setAddress(href)
      warn("")
    }
    const onLoad = () => sync(true)
    el.addEventListener("load", onLoad)
    sync()
    // Client-side dashboard transitions can change the URL without loading the frame.
    const timer = setInterval(() => sync(), 300)
    return () => {
      el.removeEventListener("load", onLoad)
      clearInterval(timer)
    }
  }, [frame])
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => mark(false), 1400)
    return () => clearTimeout(t)
  }, [copied])
  useEffect(() => {
    if (busy) edit(undefined)
  }, [busy])
  function go(raw: string, index?: number) {
    if (busy || !frame.current) return
    const value = raw.trim()
    if (!value || !localPath(value, location.origin)) {
      warn("Enter a dashboard or studio address on this site.")
      return
    }
    const url = new URL(value, location.origin)
    pending.current = index
    edit(undefined)
    warn("")
    load(true)
    frame.current.src = url.href
  }
  const i = cursor.current
  return (
    <header className="agent-browser" aria-label="Live dashboard">
      <button
        title="Go back"
        disabled={busy || loading || i <= 0}
        onClick={() => go(history.current[i - 1], i - 1)}
      >
        <ArrowLeft />
      </button>
      <button
        title="Go forward"
        disabled={busy || loading || i + 1 >= history.current.length}
        onClick={() => go(history.current[i + 1], i + 1)}
      >
        <ArrowRight />
      </button>
      <button title="Reload dashboard" disabled={busy || !address} onClick={() => go(address, i)}>
        <RotateCw />
      </button>
      <button title="Dashboard home" disabled={busy} onClick={() => go("/dashboard")}>
        <House />
      </button>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          go(draft ?? address)
        }}
      >
        <Globe />
        <input
          aria-label="Dashboard URL"
          autoComplete="off"
          spellCheck={false}
          readOnly={busy}
          value={draft ?? address}
          placeholder="/dashboard"
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            edit(e.target.value)
            warn("")
          }}
          onBlur={() => edit(undefined)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault()
              edit(undefined)
              warn("")
              e.currentTarget.blur()
            }
          }}
        />
        <button
          type="button"
          title="Copy dashboard URL"
          disabled={!address}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(address)
              mark(true)
            } catch {
              warn("Select the address and copy it manually.")
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
        </button>
      </form>
      {error && <span role="alert">{error}</span>}
    </header>
  )
}
