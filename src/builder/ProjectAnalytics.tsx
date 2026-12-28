import { useStudies } from "./StudyPanel"
import { Calendar, FiltersBar, Reports, initialPeriod } from "./AnalyticsControls"
import type { Breakdown } from "@/lib/analytics/breakdown"
import { format, eachDayOfInterval } from "date-fns"
import { useEffect, useState } from "react"
import { LineChart, Line, Tooltip, ResponsiveContainer, XAxis } from "recharts"
import { Home, Search, RotateCw } from "lucide-react"
import type { AnalyticsQueryResult } from "@/lib/analytics/types"

type Report = AnalyticsQueryResult & {
  breakdown: Breakdown
  liveVisitors: number
  meta: { to: string }
}
type Funnel = { label: string; steps: { name: string; count: number; dropOffPercent: number }[] }
const funnels = { "search-to-contact": "Search → Contact", "landing-to-share": "Landing → Share" }
export function ProjectAnalytics({
  siteId,
  pages,
  tracking,
  layers,
  layerTest,
}: {
  layers?: import("@/lib/analytics/experiments").LayerChoice[]
  layerTest?: string
  siteId: string
  pages: string[]
  tracking?: string[]
}) {
  const [period, range] = useState(initialPeriod),
    [filters, filter] = useState<Record<string, string>>({}),
    [search, find] = useState(""),
    [id, select] = useState(layerTest ? "new" : ""),
    [revision, refresh] = useState(0)
  const [data, set] = useState<Report>(),
    [flow, show] = useState<Funnel>(),
    [error, fail] = useState(false)
  const demo = siteId === "try"
  const studies = useStudies(
    siteId,
    pages,
    id,
    select,
    period,
    revision,
    search,
    tracking,
    layers,
    layerTest,
  )
  const custom = !!id && !Object.hasOwn(funnels, id)
  useEffect(() => {
    if (demo || custom) return
    const c = new AbortController()
    const params = new URLSearchParams({
      from: format(period.from, "yyyy-MM-dd") + "T00:00:00",
      to: format(period.to, "yyyy-MM-dd") + "T00:00:00",
      compareMode: "none",
      ...(id ? { id } : { breakdown: "1", live: "1" }),
    })
    if (!id) for (const [k, v] of Object.entries(filters)) params.set("by." + k, v)
    set(undefined)
    show(undefined)
    fail(false)
    fetch("/api/analytics/" + siteId + "/" + (id ? "funnels" : "query") + "?" + params, {
      signal: c.signal,
      cache: "no-store",
    })
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then((value) => {
        if (!c.signal.aborted) {
          if (id) show(value)
          else set(value)
        }
      })
      .catch(() => {
        if (!c.signal.aborted) fail(true)
      })
    return () => c.abort()
  }, [period, filters, revision, id, siteId, demo, custom])
  const m = data?.cardMetrics
  const daysByDate = new Map(data?.viewsOverTime.map((row) => [row.date, row]))
  const series = eachDayOfInterval({ start: period.from, end: period.to }).map((day) => {
    const date = format(day, "MMM d")
    const point = daysByDate.get(format(day, "yyyy-MM-dd"))
    return { date, views: point?.views ?? 0, visitors: point?.visitors ?? 0 }
  })
  return (
    <>
      <aside>
        <label className="pp-search">
          <Search />
          <input placeholder="Search…" value={search} onChange={(e) => find(e.target.value)} />
        </label>
        <h4>Analytics</h4>
        <button aria-pressed={!id} onClick={() => studies.open("")}>
          <Home />
          Overview
        </button>
        {studies.section("funnel")}
        {Object.entries(funnels)
          .filter(([, label]) => label.toLowerCase().includes(search.toLowerCase()))
          .map(([k, label]) => (
            <button key={k} aria-pressed={id === k} onClick={() => studies.open(k)}>
              {label}
            </button>
          ))}
        {studies.section("test")}
        {!custom && studies.error && <p role="alert">{studies.error}</p>}
      </aside>
      <main className="pp-report">
        <div className="pp-row pa-tools">
          {!id && (
            <FiltersBar
              options={data?.breakdown.options}
              filters={filters}
              set={filter}
              pages={pages}
            />
          )}
          <button title="Refresh analytics" onClick={() => refresh(revision + 1)}>
            <RotateCw />
          </button>
          <Calendar period={period} apply={range} />
        </div>
        {custom ? (
          studies.panel
        ) : error ? (
          <p role="alert">Could not load analytics. Refresh to retry.</p>
        ) : !demo && !data && !flow ? (
          <p>Loading analytics…</p>
        ) : id ? (
          <>
            <h2>{flow?.label || "Funnel"}</h2>
            {flow?.steps.map((s, i) => (
              <div className="pp-row" key={i}>
                {i + 1}. {s.name}
                <span>
                  {s.count} · {s.dropOffPercent}% drop-off
                </span>
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="pp-stats">
              {Object.entries({
                "Live visitors": data?.liveVisitors,
                "Unique visitors": m?.uniqueVisitors.value,
                "Total pageviews": m?.totalViews.value,
                "Bounce rate": m?.sessions.value ? m.bounceRate.value + "%" : null,
                "Average session": m?.sessions.value ? m.avgSessionDuration.value : null,
              }).map(([label, v], i) => (
                <div
                  key={label}
                  title={!i ? "Active in the last five minutes at refresh" : undefined}
                >
                  {label}
                  {!i && <span style={{ color: "#09f" }}> ●</span>}
                  <strong>{v ?? "—"}</strong>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={225}>
              <LineChart data={series} margin={{ top: 18, left: 2, right: 2, bottom: 3 }}>
                <XAxis dataKey="date" hide />
                <Tooltip
                  contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: 12 }}
                />
                <Line
                  dataKey="views"
                  name="Pageviews"
                  stroke="#09f"
                  dot={series.length === 1}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="visitors"
                  name="Visitors"
                  stroke="#aaa"
                  strokeDasharray="3 3"
                  dot={series.length === 1}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="pp-row">
              <p>{series[0].date}</p>
              <p>{series[series.length - 1].date}</p>
            </div>
            <Reports data={data?.breakdown} search={search} pages={pages} demo={demo} />
          </>
        )}
        {demo && <p>Local preview · Analytics are available on published projects.</p>}
      </main>
    </>
  )
}
