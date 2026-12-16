"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { StudioLogo } from "./StudioLogo"

gsap.registerPlugin(useGSAP)

export const STUDIO_INTRO_KEY = "meindesk-studio-intro-seen"
export const STUDIO_INTRO_ATTR = "data-studio-intro"
export const STUDIO_INTRO_COVER_ID = "studio-intro-cover"

function shouldPlayIntro() {
  if (typeof window === "undefined") return false
  try {
    if (sessionStorage.getItem(STUDIO_INTRO_KEY)) return false
  } catch {
    return false
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false
  }
  return true
}

function markIntroSeen() {
  try {
    sessionStorage.setItem(STUDIO_INTRO_KEY, "1")
  } catch {
    /* private mode */
  }
  document.documentElement.removeAttribute(STUDIO_INTRO_ATTR)
  document.getElementById(STUDIO_INTRO_COVER_ID)?.remove()
}

function ensureCover(): HTMLElement {
  const existing = document.getElementById(STUDIO_INTRO_COVER_ID)
  if (existing) return existing

  const el = document.createElement("div")
  el.id = STUDIO_INTRO_COVER_ID
  el.setAttribute("aria-hidden", "true")
  el.style.cssText =
    "position:fixed;inset:0;z-index:100;background:#121211;pointer-events:none;opacity:1;"
  document.body.appendChild(el)
  return el
}

function clearInline(el: HTMLElement | null, props: string[]) {
  if (!el) return
  for (const prop of props) {
    el.style.removeProperty(prop)
  }
}

