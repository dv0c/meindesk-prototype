"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { StudioLogo } from "./StudioLogo"

gsap.registerPlugin(useGSAP)

/** Kept for non-home pages / beacon consumers; intro itself no longer skips on reload. */
export const STUDIO_INTRO_KEY = "meindesk-studio-intro-seen"
export const STUDIO_INTRO_ATTR = "data-studio-intro"
export const STUDIO_INTRO_COVER_ID = "studio-intro-cover"
export const STUDIO_INTRO_COMPLETE_EVENT = "studio-intro-complete"

declare global {
  interface Window {
    __studioIntroPlayed?: boolean
  }
}

function shouldPlayIntro() {
  if (typeof window === "undefined") return false
  // Same tab / SPA: already played or visited another studio route — don't replay.
  if (window.__studioIntroPlayed) return false
  try {
    if (sessionStorage.getItem(STUDIO_INTRO_KEY)) return false
  } catch {
    /* ignore */
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false
  }
  return true
}

/** Call from non-home routes so returning to / does not replay the intro. */
export function suppressStudioIntro() {
  if (typeof window === "undefined") return
  window.__studioIntroPlayed = true
  try {
    sessionStorage.setItem(STUDIO_INTRO_KEY, "1")
  } catch {
    /* private mode */
  }
  document.documentElement.removeAttribute(STUDIO_INTRO_ATTR)
  document.documentElement.style.removeProperty("background-color")
  document.getElementById(STUDIO_INTRO_COVER_ID)?.remove()
}

function markIntroSeen() {
  suppressStudioIntro()
  window.dispatchEvent(new Event(STUDIO_INTRO_COMPLETE_EVENT))
}

