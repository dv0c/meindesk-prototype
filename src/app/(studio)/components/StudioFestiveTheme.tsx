"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { X } from "lucide-react"
import { STUDIO_CONTENT, type StudioLang } from "../data/studio-content"
import { useStudioIntroFinished } from "./StudioIntro"

export const STUDIO_FESTIVE_BANNER_KEY = "meindesk-studio-festive-banner-dismissed"

const FLAKE_COUNT = 52
const BANNER_HIDE_SCROLL = 140
const BANNER_PARALLAX = 0.65

function setFestiveBannerOffset(px: number) {
  const root = document.querySelector(".studio-root")
  if (!(root instanceof HTMLElement)) return
  if (px > 0.5) {
    root.style.setProperty("--studio-festive-banner-offset", `${Math.round(px)}px`)
    root.setAttribute("data-festive-banner", "1")
  } else {
    root.style.removeProperty("--studio-festive-banner-offset")
    root.removeAttribute("data-festive-banner")
  }
}

function FestiveTree({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src="/studio/festive-tree-3d.png"
      alt=""
      aria-hidden
      width={635}
      height={960}
      draggable={false}
    />
  )
}

function FestiveGarland() {
  return (
    <div className="studio-festive-garland" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          className={`studio-festive-bulb ${i % 3 === 0 ? "is-gold" : i % 3 === 1 ? "is-red" : "is-green"}`}
          style={{ animationDelay: `${(i % 6) * 0.18}s` }}
        />
      ))}
    </div>
  )
}

export function StudioFestiveTheme() {
  const pathname = usePathname()
  const isStart = pathname === "/start" || pathname.startsWith("/start/")
  const introReady = useStudioIntroFinished()
  const bannerRef = useRef<HTMLDivElement>(null)
  const [lang, setLang] = useState<StudioLang>("el")
  const [bannerAllowed, setBannerAllowed] = useState(false)
  const [bannerHeight, setBannerHeight] = useState(0)
  const [scrollY, setScrollY] = useState(0)
  const [entered, setEntered] = useState(false)
  const [enterDone, setEnterDone] = useState(false)
  const copy = STUDIO_CONTENT[lang].festive

  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKE_COUNT }, (_, i) => {
        const left = ((i * 41) % 100) + (i % 9) * 0.35
        const delay = (i % 14) * 0.45
        const duration = 7 + (i % 10) * 1.05
        const size = 3 + (i % 6)
        const drift = (i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 2)
        return { left, delay, duration, size, drift, id: i }
      }),
    []
  )

  const hideProgress = Math.min(1, Math.max(0, scrollY / BANNER_HIDE_SCROLL))
  const bannerVisible =
    !isStart && bannerAllowed && introReady && hideProgress < 0.98
  const bannerOpacity = bannerVisible ? (1 - hideProgress) * (entered ? 1 : 0) : 0
  const bannerY = bannerVisible
    ? entered
      ? -scrollY * BANNER_PARALLAX
      : -72
    : -72

  useEffect(() => {
    const root = document.querySelector(".studio-root")
    if (!(root instanceof HTMLElement)) return

    if (isStart) {
      root.removeAttribute("data-festive")
      setFestiveBannerOffset(0)
      return
    }

    root.setAttribute("data-festive", "1")

    try {
      setBannerAllowed(sessionStorage.getItem(STUDIO_FESTIVE_BANNER_KEY) !== "1")
    } catch {
      setBannerAllowed(true)
    }

    const syncLang = () => {
      setLang(document.documentElement.lang === "en" ? "en" : "el")
    }
    syncLang()

    const observer = new MutationObserver(syncLang)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    })

    return () => {
      observer.disconnect()
      root.removeAttribute("data-festive")
      setFestiveBannerOffset(0)
    }
  }, [isStart])

  useEffect(() => {
    if (!bannerAllowed || !introReady || isStart) {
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
    // Let intro handoff settle before the banner pushes the header down.
    const id = window.setTimeout(() => setEntered(true), 420)
    const doneTimer = window.setTimeout(() => setEnterDone(true), 960)
    return () => {
      window.clearTimeout(id)
      window.clearTimeout(doneTimer)
    }
  }, [bannerAllowed, introReady, isStart])

  useEffect(() => {
    if (isStart || !bannerAllowed) return
    const onScroll = () => setScrollY(window.scrollY)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [isStart, bannerAllowed])

  // Measure real banner height (multi-line on mobile) so the header never sits under it
  useEffect(() => {
    const el = bannerRef.current
    if (!el || !bannerAllowed || !introReady || isStart) {
      setBannerHeight(0)
      return
    }

    const measure = () => {
      setBannerHeight(el.getBoundingClientRect().height)
    }
    measure()

    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [bannerAllowed, introReady, isStart, lang, copy.bannerMessage])

  // Keep header top synced with visible banner (including parallax)
  useEffect(() => {
    if (isStart || !bannerAllowed || !introReady || !entered || !bannerVisible) {
      setFestiveBannerOffset(0)
      return
    }
    setFestiveBannerOffset(Math.max(0, bannerHeight + bannerY))
  }, [
    isStart,
    bannerAllowed,
    introReady,
    entered,
    bannerVisible,
    bannerHeight,
    bannerY,
  ])

  function dismissBanner() {
    setBannerAllowed(false)
    setFestiveBannerOffset(0)
    try {
      sessionStorage.setItem(STUDIO_FESTIVE_BANNER_KEY, "1")
    } catch {
      /* ignore */
    }
  }

  if (isStart) return null

  return (
    <>
      <div className="studio-festive-snow" aria-hidden>
        {flakes.map((f) => {
          const style = {
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDelay: `${f.delay}s`,
            animationDuration: `${f.duration}s`,
            ["--snow-drift" as string]: `${f.drift}vw`,
          } as CSSProperties
          return <span key={f.id} style={style} />
        })}
      </div>

      <div className="studio-festive-trees" aria-hidden>
        <FestiveTree className="studio-festive-tree studio-festive-tree--left" />
        <FestiveTree className="studio-festive-tree studio-festive-tree--right" />
      </div>

      <div className="studio-festive-ornaments" aria-hidden>
        <span className="studio-festive-bauble studio-festive-bauble--a" />
        <span className="studio-festive-bauble studio-festive-bauble--b" />
        <span className="studio-festive-bauble studio-festive-bauble--c" />
      </div>

      {bannerAllowed && introReady ? (
        <div
          ref={bannerRef}
          className="studio-festive-banner"
          style={{
            opacity: bannerOpacity,
            transform: `translate3d(0, ${bannerY}px, 0)`,
            pointerEvents: bannerVisible && bannerOpacity > 0.2 ? "auto" : "none",
            transition: enterDone
              ? "opacity 120ms linear"
              : "opacity 480ms ease, transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: "transform, opacity",
          }}
          aria-hidden={!bannerVisible}
        >
          <FestiveGarland />
          <div className="studio-container flex items-center justify-between gap-3 py-2.5 sm:py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <FestiveTree className="hidden h-9 w-7 shrink-0 sm:block" />
              <p className="min-w-0 text-[12.5px] leading-[1.45] sm:text-[13.5px]">
                {copy.bannerMessage}{" "}
                <Link href="/start" className="studio-festive-banner-cta font-semibold whitespace-nowrap">
                  {copy.bannerCta}
                </Link>
              </p>
              <FestiveTree className="hidden h-9 w-7 shrink-0 md:block" />
            </div>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label={copy.dismissLabel}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