function StudioIntroOverlay({ onComplete }: { onComplete: () => void }) {
  const logoRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete
  const [portalRoot, setPortalRoot] = useState<Element | null>(null)

  useLayoutEffect(() => {
    setPortalRoot(document.querySelector(".studio-root") ?? document.body)
  }, [])

  useGSAP(() => {
    let cancelled = false
    let tl: gsap.core.Timeline | null = null
    let raf = 0
    let attempts = 0

    const start = () => {
      if (cancelled) return

      const hero = document.querySelector<HTMLElement>("[data-home-hero]")
      const siteLogo = document.querySelector<HTMLElement>("[data-site-logo]")
      const headerIsland = document.querySelector<HTMLElement>("[data-header-island]")
      const headerChrome = gsap.utils.toArray<HTMLElement>("[data-header-chrome]")
      const cover = ensureCover()
      const floatLogo = logoRef.current

      if (!hero || !siteLogo || !floatLogo || !headerIsland) {
        attempts += 1
        if (attempts > 60) {
          onCompleteRef.current()
          return
        }
        raf = requestAnimationFrame(start)
        return
      }

      const introItems = gsap.utils.toArray<HTMLElement>("[data-intro-item]")
      const restSections = gsap.utils.toArray<HTMLElement>("[data-home-rest] > *")
      const heroMedia = document.querySelector<HTMLElement>("[data-hero-media]")
      const logoMark = () => floatLogo.querySelector<HTMLElement>("[data-logo-mark]")

      const fullHeight = window.innerHeight

      gsap.set(hero, {
        height: fullHeight,
        minHeight: fullHeight,
        overflow: "hidden",
      })
      gsap.set(siteLogo, { opacity: 0 })
      gsap.set(headerIsland, { opacity: 0 })
      gsap.set(headerChrome, { opacity: 1 })
      gsap.set(introItems, { opacity: 0, y: 36 })
      gsap.set(restSections, { opacity: 0, y: 32 })
      gsap.set(floatLogo, { opacity: 0, scale: 0.88 })
      gsap.set(cover, { opacity: 1 })
      if (heroMedia) {
        gsap.set(heroMedia, { scale: 1.06 })
      }
      const inlineMedia = gsap.utils.toArray<HTMLElement>("[data-inline-media]")
      gsap.set(inlineMedia, { opacity: 0, scale: 0.82 })

      const finish = () => {
        // Keep final painted state, drop intro attr first, then clear inlines
        // (clearing logo opacity while attr still locks it caused a white flash)
        document.body.style.backgroundColor = "#f6f5f1"
        const restRoot = document.querySelector<HTMLElement>("[data-home-rest]")
        if (restRoot) {
          restRoot.style.backgroundColor = "#f6f5f1"
        }

        gsap.set(siteLogo, { opacity: 1 })
        gsap.set(headerIsland, { opacity: 1 })
        ;[...introItems, ...restSections, ...inlineMedia].forEach((el) => {
          gsap.set(el, { clearProps: "opacity,transform" })
        })

        onCompleteRef.current()

        clearInline(hero, ["height", "min-height", "overflow"])
        if (heroMedia) clearInline(heroMedia, ["transform"])
        clearInline(restRoot, ["background-color", "min-height"])
        clearInline(siteLogo, ["opacity"])
        clearInline(headerIsland, ["opacity"])
      }

      tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      })

      // 1. Logo on dark cover
      tl.to(floatLogo, {
        opacity: 1,
        scale: 1,
        duration: 0.7,
      })

      // 2. Reveal photo behind logo
      tl.call(() => {
        document.documentElement.setAttribute(STUDIO_INTRO_ATTR, "reveal")
        document.body.style.backgroundColor = "#f6f5f1"
        const restRoot = document.querySelector<HTMLElement>("[data-home-rest]")
        if (restRoot) {
          restRoot.style.backgroundColor = "#f6f5f1"
          restRoot.style.minHeight = "50vh"
        }
        gsap.set(restSections, { opacity: 0, y: 28 })
      })

      tl.to(
        cover,
        {
          opacity: 0,
          duration: 0.55,
          ease: "power2.inOut",
        },
        "+=0.12",
      )

      if (heroMedia) {
        tl.to(
          heroMedia,
          {
            scale: 1,
            duration: 1.35,
            ease: "power2.out",
          },
          "<",
        )
      }

      // 3. Hover fill on center logo
      tl.add("fill", "+=0.08")
      tl.call(
        () => {
          logoMark()?.classList.add("is-logo-filled")
        },
        undefined,
        "fill",
      )

      // 4. Show header (logo slot still empty), then fly logo into place
      tl.add("headerIn", "+=0.35")
      tl.to(
        headerIsland,
        {
          opacity: 1,
          duration: 0.4,
          ease: "power2.out",
        },
        "headerIn",
      )

      tl.add("flight", "+=0.12")

      const logoFlight = { x: 0, y: 0, scale: 1 }
      tl.call(
        () => {
          gsap.set(hero, { overflow: "visible" })
          const from = floatLogo.getBoundingClientRect()
          const to = siteLogo.getBoundingClientRect()
          logoFlight.x = to.left + to.width / 2 - (from.left + from.width / 2)
          logoFlight.y = to.top + to.height / 2 - (from.top + from.height / 2)
          logoFlight.scale = to.width / Math.max(from.width, 1)
        },
        undefined,
        "flight",
      )

      tl.to(
        floatLogo,
        {
          x: () => logoFlight.x,
          y: () => logoFlight.y,
          scale: () => logoFlight.scale,
          duration: 0.95,
          ease: "power3.inOut",
        },
        "flight",
      )

      // Keep hero full viewport height — no settle shrink
      gsap.set(hero, {
        height: fullHeight,
        minHeight: fullHeight,
      })

      // 5. Crossfade logos + close hover while content appears
      tl.add("handoff", "flight+=0.95")
      tl.to(
        floatLogo,
        {
          opacity: 0,
          duration: 0.4,
          ease: "power2.out",
        },
        "handoff",
      )
      tl.to(
        siteLogo,
        {
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
        },
        "handoff",
      )
      tl.call(
        () => {
          logoMark()?.classList.remove("is-logo-filled")
          gsap.set(floatLogo, { display: "none" })
        },
        undefined,
        "handoff+=0.4",
      )

      tl.to(
        restSections,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.05,
          ease: "power3.out",
        },
        "handoff",
      )

      tl.to(
        introItems,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: "power3.out",
        },
        "handoff+=0.06",
      )

      tl.to(
        inlineMedia,
        {
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
        },
        "handoff+=0.2",
      )
    }

    start()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      tl?.kill()
    }
  }, [])

  if (!portalRoot) return null

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[101]" aria-hidden>
      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={logoRef} className="will-change-transform" style={{ opacity: 0 }}>
          <StudioLogo href={null} size="xl" tone="light" className="studio-intro-logo" />
        </div>
      </div>
    </div>,
    portalRoot,
  )
}

export function StudioIntro({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"pending" | "play" | "done">("pending")
  const previousOverflow = useRef<string>("")

  useLayoutEffect(() => {
    document.body.style.backgroundColor = "#f6f5f1"

    if (!shouldPlayIntro()) {
      document.documentElement.removeAttribute(STUDIO_INTRO_ATTR)
      document.getElementById(STUDIO_INTRO_COVER_ID)?.remove()
      setPhase("done")
      return
    }

    ensureCover()
    document.documentElement.setAttribute(STUDIO_INTRO_ATTR, "run")
    previousOverflow.current = document.body.style.overflow
    document.body.style.overflow = "hidden"
    setPhase("play")

    return () => {
      document.body.style.overflow = previousOverflow.current
    }
  }, [])

  function handleComplete() {
    markIntroSeen()
    document.body.style.overflow = previousOverflow.current
    document.body.style.backgroundColor = "#f6f5f1"
    setPhase("done")
  }

  return (
    <>
      {children}
      {phase === "play" ? <StudioIntroOverlay onComplete={handleComplete} /> : null}
    </>
  )
}
