import { useState, type ReactNode } from "react"
import * as Menu from "@radix-ui/react-dropdown-menu"
import * as Popover from "@radix-ui/react-popover"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  startOfMonth,
  subDays,
} from "date-fns"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Smartphone,
  Tablet,
  Copy,
  File,
  Home,
  Globe,
  MousePointerClick,
  X,
} from "lucide-react"
import { FaFacebook, FaLinkedin } from "react-icons/fa"
import { FcGoogle } from "react-icons/fc"
import { FaXTwitter } from "react-icons/fa6"
import { dimensions, utms, type Breakdown } from "@/lib/analytics/breakdown"
import "./analytics-controls.css"

export type Period = { from: Date; to: Date; label: string }
function presets() {
  const to = new Date()
  return [
    ["Today", to],
    ["Yesterday", subDays(to, 1)],
    ["Last 7 days", subDays(to, 6)],
    ["Last 30 days", subDays(to, 29)],
    ["Month to date", startOfMonth(to)],
  ].map(([label, from]) => ({ label, from, to: label === "Yesterday" ? from : to })) as Period[]
}
export const initialPeriod = () => presets()[3]
export function Calendar({ period, apply }: { period: Period; apply: (v: Period) => void }) {
  const [open, toggle] = useState(false),
    [draft, set] = useState(period),
    [month, move] = useState(startOfMonth(period.to)),
    [pending, pick] = useState(false)
  const today = new Date()
  function choose(d: Date) {
    if (!pending) set({ from: d, to: d, label: "" })
    else
      set({ from: d < draft.from ? d : draft.from, to: d < draft.from ? draft.from : d, label: "" })
    pick(!pending)
  }
  return (
    <Popover.Root
      open={open}
      onOpenChange={(v) => {
        toggle(v)
        set(period)
        move(startOfMonth(period.to))
        pick(false)
      }}
    >
      <Popover.Trigger className="pa-date" aria-label="Date range">
        {format(period.from, "MMM d")} – {format(period.to, "MMM d")}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={10} collisionPadding={8} className="pa-calendar">
          <div className="pa-presets">
            {presets().map((p) => (
              <button
                key={p.label}
                aria-pressed={draft.label === p.label}
                onClick={() => {
                  set(p)
                  move(startOfMonth(p.to))
                  pick(false)
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          {[-1, 0].map((offset) => {
            const m = addMonths(month, offset)
            return (
              <div key={offset} className="pa-month">
                <button aria-label="Previous month" onClick={() => move(addMonths(month, -1))}>
                  <ChevronLeft />
                </button>
                <strong>{format(m, "MMMM yyyy")}</strong>
                <button
                  aria-label="Next month"
                  disabled={month >= startOfMonth(today)}
                  onClick={() => move(addMonths(month, 1))}
                >
                  <ChevronRight />
                </button>
                {"SMTWTFS".split("").map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
                {eachDayOfInterval({ start: m, end: endOfMonth(m) }).map((d) => {
                  const first = isSameDay(d, draft.from),
                    last = isSameDay(d, draft.to)
                  return (
                    <button
                      key={+d}
                      aria-label={format(d, "yyyy-MM-dd")}
                      style={{ gridColumnStart: d.getDay() + 1 }}
                      disabled={d > today}
                      aria-pressed={first || last || (d > draft.from && d < draft.to)}
                      data-start={first || d.getDay() === 0 || d.getDate() === 1}
                      data-end={last || d.getDay() === 6 || isSameDay(d, endOfMonth(m))}
                      data-edge={first || last}
                      onClick={() => choose(d)}
                    >
                      {d.getDate()}
                    </button>
                  )
                })}
              </div>
            )
          })}
          <footer>
            <button
              disabled={isSameDay(period.from, draft.from) && isSameDay(period.to, draft.to)}
              onClick={() => {
                apply(draft)
                toggle(false)
              }}
            >
              Apply
            </button>
          </footer>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
function Dropdown({
  title,
  children,
  filter = false,
}: {
  title: string
  children: ReactNode
  filter?: boolean
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className={filter ? "pa-filter" : "pa-switch"}>
        {title}
        {!filter && <ChevronDown />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          className="pa-menu"
          sideOffset={4}
          align={filter ? "start" : "end"}
          collisionPadding={6}
        >
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Menu.Sub>
      <Menu.SubTrigger>
        {title}
        <ChevronRight />
      </Menu.SubTrigger>
      <Menu.Portal>
        <Menu.SubContent className="pa-menu" sideOffset={6} collisionPadding={6}>
          {children}
        </Menu.SubContent>
      </Menu.Portal>
    </Menu.Sub>
  )
}
type Filters = Record<string, string>
const devices = ["Desktop", "Mobile", "Tablet", "Other"]
export function FiltersBar({
  options,
  filters,
  set,
  pages,
}: {
  options?: Breakdown["options"]
  filters: Filters
  set: (v: Filters) => void
  pages: string[]
}) {
  function group(k: string) {
    const values = Array.from(
      new Set([...(options?.[k] || []), ...(k === "Device" ? devices : k === "Page" ? pages : [])]),
    )
    return (
      <Sub title={k} key={k}>
        {values.length ? (
          values.map((v) => (
            <Menu.Item key={v} onSelect={() => set({ ...filters, [k]: v })}>
              {k === "Country" ? country(v) : v}
            </Menu.Item>
          ))
        ) : (
          <Menu.Item disabled>No data available</Menu.Item>
        )}
      </Sub>
    )
  }
  return (
    <>
      <Dropdown title="Filter…" filter>
        {dimensions.filter((k) => !utms.includes(k)).map(group)}
        <Sub title="UTM">{utms.map(group)}</Sub>
      </Dropdown>
      {Object.entries(filters).map(([k, v]) => (
        <button
          key={k}
          className="pa-chip"
          onClick={() => {
            const next = { ...filters }
            delete next[k]
            set(next)
          }}
        >
          {k} · {v}
          <X />
        </button>
      ))}
    </>
  )
}
const names = new Intl.DisplayNames(["en"], { type: "region" })
function country(v: string) {
  return /^[a-z]{2}$/i.test(v) ? names.of(v.toUpperCase()) || v : v
}
const icons: Record<string, ReactNode> = {
  "google.com": <FcGoogle />,
  "facebook.com": <FaFacebook color="#1877f2" />,
  "linkedin.com": <FaLinkedin color="#0a85cc" />,
  "twitter.com": <FaXTwitter />,
  "x.com": <FaXTwitter />,
  Desktop: <Monitor />,
  Mobile: <Smartphone />,
  Tablet: <Tablet />,
  Other: <Copy />,
}
function icon(key: string, v: string) {
  if (key === "Country" && /^[a-z]{2}$/i.test(v))
    return String.fromCodePoint(...Array.from(v.toUpperCase(), (c) => 127397 + c.charCodeAt(0)))
  if (key === "Page" || key === "CMS item") return v === "/" ? <Home /> : <File />
  if (key === "Events" || key === "Uniques") return <MousePointerClick />
  return Object.hasOwn(icons, v) ? icons[v] : <Globe />
}
const groups: Record<string, string[]> = {
  Sources: ["Referrer", "UTM"],
  Pages: ["Page", "CMS item"],
  Geography: ["Country", "Cities"],
  Devices: ["Device", "OS", "Browser"],
  Tracking: ["Uniques", "Events"],
}
const labels: Record<string, string> = { Page: "All", Country: "Countries", Device: "Type" }
export function Reports({
  data,
  search,
  pages,
  demo,
}: {
  data?: Breakdown
  search: string
  pages: string[]
  demo: boolean
}) {
  const [modes, set] = useState<Filters>({})
  return (
    <div className="pp-groups">
      {Object.entries(groups).map(([title, keys]) => {
        const key = modes[title] || keys[0]
        const rows = data?.rows[key] || []
        const total = rows.reduce((s, [, v]) => s + v, 0)
        const examples: Record<string, string[]> = {
          Page: pages,
          Device: devices,
          Country: ["US", "GB", "NL", "FR", "DE"],
          Referrer: ["google.com", "twitter.com", "facebook.com", "linkedin.com"],
        }
        const list: [string, number][] = rows.length
          ? rows
          : ((demo ? examples[key] : undefined) || []).map((v) => [v, 0])
        const visible = list.filter(([v]) =>
          (key === "Country" ? country(v) : v).toLowerCase().includes(search.toLowerCase()),
        )
        const choice = (k: string) => (
          <Menu.Item key={k} onSelect={() => set({ ...modes, [title]: k })}>
            {labels[k] || k}
          </Menu.Item>
        )
        return (
          <section key={title}>
            <div className="pp-row">
              {title}
              <Dropdown title={labels[key] || (utms.includes(key) ? "UTM " + key : key)}>
                {keys.map((k) =>
                  k === "UTM" ? (
                    <Sub key={k} title="UTM">
                      {utms.map(choice)}
                    </Sub>
                  ) : (
                    choice(k)
                  ),
                )}
              </Dropdown>
            </div>
            <div className="pa-list">
              {visible.map(([v, n]) => (
                <div className="pp-row" key={v}>
                  <p>
                    {icon(key, v)}
                    <span>
                      {key === "Country" ? country(v) : key === "Page" && v === "/" ? "Home" : v}
                    </span>
                  </p>
                  <span title={String(n)}>
                    {demo ? "–" : title === "Sources" ? Math.round((n * 100) / total) + "%" : n}
                  </span>
                </div>
              ))}
              {!visible.length && (
                <p>
                  {search
                    ? "No matches"
                    : "No data available for the selected filter or time period."}
                </p>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
