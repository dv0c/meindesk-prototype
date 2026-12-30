import { useId, useMemo, useRef, useState, useEffect } from "react"
import Fuse from "fuse.js"
import {
  Search,
  X,
  CornerDownLeft,
  ArrowUpRight,
  History,
  Plus,
  Check,
  SearchX,
  type LucideIcon,
} from "lucide-react"
import { SiteIcon } from "./SiteIcon"
import { usePreferences } from "./Preferences"
import "./workspace-search.css"

type Item = {
  label: string
  href: string
  icon: LucideIcon
  favicon?: string
  category: string
  kind?: string
  alias?: string
}
const historyKey = "prototype:finder:recent"
function recent(): string[] {
  try {
    const data = JSON.parse(sessionStorage.getItem(historyKey) || "[]")
    return Array.isArray(data) ? data.filter((h) => typeof h === "string").slice(0, 5) : []
  } catch {
    return []
  }
}
function save(links: string[]) {
  try {
    sessionStorage.setItem(historyKey, JSON.stringify(links))
  } catch {}
}

export function WorkspaceSearch({
  items,
  switching,
  current,
  close,
}: {
  items: Item[]
  switching: boolean
  current: string
  close: () => void
}) {
  const { lang } = usePreferences()
  const el = lang === "el"
  const [query, type] = useState(""),
    [scope, filter] = useState("All"),
    [at, select] = useState(0),
    [history, remember] = useState(recent)
  const input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null)
  const id = useId()
  const names: Record<string, string> = el
    ? {
        All: "Όλα",
        Websites: "Ιστότοποι",
        Tools: "Εργαλεία",
        Content: "Περιεχόμενο",
        Settings: "Ρυθμίσεις",
        page: "Σελίδα",
        article: "Άρθρο",
        widget: "Widget",
        template: "Πρότυπο",
      }
    : {}
  const categories = ["All", "Websites", "Tools", "Content", "Settings"].filter(
    (c) => c === "All" || items.some((x) => x.category === c),
  )
  const index = useMemo(
    () =>
      new Fuse(items, {
        keys: [{ name: "label", weight: 4 }, "kind", "alias"],
        threshold: 0.34,
        ignoreLocation: true,
        ignoreDiacritics: true,
        includeMatches: true,
        includeScore: true,
      }),
    [items],
  )
  const q = query.trim()
  const matches = useMemo(
    () =>
      q
        ? index
            .search(q)
            .map((hit) => ({
              item: hit.item,
              ranges: hit.matches?.find((m) => m.key === "label")?.indices ?? [],
            }))
        : items.map((item) => ({ item, ranges: [] })),
    [index, q, items],
  )
  const filtered = matches.filter((m) => scope === "All" || m.item.category === scope)
  const initial = !q && scope === "All" && !switching
  const last = initial ? history.flatMap((h) => filtered.filter((m) => m.item.href === h)) : []
  const rows = initial ? [...last, ...filtered.filter((m) => !last.includes(m))] : filtered
  const active = Math.min(at, rows.length - 1)
  function reset() {
    select(0)
    list.current?.scrollTo(0, 0)
    input.current?.focus()
  }
  useEffect(() => {
    list.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" })
  }, [at, q, scope])
  function keys(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === "Escape") {
      e.preventDefault()
      close()
      return
    }
    if (!rows.length) return
    if (e.key === "Enter") {
      e.preventDefault()
      list.current?.querySelector<HTMLAnchorElement>("[aria-selected=true]")?.click()
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      select((active + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length)
    }
  }
  return (
    <div className="finder-shell">
      <div className="finder-input">
        <Search size={22} />
        <input
          ref={input}
          role="combobox"
          aria-expanded="true"
          aria-controls={id}
          aria-activedescendant={active >= 0 ? id + active : undefined}
          aria-autocomplete="list"
          aria-label="Search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            type(e.target.value)
            reset()
          }}
          onKeyDown={keys}
          placeholder={
            switching
              ? el
                ? "Αναζήτηση ιστοτόπων"
                : "Search websites"
              : el
                ? "Αναζήτηση σε ιστότοπους, εργαλεία και περιεχόμενο"
                : "Search websites, tools and content…"
          }
        />
        {query && (
          <button
            aria-label="Clear search"
            onClick={() => {
              type("")
              reset()
            }}
          >
            <X size={16} />
          </button>
        )}
        <button className="finder-esc" aria-label="Close" onClick={close}>
          Esc
        </button>
      </div>
      {!switching && (
        <nav>
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={scope === c}
              onClick={() => {
                filter(c)
                reset()
              }}
            >
              {names[c] || c}
            </button>
          ))}
        </nav>
      )}
      <div className="finder-list" ref={list} id={id} role="listbox" aria-label="Results">
        {rows.map(({ item, ranges }, i) => {
          const Icon = item.icon
          const label = item.kind || item.category
          return (
            <div key={item.href} role="presentation">
              {i === 0 && last.length > 0 && (
                <div className="finder-section">
                  <History size={14} />
                  {el ? "Πρόσφατα" : "Recent"}
                  <button
                    onClick={() => {
                      remember([])
                      save([])
                      reset()
                    }}
                  >
                    {el ? "Καθαρισμός" : "Clear"}
                  </button>
                </div>
              )}
              {i === last.length && (
                <div className="finder-section">
                  {q
                    ? el
                      ? "Αποτελέσματα"
                      : "Results"
                    : initial
                      ? el
                        ? "Προτάσεις"
                        : "Suggestions"
                      : switching
                        ? el
                          ? "Ιστότοποι"
                          : "Websites"
                        : names[scope] || scope}
                </div>
              )}
              <a
                role="option"
                aria-selected={active === i}
                id={id + i}
                tabIndex={-1}
                href={item.href}
                onMouseMove={() => {
                  if (active !== i) select(i)
                }}
                onClick={() =>
                  save([item.href, ...history.filter((h) => h !== item.href)].slice(0, 5))
                }
              >
                <span className="finder-icon">
                  <SiteIcon src={item.favicon} size={22}>
                    <Icon size={17} />
                  </SiteIcon>
                </span>
                <span className="finder-name">
                  {ranges.length
                    ? Array.from(item.label.matchAll(/./gu), (m) =>
                        ranges.some(([a, b]) => m.index! >= a && m.index! <= b) ? (
                          <mark key={m.index}>{m[0]}</mark>
                        ) : (
                          m[0]
                        ),
                      )
                    : item.label}
                </span>
                {switching && current === item.href ? (
                  <Check size={16} />
                ) : (
                  <small>{names[label] || label}</small>
                )}
                {i === active ? <CornerDownLeft size={16} /> : <ArrowUpRight size={15} />}
              </a>
            </div>
          )
        })}
        {!rows.length && (
          <div className="finder-empty">
            <SearchX size={32} />
            <strong>{el ? "Δεν βρέθηκαν αποτελέσματα" : "No results found"}</strong>
            <button
              onClick={() => {
                if (matches.length) filter("All")
                else type("")
                reset()
              }}
            >
              {matches.length
                ? el
                  ? "Όλες οι κατηγορίες"
                  : "Search all categories"
                : el
                  ? "Νέα αναζήτηση"
                  : "Clear search"}
            </button>
          </div>
        )}
      </div>
      <footer>
        <span role="status">
          {rows.length} {el ? "αποτελέσματα" : rows.length === 1 ? "result" : "results"}
        </span>
        {switching ? (
          <a href="/dashboard?new=1">
            <Plus size={14} />
            {el ? "Νέος ιστότοπος" : "Add website"}
          </a>
        ) : (
          <div>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {el ? "Πλοήγηση" : "Navigate"} <kbd>↵</kbd> {el ? "Άνοιγμα" : "Open"}
          </div>
        )}
      </footer>
    </div>
  )
}
