"use client"
import { useEffect, useState, useId } from "react"
import { AreaChart, Area, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ArrowUpRight } from "lucide-react"
import type { AnalyticsQueryResult } from "@/lib/analytics/types"
import { useText } from "./Preferences"
import "./site-services.css"

const metrics = [
  ["Visitors", "uniqueVisitors", "visitors"],
  ["Page views", "totalViews", "views"],
  ["Sessions", "sessions", "sessions"],
] as const
export function useTraffic(siteId?: string) {
  const [period, choose] = useState(7),
    [metric, select] = useState(0),
    [attempt, retry] = useState(0)
  const [report, set] = useState<AnalyticsQueryResult | null>(),
    [limited, limit] = useState(false)
  useEffect(() => {
    if (!siteId) return
    const c = new AbortController()
    set(undefined)
    limit(false)
    fetch("/api/analytics/" + siteId + "/query?preset=last" + period + "Days&compareMode=previous_period", {
      signal: c.signal,
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) {
          if (!c.signal.aborted) limit(r.status === 429)
          throw Error()
        }
        const data = await r.json()
        if (!c.signal.aborted) set(data?.cardMetrics && Array.isArray(data.viewsOverTime) ? data : null)
      })
      .catch(() => {
        if (!c.signal.aborted) set(null)
      })
    return () => c.abort()
  }, [siteId, period, attempt])
  return { period, choose, metric, select, attempt, retry, report, limited }
}
type Traffic = ReturnType<typeof useTraffic>
export function TrafficCard({ siteId, traffic }: { siteId: string; traffic: Traffic }) {
  const { period, choose, metric, select, attempt, retry, report, limited } = traffic
  const t = useText(),
    gradient = useId().replace(/:/g, "")
  return (
    <section className="pt-card sv-traffic">
      <header>
        <strong>{t("Analytics")}</strong>
        <div className="sv-period">
          {[7, 14, 30].map((n) => (
            <button key={n} aria-pressed={period === n} onClick={() => choose(n)}>
              {n} {t("days")}
            </button>
          ))}
        </div>
        <a href={"/dashboard/" + siteId + "?panel=analytics"}>
          {t("See details")}
          <ArrowUpRight />
        </a>
      </header>
      {report === undefined ? (
        <p role="status">{t("Loading…")}</p>
      ) : !report ? (
        <p role="status">
          {t(limited ? "Too many requests. Try again later." : "Analytics unavailable")}{" "}
          <button onClick={() => retry(attempt + 1)}>{t("Retry")}</button>
        </p>
      ) : (
        <>
          <div className="sv-totals">
            {metrics.map(([label, key], i) => {
              const m = report.cardMetrics[key]
              return (
                <button key={key} aria-pressed={i === metric} onClick={() => select(i)}>
                  {t(label)}
                  <strong>
                    {m.value.toLocaleString()}{" "}
                    {m.previous > 0 && (
                      <small data-trend={m.trend}>
                        {m.percent > 0 ? "+" : ""}
                        {Number(m.percent.toFixed(1))}%
                      </small>
                    )}
                  </strong>
                  <small>
                    {t("Previous period")} · {m.previous.toLocaleString()}
                  </small>
                </button>
              )
            })}
          </div>
          {report.viewsOverTime.length && report.cardMetrics[metrics[metric][1]].value > 0 ? (
            <ResponsiveContainer width="100%" height={185}>
              <AreaChart data={report.viewsOverTime} margin={{ top: 8, right: 22, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#7854eb" stopOpacity=".25" />
                    <stop offset="100%" stopColor="#7854eb" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={18}
                  fontSize={11}
                  stroke="var(--subtle)"
                />
                <YAxis
                  width={46}
                  fontSize={11}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  stroke="var(--subtle)"
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--paper)",
                    borderRadius: 12,
                    border: "1px solid var(--line)",
                  }}
                />
                <Area
                  name={t(metrics[metric][0])}
                  dataKey={metrics[metric][2]}
                  type="monotone"
                  stroke="#7854eb"
                  strokeWidth={2}
                  fill={"url(#" + gradient + ")"}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p>{t("No traffic recorded for this period.")}</p>
          )}
        </>
      )}
    </section>
  )
}

export function TrafficSummary({ traffic, siteId }: { traffic: Traffic; siteId: string }) {
  const t = useText()
  const { period, report } = traffic
  const uid = useId().replace(/:/g, "")
  return (
    <>
      {metrics.slice(0, 2).map(([label, key, series]) => {
        const m = report?.cardMetrics[key]
        const values = report?.viewsOverTime.map((row) => row[series]) || []
        const peak = Math.max(1, ...values)
        const points = values.map((v, i) => [
          2 + (i * 58) / Math.max(1, values.length - 1),
          24 - (20 * v) / peak,
        ])
        const last = points.at(-1),
          id = uid + series
        const path = points.reduce((d, [x, y], i) => {
          if (!i) return "M" + x + " " + y
          const [px, py] = points[i - 1],
            mid = (px + x) / 2
          return d + " C" + mid + " " + py + " " + mid + " " + y + " " + x + " " + y
        }, "")
        return (
          <a key={key} href={"/dashboard/" + siteId + "?panel=analytics"}>
            <span>
              {t(label)} · {period} {t("days")}
            </span>
            <b>
              {m ? m.value.toLocaleString() : "—"}{" "}
              {m && m.previous > 0 && (
                <small data-trend={m.trend}>
                  {m.percent > 0 ? "+" : ""}
                  {Number(m.percent.toFixed(1))}%
                </small>
              )}
            </b>
            {last && values.length > 1 && (
              <svg className="ov-spark" viewBox="0 0 64 30" aria-hidden="true">
                <defs>
                  <linearGradient id={id} x2="0" y2="1">
                    <stop stopColor="currentColor" stopOpacity=".22" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={path + " V30 H2 Z"} fill={"url(#" + id + ")"} />
                <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
                <circle
                  cx={last[0]}
                  cy={last[1]}
                  r="3.5"
                  fill="currentColor"
                  stroke="white"
                  strokeWidth="1.5"
                />
              </svg>
            )}
          </a>
        )
      })}
    </>
  )
}
