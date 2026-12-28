import { useEffect, useRef, useState } from "react"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  MousePointer2,
  Database,
  PenLine,
  Settings2,
  ChartNoAxesColumn,
  ShoppingBag,
} from "lucide-react"
import { PrototypeLogo } from "./PrototypeLogo"
import "./canvas-navigation.css"

export type Entry = [string, string | (() => void), string?]
const icons: Record<string, typeof Database> = {
  CMS: Database,
  Write: PenLine,
  Analytics: ChartNoAxesColumn,
  Settings: Settings2,
  "Store Manager": ShoppingBag,
}
export function CanvasNavigation({
  links,
  groups,
  back,
}: {
  links: Entry[]
  groups: Record<string, Entry[]>
  back: string
}) {
  const ref = useRef<HTMLDetailsElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, search] = useState("")
  const [group, open] = useState("")
  const [fly, setFly] = useState<{ name: string; top: number } | null>(null)
  const [quick, mode] = useState(false)
  const all = [...links, ["Go to dashboard", back] as Entry, ...Object.values(groups).flat()]
  const results = all.filter(([text]) => text.toLowerCase().includes(query.trim().toLowerCase()))
  function reset() {
    setFly(null)
    open("")
    search("")
    mode(false)
  }
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (
        !(e.ctrlKey || e.metaKey) ||
        e.code !== "KeyK" ||
        document.querySelector("dialog[open],.bt-card") ||
        (e.target as HTMLElement).closest("input,textarea,[contenteditable=true]")
      )
        return
      e.preventDefault()
      reset()
      mode(true)
      ref.current!.open = true
      input.current?.focus()
    }
    window.addEventListener("keydown", handle)
    return () => window.removeEventListener("keydown", handle)
  }, [])
  function row([text, action, key]: Entry, index: number) {
    const Icon = icons[text]
    const content = (
      <>
        {Icon && <Icon />}
        {text}
        {key && <kbd>{key}</kbd>}
      </>
    )
    return typeof action === "string" ? (
      <a
        key={text + index}
        href={action}
        onClick={() => (ref.current!.open = false)}
        {...(action.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
      >
        {content}
      </a>
    ) : (
      <button
        key={text + index}
        onClick={() => {
          ref.current!.open = false
          action()
        }}
      >
        {content}
      </button>
    )
  }
  return (
    <details
      className="fr-menu canvas-nav"
      ref={ref}
      onToggle={(e) => {
        if (e.currentTarget.open) input.current?.focus()
        else reset()
      }}
    >
      <summary>
        <PrototypeLogo compact />
        Canvas <ChevronDown />
      </summary>
      <nav
        aria-label="Canvas commands"
        onMouseLeave={() => setFly(null)}
        onMouseOver={(e) => {
          if (!(e.target as Element).closest("[data-fly],.canvas-fly")) setFly(null)
        }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("a")) e.stopPropagation()
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && (group || query || quick)) {
            e.stopPropagation()
            reset()
            input.current?.focus()
            return
          }
          if (e.key === "Escape") {
            ref.current?.querySelector("summary")?.focus()
            return
          }
          const items = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled),a"),
          )
          if (e.key === "Enter" && e.target === input.current) {
            items[0]?.click()
            return
          }
          if (items.length && ["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault()
            const i = items.indexOf(e.target as HTMLElement)
            items[
              i < 0
                ? e.key === "ArrowUp"
                  ? items.length - 1
                  : 0
                : (i + (e.key === "ArrowUp" ? -1 : 1) + items.length) % items.length
            ].focus()
          }
        }}
      >
        <label>
          <Search />
          <input
            ref={input}
            placeholder="Type to search…"
            aria-label="Search canvas commands"
            value={query}
            onChange={(e) => {
              setFly(null)
              search(e.target.value)
            }}
          />
        </label>
        <div key={query || group || String(quick)}>
          {query || quick ? (
            <>
              {quick && (
                <button onClick={reset}>
                  <ChevronLeft />
                  Quick actions
                </button>
              )}
              {results.map(row)}
              {!results.length && <p>No matching commands</p>}
            </>
          ) : group ? (
            <>
              <button onClick={() => open("")}>
                <ChevronLeft />
                {group}
              </button>
              <hr />
              {groups[group].map(row)}
            </>
          ) : (
            <>
              <button disabled>
                <MousePointer2 />
                Canvas
              </button>
              {links.map(row)}
              <hr />
              {row(["Go to dashboard", back], 0)}
              <button
                onClick={() => {
                  mode(true)
                  input.current?.focus()
                }}
              >
                Quick actions<kbd>⌘ K</kbd>
              </button>
              <hr />
              {Object.keys(groups).map((name) => (
                <button
                  key={name}
                  data-fly={name}
                  aria-expanded={fly?.name === name}
                  onMouseEnter={(e) => {
                    if (innerWidth < 640) return
                    const rect = e.currentTarget.getBoundingClientRect()
                    const start = e.currentTarget.closest("nav")!.getBoundingClientRect().top
                    setFly({
                      name,
                      top: Math.max(
                        0,
                        Math.min(
                          rect.top - start - 6,
                          innerHeight - start - 24 - groups[name].length * 30,
                        ),
                      ),
                    })
                  }}
                  onClick={() => {
                    setFly(null)
                    open(name)
                    input.current?.focus()
                  }}
                >
                  {name}
                  <ChevronRight />
                </button>
              ))}
            </>
          )}
        </div>
        {fly && !group && !quick && !query && groups[fly.name] && (
          <aside className="canvas-fly" style={{ top: fly.top }}>
            {groups[fly.name].map(row)}
          </aside>
        )}
      </nav>
    </details>
  )
}