function ensureCover(): HTMLElement {
  const existing = document.getElementById(STUDIO_INTRO_COVER_ID)
  if (existing) return existing

  const el = document.createElement("div")
  el.id = STUDIO_INTRO_COVER_ID
  el.setAttribute("aria-hidden", "true")
  el.style.cssText =
    "position:fixed;inset:0;z-index:2147483000;background:#121211;pointer-events:none;opacity:1;"
  ;(document.body || document.documentElement).appendChild(el)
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
      const headerMark = siteLogo.querySelector<HTMLElement>("[data-logo-mark]")
      const studioWord = floatLogo.querySelector<HTMLElement>("[data-studio-word]")
      const studioLetters = gsap.utils.toArray<HTMLElement>(
        floatLogo.querySelectorAll("[data-studio-letter]")
      )

      const fullHeight = window.innerHeight

      // Intro: MEINDESK only first — collapse "Studio" until letter reveal.
      // Measure with letters at rest (x:0) so clearing width later does not nudge "u".
      const markEl = logoMark()
      const markGap = markEl ? getComputedStyle(markEl).gap : "0px"
      if (studioLetters.length) {
        gsap.set(studioLetters, { opacity: 0, x: 0 })
      }
      if (studioWord) {
        gsap.set(studioWord, {
          width: "auto",
          visibility: "hidden",
          overflow: "hidden",
        })
      }
      const studioFullWidth = studioWord ? Math.ceil(studioWord.scrollWidth) : 0
      if (studioWord) {
        gsap.set(studioWord, {
          width: 0,
          visibility: "visible",
          overflow: "hidden",
          marginLeft: 0,
        })
      }
      if (studioLetters.length) {
        gsap.set(studioLetters, { opacity: 0, x: -10 })
      }
      if (markEl && studioWord) {
        gsap.set(markEl, { gap: 0 })
      }

      // Same component size as header (md). Measure slot, then collapse closed.
      gsap.set(siteLogo, { opacity: 0, overflow: "hidden", width: "auto" })
      const slotRect = siteLogo.getBoundingClientRect()
      const markRect = headerMark?.getBoundingClientRect()
      const naturalWidth = Math.ceil(slotRect.width)
      const markWidth = Math.ceil(markRect?.width || slotRect.width)
      const markHeight = Math.ceil(markRect?.height || slotRect.height)
      const markOffsetX = (markRect?.left || slotRect.left) - slotRect.left
      const markOffsetY = (markRect?.top || slotRect.top) - slotRect.top
      gsap.set(siteLogo, {
        width: 0,
        minWidth: 0,
        paddingLeft: 0,
        paddingRight: 0,
        marginRight: 0,
        opacity: 0,
        overflow: "hidden",
      })

      // Island stays centered: shrink equally so the left edge sits on the logo/nav seam,
      // then grow both sides — center never moves.
      const islandFullWidth = Math.ceil(headerIsland.getBoundingClientRect().width)
      const embraceWidth = Math.max(naturalWidth, 1)
      const islandStartWidth = Math.max(islandFullWidth - embraceWidth * 2, 0)
      gsap.set(headerIsland, {
        width: islandStartWidth,
        marginLeft: "auto",
        marginRight: "auto",
        maxWidth: "none",
        boxSizing: "border-box",
        overflow: "visible",
        opacity: 0,
      })

      // Center intro scale: md mark blown up, lands at scale 1 = exact header match
      const INTRO_SCALE = Math.min(2.75, Math.max(2.1, (fullHeight * 0.08) / Math.max(markHeight, 1)))

      gsap.set(hero, {
        height: fullHeight,
        minHeight: fullHeight,
        overflow: "hidden",
      })
      gsap.set(introItems, { opacity: 0, y: 36 })
      gsap.set(restSections, { opacity: 0, y: 32 })
      gsap.set(floatLogo, { opacity: 0, scale: INTRO_SCALE * 0.92 })
      gsap.set(cover, { opacity: 1 })
      if (heroMedia) {
        gsap.set(heroMedia, { scale: 1.06 })
      }
      const inlineMedia = gsap.utils.toArray<HTMLElement>("[data-inline-media]")
      gsap.set(inlineMedia, { opacity: 0, scale: 0.82 })

      const finish = () => {
        document.body.style.backgroundColor = "#f6f5f1"
        const restRoot = document.querySelector<HTMLElement>("[data-home-rest]")
        if (restRoot) {
          restRoot.style.backgroundColor = "#f6f5f1"
        }

        gsap.set(headerIsland, {
          opacity: 1,
          clearProps: "width,marginLeft,marginRight,maxWidth,boxSizing",
        })
        gsap.set(siteLogo, {
          opacity: 1,
          width: "auto",
          clearProps: "width,minWidth,padding,margin,overflow,opacity",
        })
        ;[...introItems, ...restSections, ...inlineMedia].forEach((el) => {
          gsap.set(el, { clearProps: "opacity,transform" })
        })
        if (studioWord) {
          gsap.set(studioWord, {
            clearProps: "width,overflow,marginLeft,visibility",
          })
        }
        if (studioLetters.length) {
          gsap.set(studioLetters, { clearProps: "opacity,transform" })
        }
        if (markEl) {
          gsap.set(markEl, { clearProps: "gap" })
        }

        onCompleteRef.current()

        clearInline(hero, ["height", "min-height", "overflow"])
        if (heroMedia) clearInline(heroMedia, ["transform"])
        clearInline(restRoot, ["background-color", "min-height"])
        clearInline(headerIsland, [
          "opacity",
          "width",
          "margin-left",
          "margin-right",
          "max-width",
          "box-sizing",
          "overflow",
        ])
        clearInline(siteLogo, [
          "width",
          "min-width",
          "padding",
          "margin",
          "overflow",
          "opacity",
        ])
      }

      tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      })

      // 1. MEINDESK only on dark cover
      tl.to(floatLogo, {
        opacity: 1,
        scale: INTRO_SCALE,
        duration: 0.7,
      })

      // 1b. "Studio" fades in from the left, letter by letter
      if (studioWord && studioLetters.length) {
        tl.add("studioIn", "+=0.28")
        if (markEl) {
          tl.to(
            markEl,
            { gap: markGap || "0.38em", duration: 0.35, ease: "power2.out" },
            "studioIn",
          )
        }
        tl.to(
          studioWord,
          {
            width: studioFullWidth,
            duration: 0.45,
            ease: "power2.out",
          },
          "studioIn",
        )
        tl.to(
          studioLetters,
          {
            opacity: 1,
            x: 0,
            duration: 0.32,
            stagger: 0.05,
            ease: "power2.out",
          },
          "studioIn+=0.06",
        )
        // Kill transforms first, then release width — avoids the trailing letter jump.
        tl.set(studioLetters, { x: 0, clearProps: "transform" })
        tl.set(studioWord, {
          width: "auto",
          overflow: "visible",
          clearProps: "marginLeft,visibility",
        })
        if (markEl) {
          tl.set(markEl, { clearProps: "gap" })
        }
      }

      // 2. Reveal photo behind logo (hero was fully hidden during run)
      tl.call(() => {
        document.documentElement.setAttribute(STUDIO_INTRO_ATTR, "reveal")
        document.body.style.backgroundColor = "#f6f5f1"
        const restRoot = document.querySelector<HTMLElement>("[data-home-rest]")
        if (restRoot) {
          restRoot.style.backgroundColor = "#f6f5f1"
          restRoot.style.minHeight = "50vh"
        }
        // Undo run-mode hide so cover fade can expose the hero
        gsap.set(hero, { opacity: 1, visibility: "visible", clearProps: "opacity,visibility" })
        if (heroMedia) {
          gsap.set(heroMedia, { opacity: 1, visibility: "visible" })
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

      // 4. Header appears starting at the logo/nav seam (red marker)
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

      // 5. Island opens left to embrace logo while the mark flies in
      tl.add("flight", "+=0.12")

      const logoFlight = { x: 0, y: 0, scale: 1 }
      tl.call(
        () => {
          gsap.set(hero, { overflow: "visible" })
          const from = floatLogo.getBoundingClientRect()
          const slot = siteLogo.getBoundingClientRect()
          // Centered grow: left edge moves left by embraceWidth
          const destCenterX =
            slot.left - embraceWidth + markOffsetX + markWidth / 2
          const destCenterY = slot.top + markOffsetY + markHeight / 2
          logoFlight.x = destCenterX - (from.left + from.width / 2)
          logoFlight.y = destCenterY - (from.top + from.height / 2)
          logoFlight.scale = 1
        },
        undefined,
        "flight",
      )

      tl.to(
        headerIsland,
        {
          width: islandFullWidth,
          duration: 0.95,
          ease: "power3.inOut",
        },
        "flight",
      )

      tl.to(
        siteLogo,
        {
          width: naturalWidth,
          paddingLeft: 6,
          paddingRight: 4,
          duration: 0.95,
          ease: "power3.inOut",
        },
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

      gsap.set(hero, {
        height: fullHeight,
        minHeight: fullHeight,
      })

      // 6. Swap: lock fill (no animate-in), then later animate-out hover
      tl.add("handoff", "flight+=0.95")
      tl.call(
        () => {
          logoMark()?.classList.add("is-logo-filled")
          // Instant filled state for seamless swap — does not touch normal hover CSS
          siteLogo.setAttribute("data-logo-fill-lock", "1")

          gsap.set(headerIsland, {
            width: "100%",
            clearProps: "width,marginLeft,marginRight,maxWidth,boxSizing,overflow",
          })
          gsap.set(siteLogo, {
            opacity: 1,
            width: "auto",
            clearProps: "width,minWidth,padding,margin,overflow",
          })
          gsap.set(floatLogo, { autoAlpha: 0 })

          // Keep filled, re-enable transitions, then animate out of hover
          gsap.delayedCall(1.15, () => {
            siteLogo.setAttribute("data-logo-filled", "1")
            siteLogo.removeAttribute("data-logo-fill-lock")
            // Reflow so the browser registers filled + transition before release
            void siteLogo.offsetWidth
            requestAnimationFrame(() => {
              siteLogo.removeAttribute("data-logo-filled")
            })
          })
        },
        undefined,
        "handoff",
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
    <div
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 2147483001 }}
      aria-hidden
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={logoRef} className="will-change-transform" style={{ opacity: 0 }}>
          <StudioLogo
            href={null}
            size="md"
            tone="light"
            className="studio-intro-logo"
            revealStudio
          />
        </div>
      </div>
    </div>,
    portalRoot
  )
}

export function useStudioIntroFinished() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    let settleTimer = 0

    const markReady = () => {
      if (cancelled) return
      setReady(true)
    }

    const introPlaying = () =>
      document.documentElement.hasAttribute(STUDIO_INTRO_ATTR)

    try {
      if (
        (window.__studioIntroPlayed || sessionStorage.getItem(STUDIO_INTRO_KEY)) &&
        !introPlaying()
      ) {
        markReady()
      }
    } catch {
      if (window.__studioIntroPlayed && !introPlaying()) markReady()
    }

    const onComplete = () => markReady()
    window.addEventListener(STUDIO_INTRO_COMPLETE_EVENT, onComplete)

    const observer = new MutationObserver(() => {
      if (!introPlaying() && (window.__studioIntroPlayed || document.readyState === "complete")) {
        // Only mark ready once intro finished (or never started)
        if (window.__studioIntroPlayed || !document.querySelector("[data-home-hero]")) {
          markReady()
        }
      }
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [STUDIO_INTRO_ATTR],
    })

    settleTimer = window.setTimeout(() => {
      if (introPlaying()) return
      if (window.__studioIntroPlayed || !document.querySelector("[data-home-hero]")) {
        markReady()
      }
    }, 120)

    return () => {
      cancelled = true
      window.clearTimeout(settleTimer)
      window.removeEventListener(STUDIO_INTRO_COMPLETE_EVENT, onComplete)
      observer.disconnect()
    }
  }, [])

  return ready
}

export function StudioIntro({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"pending" | "play" | "done">("pending")
  const previousOverflow = useRef<string>("")

  useLayoutEffect(() => {
    if (!shouldPlayIntro()) {
      document.documentElement.removeAttribute(STUDIO_INTRO_ATTR)
      document.documentElement.style.removeProperty("background-color")
      document.getElementById(STUDIO_INTRO_COVER_ID)?.remove()
      document.body.style.backgroundColor = "#f6f5f1"
      window.dispatchEvent(new Event(STUDIO_INTRO_COMPLETE_EVENT))
      setPhase("done")
      return
    }

    // Keep dark until reveal — do not flash cream page chrome behind the curtain
    document.documentElement.style.backgroundColor = "#121211"
    document.body.style.backgroundColor = "#121211"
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
    document.documentElement.style.backgroundColor = "#f6f5f1"
    setPhase("done")
  }

  return (
    <>
      {children}
      {phase === "play" ? <StudioIntroOverlay onComplete={handleComplete} /> : null}
    </>
  )
}
