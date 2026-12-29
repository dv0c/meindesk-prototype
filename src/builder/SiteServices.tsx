"use client"
import { useEffect, useState, useRef } from "react"
import { ArrowUpRight, Monitor, Smartphone, ShieldCheck, HardDrive, Globe, History } from "lucide-react"
import { useText } from "./Preferences"
import { sitePanels, publicHomepage, type SitePanel } from "./sitePanels"
import "./dashboard.css"
import "./site-services.css"

type Props = {
  section: SitePanel
  site: { id: string; title: string; owner: boolean; status: string; url: string | null }
  usage?: { used: number; limit: number; plan: string }
  members?: number
  domains: {
    host: string
    active: boolean
    dns: boolean
    verified: boolean
    expires?: string
    checked?: string
  }[]
  events: { host: string; message: string; at: string }[]
}

export function SiteServices({ section, site, domains, events, usage, members }: Props) {
  const t = useText()
  const base = "/dashboard/" + site.id,
    settings = base + "/projects/settings/"
  const url = publicHomepage(site.url)
  const date = (v?: string) => (v ? new Date(v).toLocaleDateString() : t("Not checked"))
  const mb = (v: number) => Number((v / 1e6).toFixed(2)).toLocaleString() + " MB"
  return (
    <div className="pt sv">
      <div className="pt-heading">
        <h1>{t(sitePanels[section])}</h1>
        <a className="pt-action" href={base}>
          {t("Overview")}
          <ArrowUpRight />
        </a>
      </div>
      {section === "hosting" && usage && (
        <div className="sv-columns">
          <section className="pt-card">
            <h2>
              <Globe />
              {t("Website details")}
            </h2>
            <dl>
              <div>
                <dt>{t("Website name")}</dt>
                <dd>{site.title}</dd>
              </div>
              <div>
                <dt>{t("Status")}</dt>
                <dd>{t(site.status)}</dd>
              </div>
              <div>
                <dt>{t("Address")}</dt>
                <dd>
                  {url && site.status === "Published" ? (
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      {url}
                      <ArrowUpRight />
                    </a>
                  ) : (
                    url || "—"
                  )}
                </dd>
              </div>
            </dl>
            <footer>
              <a className="pt-action" href={settings + "domains"}>
                {t("Manage domains")}
              </a>
            </footer>
          </section>
          <section className="pt-card">
            <h2>
              <HardDrive />
              {t("Resource usage")}
            </h2>
            <dl>
              <div>
                <dt>{t("Plan")}</dt>
                <dd>{usage.plan}</dd>
              </div>
              <div>
                <dt>{t("Media storage")}</dt>
                <dd>
                  {mb(usage.used)} / {mb(usage.limit)}
                </dd>
              </div>
              <div>
                <dt>{t("Available")}</dt>
                <dd>{mb(Math.max(0, usage.limit - usage.used))}</dd>
              </div>
            </dl>
            <footer>
              <progress aria-label={t("Media storage")} max={usage.limit} value={usage.used} />
              {Math.round((usage.used / usage.limit) * 100)}%
            </footer>
          </section>
        </div>
      )}
      {section === "security" && (
        <>
          <div className="sv-columns">
            <section className="pt-card">
              <h2>
                <ShieldCheck />
                {t("Domains and SSL")}
              </h2>
              <dl>
                <div>
                  <dt>{t("Website address")}</dt>
                  <dd>{url || "—"}</dd>
                </div>
              </dl>
              {!domains.length && <p>{t("No custom domain checks available.")}</p>}
              {domains.map((d) => (
                <dl key={d.host}>
                  <div>
                    <dt>{d.host}</dt>
                    <dd className="sv-badge" data-active={d.active}>
                      {t(d.active ? "Verified" : "Review domain")}
                    </dd>
                  </div>
                  <div>
                    <dt>DNS · TXT</dt>
                    <dd>
                      {t(d.dns ? "Connected" : "Pending")} · {t(d.verified ? "Verified" : "Pending")}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("Certificate expiry")}</dt>
                    <dd>{d.expires ? date(d.expires) : "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("Last check")}</dt>
                    <dd>{date(d.checked)}</dd>
                  </div>
                </dl>
              ))}
              <footer>
                <a className="pt-action" href={settings + "domains"}>
                  {t("Manage domains")}
                </a>
              </footer>
            </section>
            <section className="pt-card">
              <h2>{t("Website access")}</h2>
              <dl>
                <div>
                  <dt>{t("Your role")}</dt>
                  <dd>{t(site.owner ? "Owner" : "Member")}</dd>
                </div>
                {members !== undefined && (
                  <div>
                    <dt>{t("Team members")}</dt>
                    <dd>{members}</dd>
                  </div>
                )}
              </dl>
              <footer>
                {site.owner && (
                  <>
                    <a className="pt-action" href={settings + "team"}>
                      {t("Team access")}
                    </a>
                    <a className="pt-action" href={base + "?panel=links"}>
                      {t("Preview links")}
                    </a>
                  </>
                )}
                <a className="pt-action" href="/dashboard/account?tab=Security">
                  {t("Account security")}
                </a>
              </footer>
            </section>
          </div>
          {site.owner && (
            <section className="pt-card">
              <h2>
                <History />
                {t("Domain history")}
              </h2>
              {!events.length ? (
                <p>{t("No domain events yet.")}</p>
              ) : (
                <dl>
                  {events.map((e, i) => (
                    <div key={i}>
                      <dt>
                        {e.host}
                        <br />
                        {new Date(e.at).toLocaleString()}
                      </dt>
                      <dd>{e.message}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )}
        </>
      )}
      {section === "performance" && (
        <SpeedTest url={site.status === "Published" ? url : null} id={site.id} />
      )}
    </div>
  )
}

type Result = { device: string; score: number; at: number; lcp?: string; cls?: string; blocking?: string }
function SpeedTest({ url, id }: { url: string | null; id: string }) {
  const t = useText(),
    [device, select] = useState("mobile"),
    [busy, setBusy] = useState(false),
    [error, fail] = useState("")
  const [past, set] = useState<Result[]>([])
  const key = "prototype:speed:" + id + ":" + url
  const request = useRef<AbortController | null>(null)
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) || "[]")
      if (Array.isArray(saved))
        set(
          saved
            .filter(
              (row) =>
                row &&
                typeof row.device === "string" &&
                Number.isFinite(row.score) &&
                Number.isFinite(row.at) &&
                [row.lcp, row.cls, row.blocking].every((v) => v == null || typeof v === "string"),
            )
            .slice(0, 10),
        )
    } catch {}
    return () => request.current?.abort()
  }, [key])
  async function analyze() {
    if (!url || busy) return
    const c = new AbortController()
    request.current = c
    setBusy(true)
    fail("")
    const timer = setTimeout(() => c.abort(), 90000)
    try {
      const params = new URLSearchParams({ url, strategy: device, category: "performance" })
      const res = await fetch("https://www.googleapis.com/pagespeedonline/v5/runPagespeed?" + params, {
        signal: c.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      })
      if (res.status === 429) {
        fail("PageSpeed quota reached. Try later or open PageSpeed Insights.")
        return
      }
      if (!res.ok) throw Error()
      const result = (await res.json()).lighthouseResult
      const score = result?.categories?.performance?.score
      if (typeof score !== "number" || result.runtimeError) throw Error()
      const audit = (name: string) => result.audits?.[name]?.displayValue
      const rows = [
        {
          device,
          at: Date.now(),
          score: Math.round(score * 100),
          lcp: audit("largest-contentful-paint"),
          cls: audit("cumulative-layout-shift"),
          blocking: audit("total-blocking-time"),
        },
        ...past,
      ].slice(0, 10)
      set(rows)
      try {
        localStorage.setItem(key, JSON.stringify(rows))
      } catch {}
    } catch {
      fail("Test unavailable. Try again or open PageSpeed Insights.")
    } finally {
      clearTimeout(timer)
      setBusy(false)
    }
  }
  return (
    <>
      <section className="pt-card">
        <h2>{t("Website speed test")}</h2>
        {!url ? (
          <p>{t("Publish your website to test its public homepage.")}</p>
        ) : (
          <>
            <p>
              {t("Analyze sends this public homepage to Google PageSpeed Insights.")} <strong>{url}</strong>
            </p>
            <footer>
              {(["mobile", "desktop"] as const).map((d) => (
                <button
                  key={d}
                  disabled={busy}
                  className="pt-action"
                  aria-pressed={device === d}
                  onClick={() => select(d)}
                >
                  {d === "mobile" ? <Smartphone /> : <Monitor />}
                  {t(d === "mobile" ? "Mobile" : "Desktop")}
                </button>
              ))}
              <button className="pt-primary" disabled={busy} onClick={analyze}>
                {t(busy ? "Analyzing…" : "Analyze")}
              </button>
              <a
                href={
                  "https://pagespeed.web.dev/analysis?url=" +
                  encodeURIComponent(url) +
                  "&form_factor=" +
                  device
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                PageSpeed Insights
                <ArrowUpRight />
              </a>
            </footer>
            {error && <p role="alert">{t(error)}</p>}
          </>
        )}
      </section>
      <section className="pt-card" aria-live="polite">
        <h2>
          <History />
          {t("Past results")} · {t("This browser")}
        </h2>
        {!past.length ? (
          <p>{t("No speed tests yet.")}</p>
        ) : (
          <dl>
            {past.map((r) => (
              <div key={r.at}>
                <dt>
                  {new Date(r.at).toLocaleString()} · {t(r.device === "mobile" ? "Mobile" : "Desktop")}
                  <br />
                  LCP {r.lcp || "—"} · CLS {r.cls || "—"} · TBT {r.blocking || "—"}
                </dt>
                <dd>{r.score}/100</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  )
}
