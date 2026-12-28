"use client"
import { VisualEditorGate } from "./VisualEditorGate"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { studios, type StudioName } from "./studios"
import "./builder-loader.css"

import "./workspace.css"

// The route fallback, local workspace and canvas can mount separate loaders
// during one navigation. Continue the same stroke across those handoffs.
let introStart = 0
let lastUnmount = -Infinity
function syncIntro(node: SVGTextElement | null) {
  const now = performance.now()
  if (!node) {
    lastUnmount = now
    return
  }
  if (now - lastUnmount > 200 && !document.querySelector(".pt-intro text[data-running]")) {
    introStart = now
  }
  node.dataset.running = "true"
  node.style.animationDelay = "-" + (now - introStart) + "ms"
}

function BuilderLoader({ leaving = false }: { leaving?: boolean }) {
  return (
    <div
      className="pt-loading"
      role="status"
      aria-label="Loading PROTOTYPE"
      data-leaving={leaving}
      aria-hidden={leaving || undefined}
    >
      <svg className="pt-intro" viewBox="0 0 640 120" aria-hidden="true">
        <text
          ref={syncIntro}
          x="320"
          y="62"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="92"
          fontWeight="bold"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="currentColor"
        >
          PROTOTYPE
        </text>
      </svg>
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
      const drawing = document.querySelector(".pt-intro text")?.getAnimations()[0]
      Promise.allSettled([document.fonts.ready, image?.decode?.(), drawing?.finished]).then(() => {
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
  const site = /^\/prototype\/([^/]+)\/builder(?:\/|$)/.exec(path)?.[1]
  return site ? (
    <VisualEditorGate back={site === "try" ? "/prototype" : "/dashboard/" + site}>
      <BuilderLoader />
    </VisualEditorGate>
  ) : (
    <WorkspaceSkeleton path={path} />
  )
}
export { StudioPending as DashboardPending }
