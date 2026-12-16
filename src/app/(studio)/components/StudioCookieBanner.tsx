"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import type { StudioCopy } from "../data/studio-content"
import { useStudioIntroFinished } from "./StudioIntro"

export const STUDIO_COOKIE_KEY = "meindesk-studio-cookie-ok"

const HIDE_SCROLL = 140
const PARALLAX = 0.55

export function StudioCookieBanner({ copy }: { copy: StudioCopy }) {
  const introReady = useStudioIntroFinished()
  const [allowed, setAllowed] = useState(false)
  const [scrollY, setScrollY] = useState(0)
  const [entered, setEntered] = useState(false)
  const [enterDone, setEnterDone] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(STUDIO_COOKIE_KEY)) setAllowed(true)
    } catch {
      setAllowed(true)
    }
  }, [])

  useEffect(() => {
    if (!allowed || !introReady) {
      setEntered(false)
      setEnterDone(false)
      return
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      setEntered(true)
      setEnterDone(true)
      return
    }
    const id = window.requestAnimationFrame(() => setEntered(true))
    const doneTimer = window.setTimeout(() => setEnterDone(true), 540)
    return () => {
      window.cancelAnimationFrame(id)
      window.clearTimeout(doneTimer)
    }
  }, [allowed, introReady])

  useEffect(() => {
    if (!allowed) return
    const onScroll = () => setScrollY(window.scrollY)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [allowed])

  const accept = () => {
    try {
      localStorage.setItem(STUDIO_COOKIE_KEY, "1")
    } catch {
      /* ignore */
    }
    setAllowed(false)
  }

  if (!allowed || !introReady) return null

  const hideProgress = Math.min(1, Math.max(0, scrollY / HIDE_SCROLL))
  const visible = hideProgress < 0.98
  const opacity = visible ? (1 - hideProgress) * (entered ? 1 : 0) : 0
  const y = entered ? scrollY * PARALLAX : 72

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[80] p-4 sm:p-5"
      style={{
        opacity,
        transform: `translate3d(0, ${y}px, 0)`,
        pointerEvents: visible && opacity > 0.2 ? "auto" : "none",
        transition: enterDone
          ? "opacity 120ms linear"
          : "opacity 480ms ease, transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform, opacity",
      }}
      aria-hidden={!visible}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4 border border-[#DFDDD5] bg-[#F6F5F1] px-5 py-4 shadow-[0_-8px_40px_rgba(12,11,10,0.08)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13.5px] leading-[1.55] text-[#53514B]">
          {copy.legalPages.cookieBanner.message}{" "}
          <Link href="/cookies" className="underline underline-offset-2 hover:text-[#EA580C]">
            {copy.legalPages.cookieBanner.moreLabel}
          </Link>
        </p>
        <button
          type="button"
          onClick={accept}
          className="shrink-0 cursor-pointer bg-[#121211] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#EA580C]"
        >
          {copy.legalPages.cookieBanner.acceptLabel}
        </button>
      </div>
    </div>
  )
}
