"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { studios, type StudioName } from "./studios"
import "./builder-loader.css"

import "./workspace.css"

function BuilderLoader({ leaving = false }: { leaving?: boolean }) {
  return (
    <div
      className="pt-loading"
      role="status"
      data-leaving={leaving}
      aria-hidden={leaving || undefined}
    >
      <div>
        <svg className="pt-intro" viewBox="0 0 96 92" fill="none" aria-hidden="true">
          {["#683315", "#cc580c", "#ff780e"].map((fill, i) => (
            <rect
              key={fill}
              x={12 + i * 9}
              y={24 - i * 8}
              width="54"
              height="54"
              rx="13"
              fill={fill}
            />
          ))}
          <path d="M50 49V21h10a9 9 0 0 1 0 18H50" stroke="white" strokeWidth="6" />
          <path
            d="M71 51l20 15-10 1-5 10z"
            fill="#121215"
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <div className="pt-loading-track">
          <i />
        </div>
        <small>Opening Page Builder</small>
      </div>
    </div>
  )
}

// Keep the route fallback visible until the initial canvas has dimensions.
// An unavailable image or font must never block access to the editor.
export function StudioEntrance() {
  const [phase, setPhase] = useState<"opening" | "leaving" | "done">("opening")
  useEffect(() => {
    let cancelled = false,
      frame = 0
    const reveal = () => {
      if (!cancelled) {
        clearTimeout(timeout)
        setPhase("leaving")
      }
    }
    const timeout = setTimeout(reveal, 1400)
    frame = requestAnimationFrame(() => {
      const image = document.querySelector<HTMLImageElement>(".fr-current .md-site img")
      Promise.allSettled([document.fonts.ready, image?.decode?.()]).then(() => {
        if (cancelled) return
        frame = requestAnimationFrame(reveal)
      })
    })
    return () => {
      cancelled = true
      clearTimeout(timeout)
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    if (phase !== "leaving") return
    const timer = setTimeout(
      () => setPhase("done"),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 340,
    )
    return () => clearTimeout(timer)
  }, [phase])
  return phase === "done" ? null : <BuilderLoader leaving={phase === "leaving"} />
}

function Lines({ count = 5 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} />
      ))}
    </>
  )
}

function WorkspaceSkeleton({ path }: { path: string }) {
  const [, area, site, studio, id] = path.split("/")
  const dashboard = area === "dashboard"
  const home = dashboard && !site
  const profile = dashboard && site === "account"
  const settings = profile || (dashboard && id === "settings")
  const editor = !dashboard && (id || site === "try")
  const article = editor && studio === "articles"
  const label = dashboard
    ? settings
      ? "settings"
      : "dashboard"
    : studios[studio as StudioName] || "workspace"
  if (editor)
    return (
      <div
        className="pt-sk pt-sk-editor"
        data-article={!!article}
        role="status"
        aria-label={"Loading " + label}
      >
        <header>
          <Lines count={3} />
        </header>
        {!article && (
          <aside>
            <Lines count={9} />
          </aside>
        )}
        <main>
          <i />
          <Lines count={4} />
          <div />
          <Lines count={4} />
        </main>
        <aside>
          <Lines count={8} />
        </aside>
      </div>
    )
  return (
    <div
      className={"pt-sk ws" + (home || profile ? " ws-global" : "")}
      role="status"
      aria-label={"Loading " + label}
    >
      <header className="ws-head">
        <Lines count={2} />
      </header>
      <div className="ws-body">
        <aside className="ws-nav">
          <Lines count={profile ? 4 : home ? 7 : 12} />
        </aside>
        <main className="ws-main">
          <div className={settings ? "ws-settings" + (profile ? " ws-profile" : "") : ""}>
            <div className="pt-sk-title">
              <Lines count={settings ? 1 : 2} />
            </div>
            {settings ? (
              <>
                <nav>
                  <Lines count={profile ? 3 : 6} />
                </nav>
                {!profile && (
                  <div className="pt-sk-description">
                    <Lines count={2} />
                  </div>
                )}
                <div className="ws-settings-card">
                  <Lines count={6} />
                </div>
              </>
            ) : (
              <>
                {home && (
                  <div className="pt-sk-banner">
                    <Lines count={3} />
                  </div>
                )}
                {!home && (dashboard || studio === "store") && (
                  <div className="pt-sk-stats">
                    <Lines count={3} />
                  </div>
                )}
                <div className="pt-sk-table">
                  {Array.from({ length: 6 }, (_, i) => (
                    <div key={i}>
                      <Lines count={4} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function StudioPending() {
  const path = usePathname()
  return /^\/prototype\/[^/]+\/builder(?:\/|$)/.test(path) ? (
    <BuilderLoader />
  ) : (
    <WorkspaceSkeleton path={path} />
  )
}
export { StudioPending as DashboardPending }
