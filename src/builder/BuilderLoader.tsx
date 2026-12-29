"use client"
import {usePreferences} from "./Preferences"
import "./preferences.css"
import { VisualEditorGate } from "./VisualEditorGate"

import { useEffect, useId, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { studios, type StudioName } from "./studios"
import "./builder-loader.css"

import "./workspace.css"

// The route fallback, local workspace and canvas can mount separate loaders
// during one navigation. Continue the same animation across those handoffs.
let introStart = 0
let lastUnmount = -Infinity
function syncIntro(node: SVGSVGElement | null) {
  const now = performance.now()
  if (!node) {
    lastUnmount = now
    return
  }
  if (now - lastUnmount > 200 && !document.querySelector(".pt-intro[data-running]")) {
    introStart = now
  }
  node.dataset.running = "true"
  node.style.setProperty("--intro-offset", `-${now - introStart}ms`)
}

// A damped water column at each x position exchanges momentum with its neighbours.
// Fixed steps keep the same surface when the loader moves between route and canvas.
function animateWater(group: SVGGElement) {
  const fill = group.getAnimations()[0]
  if (!fill) return
  const surface = group.querySelector("path")!
  const bubbles = group.querySelectorAll("circle")
  const height = new Float32Array(161)
  const speed = new Float32Array(height.length)
  let step = 0
  let frame = 0
  function render() {
    const progress = Number(fill.effect?.getComputedTiming().progress ?? 1)
    while (step < progress * 168) {
      const t = step++ / 168
      for (let i = 0; i <= 160; i++) {
        const curvature = height[i === 0 ? 1 : i - 1] + height[i === 160 ? 159 : i + 1] - 2 * height[i]
        // A moving jet and its return flow create intersecting ripples.
        const jet = (i - 22 - 125 * t) / 5
        const surge = (i - 128 + 86 * t) / 8
        const force = t < .76 ? .62 * Math.exp(-jet * jet) * Math.sin(31 * t)
          + .42 * Math.exp(-surge * surge) * Math.cos(22 * t) : 0
        speed[i] = (speed[i] + .46 * curvature - .012 * height[i] + force) * (t > .77 ? .88 : .973)
      }
      for (let i = 0; i <= 160; i++) height[i] += speed[i]
    }
    let line = "M0 " + height[0].toFixed(2)
    for (let i = 1; i <= 160; i++) line += "L" + i * 4 + " " + height[i].toFixed(2)
    surface.setAttribute("d", line + "V150H0Z")
    bubbles.forEach((bubble, i) => {
      const age = (progress * (1.7 + i % 4 * .2) + i * .381) % 1
      const x = 56 + (i * 97) % 530 + Math.sin(age * 7 + i) * 3
      const y = height[Math.round(x / 4)] + (1 - age) * 56
      bubble.setAttribute("cx", String(x))
      bubble.setAttribute("cy", String(y))
      bubble.setAttribute("r", String((1 + i % 3 * .65) * Math.sin(age * Math.PI) * Math.min(1, (1 - progress) * 6)))
    })
    if (progress < 1) frame = requestAnimationFrame(render)
  }
  render()
  return () => cancelAnimationFrame(frame)
}

function BuilderLoader({ leaving = false }: { leaving?: boolean }) {
  const maskId = useId()
  const word = (
    <text x="320" y="62" textAnchor="middle" dominantBaseline="middle" fontSize="92" fontWeight="bold">
      PROTOTYPE
    </text>
  )
  const water = useRef<SVGGElement>(null)
  useEffect(() => {
    if (water.current) return animateWater(water.current)
  }, [])
  return (
    <div
      className="pt-loading"
      role="status"
      aria-label="Loading PROTOTYPE"
      data-leaving={leaving}
      aria-hidden={leaving || undefined}
    >
      <svg ref={syncIntro} className="pt-intro" viewBox="0 0 640 120" aria-hidden="true">
        <defs>
          <linearGradient id={maskId + "-water"} x1="0" x2="0" y1="0" y2="84" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffad38" />
            <stop offset=".24" stopColor="#ff7900" />
            <stop offset="1" stopColor="#fa4800" />
          </linearGradient>
          <clipPath id={maskId}>{word}</clipPath>
        </defs>
        <g fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth="1.5">
          {word}
        </g>
        <g clipPath={`url(#${maskId})`}>
          <g className="pt-liquid" ref={water}>
            <path d="M0 0H640V150H0Z" fill={`url(#${maskId}-water)`} stroke="#ffdc8c" strokeWidth="2.2" strokeLinejoin="round" />
            {Array.from({ length: 28 }, (_, i) => (
              <circle key={i} r="0" fill="#fff1ba" opacity=".68" />
            ))}
          </g>
        </g>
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
      const drawing = document.querySelector(".pt-intro .pt-liquid")?.getAnimations()[0]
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
  const {dark}=usePreferences()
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
      data-mode={dark?"dark":"light"}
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
