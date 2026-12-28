"use client"

import Link from "next/link"
import { useEffect, useRef, type PointerEvent } from "react"

import s from "./landing.module.css"

const frames = [0, 1, 2, 3].flatMap((i) => ["/studio/mark/" + i + ".webp", "/studio/mark/" + i + ".svg"])
const step = 125
const minimumInterval = 500

export function FooterMark({ home }: { home: string }) {
  const anchor = useRef<HTMLAnchorElement>(null)
  const trail = useRef({ x: 0, y: 0, distance: 0, index: 0, active: false, lastChange: 0 })

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
        for (const src of frames) {
          const image = new Image()
          image.src = src
          void image.decode().catch(() => {})
        }
      },
      { rootMargin: "600px" },
    )
    observer.observe(anchor.current!)
    return () => observer.disconnect()
  }, [])

  function reset() {
    trail.current.active = false
    anchor.current?.removeAttribute("data-moving")
  }

  function follow({ currentTarget, clientX, clientY, pointerType }: PointerEvent<HTMLAnchorElement>) {
    if (pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const state = trail.current
    const bounds = currentTarget.getBoundingClientRect()
    const x = clientX - bounds.left
    const y = clientY - bounds.top
    if (state.active) {
      state.distance += Math.hypot(x - state.x, y - state.y)
    } else {
      state.distance = 0
    }
    const now = performance.now()
    const advance = state.distance >= step && now - state.lastChange >= minimumInterval
    if (!state.active || advance) {
      if (advance) state.index = (state.index + 1) % frames.length
      state.distance = 0
      state.lastChange = now
      currentTarget.style.setProperty("--frame", "url(" + frames[state.index] + ")")
    }
    state.active = true
    state.x = x
    state.y = y
    currentTarget.dataset.moving = "true"
    // A background larger than the glyph moves with the pointer at reversed percentages.
    currentTarget.style.setProperty("--pan-x", (1 - x / bounds.width) * 100 + "%")
    currentTarget.style.setProperty("--pan-y", (1 - y / bounds.height) * 100 + "%")
  }

  return (
    <Link
      ref={anchor}
      className={s.brandArt}
      href={home}
      aria-label="Prototype"
      onPointerEnter={follow}
      onPointerMove={follow}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {/* The same outline clips both the artwork and the pointer hit area. */}
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="prototype-footer-p" clipPathUnits="objectBoundingBox">
            <path
              clipRule="evenodd"
              d="M0 0H.50Q1 0 1 .255V.395Q1 .65 .50 .65H.337V1H0Z
                 M.337 .157H.49Q.663 .157 .663 .26V.39Q.663 .494 .49 .494H.337Z"
            />
          </clipPath>
        </defs>
      </svg>
    </Link>
  )
}
