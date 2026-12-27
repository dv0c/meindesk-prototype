"use client"

import { useEffect, useLayoutEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, ArrowUpRight } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { StudioLogo } from "./StudioLogo"
import type { StudioCopy, StudioLang } from "../data/studio-content"

interface StudioSiteHeaderProps {
  copy: StudioCopy
  lang: StudioLang
  onLangChange: (lang: StudioLang) => void
}

export function StudioSiteHeader({ copy, lang, onLangChange }: StudioSiteHeaderProps) {
  const pathname = usePathname()
  const isHome = pathname === "/" || pathname === ""
  const [open, setOpen] = useState(false)
  // Non-home pages start in the solid/light island; home starts over-hero (dark).
  const [scrolled, setScrolled] = useState(() => !isHome)
  const [active, setActive] = useState("")
  const [introRunning, setIntroRunning] = useState(false)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const syncIntro = () => {
      setIntroRunning(
        document.documentElement.getAttribute("data-studio-intro") === "run" ||
          document.documentElement.getAttribute("data-studio-intro") === "reveal"
      )
    }
    syncIntro()
    const observer = new MutationObserver(syncIntro)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-studio-intro"],
    })
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const onScroll = () => {
      if (!isHome) {
        setScrolled(true)
        return
      }

      // Hero geometry (not raw scrollY) so festive banner offset cannot flip the island tone.
      const hero = document.querySelector<HTMLElement>("[data-home-hero]")
      if (hero) {
        const headerBand = 88
        setScrolled(hero.getBoundingClientRect().bottom <= headerBand)
      } else {
        setScrolled(window.scrollY > 24)
      }

      const ids = ["services", "demos", "work", "process", "packages", "contact"]
      let current = ""
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= 140) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [isHome])

  useEffect(() => {
    const match = [
      "services",
      "demos",
      "work",
      "process",
      "packages",
      "hosting",
      "faq",
      "contact",
    ].find((id) => pathname === `/${id}` || pathname.startsWith(`/${id}/`))
    if (match === "hosting") setActive("packages")
    else if (match === "faq") setActive("")
    else if (match) setActive(match)
    else if (pathname !== "/") setActive("")
  }, [pathname])

  const links = [
    { href: "/services", label: copy.nav.services, id: "services" },
    { href: "/demos", label: copy.nav.demos, id: "demos" },
    { href: "/work", label: copy.nav.work, id: "work" },
    { href: "/process", label: copy.nav.process, id: "process" },
    { href: "/packages", label: copy.nav.pricing, id: "packages" },
  ]

  // Stay dark over the hero (and during intro) — avoid cream island flash on first paint
  const overHero = isHome && !open && (introRunning || !scrolled)
  const chipTone = overHero
    ? "border-white/20 bg-[#0c0b0a]/72 text-white shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
    : "border-[#DFDDD5] bg-[#F6F5F1]/95 text-[#121211] shadow-[0_12px_40px_rgba(18,18,17,0.12)]"

  const navIdle = overHero
    ? "text-white/75 hover:text-white"
    : "text-[#53514B] hover:text-[#121211]"
  const navActive = overHero ? "text-white" : "text-[#121211]"

  return (
    <header
      className="pointer-events-none fixed inset-x-0 z-40 transition-[top] duration-300 ease-out"
      style={{ top: "var(--studio-festive-banner-offset, 0px)" }}
    >
      <motion.div
        className="studio-container pointer-events-auto pt-3 sm:pt-4"
        initial={introRunning || isHome ? false : { y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          data-header-island
          data-over-hero={overHero ? "1" : "0"}
          className={`mx-auto flex w-full flex-col overflow-hidden rounded-[22px] border backdrop-blur-2xl transition-[max-width,background-color,border-color,box-shadow,color] duration-300 ${chipTone} ${
            scrolled && !introRunning
              ? "max-w-3xl lg:max-w-4xl 2xl:max-w-5xl"
              : "max-w-5xl 2xl:max-w-7xl"
          }`}
        >
          <div className="flex h-12 sm:h-[3.25rem] min-w-0 items-center gap-2 sm:gap-3 px-2.5 sm:px-3">
            <div
              data-site-logo
              className="flex shrink-0 items-center pl-1.5 pr-1"
            >
              <StudioLogo
                size="md"
                tone={overHero ? "light" : "dark"}
                className="studio-intro-logo"
              />
            </div>

            <nav
              aria-label="Primary"
              data-header-nav
              className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-hidden px-1 lg:flex"
            >
              {links.map((link) => {
                const isActive = active === link.id
                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    className={`relative inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-colors ${
                      isActive ? navActive : navIdle
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="nav-chip"
                        className={`absolute inset-0 rounded-full ${
                          overHero ? "bg-white/12" : "bg-white"
                        }`}
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    ) : null}
                    <span className="relative z-[1] whitespace-nowrap">
                      {link.label}
                    </span>
                  </Link>
                )
              })}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div
                data-header-lang
                role="group"
                aria-label="Language"
                className={`inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border p-0.5 text-[11px] studio-mono ${
                  overHero
                    ? "border-white/20 bg-white/8"
                    : "border-[#D4D1C7] bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onLangChange("el")}
                  className={`inline-flex h-7 items-center justify-center whitespace-nowrap rounded-full px-2.5 cursor-pointer transition-colors ${
                    lang === "el"
                      ? "bg-[#FFF1E8] text-[#C2410C] font-medium"
                      : overHero
                        ? "text-white/75 hover:text-white"
                        : "text-[#6B6860] hover:text-[#121211]"
                  }`}
                >
                  ΕΛ
                </button>
                <button
                  type="button"
                  onClick={() => onLangChange("en")}
                  className={`inline-flex h-7 items-center justify-center whitespace-nowrap rounded-full px-2.5 cursor-pointer transition-colors ${
                    lang === "en"
                      ? "bg-[#FFF1E8] text-[#C2410C] font-medium"
                      : overHero
                        ? "text-white/75 hover:text-white"
                        : "text-[#6B6860] hover:text-[#121211]"
                  }`}
                >
                  EN
                </button>
              </div>

              <div
                data-header-actions
                className="flex shrink-0 items-center gap-1.5 sm:gap-2"
              >
                <Link
                  href="/start"
                  className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#EA580C] px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#C2410C] sm:inline-flex"
                >
                  <span className="whitespace-nowrap">{copy.nav.cta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </Link>

                <button
                  type="button"
                  aria-label="Menu"
                  aria-expanded={open}
                  onClick={() => setOpen((v) => !v)}
                  className={`lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                    overHero
                      ? "border-white/25 bg-white/10 text-white"
                      : "border-[#D4D1C7] bg-white text-[#121211]"
                  }`}
                >
                  {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                key="mobile-nav"
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`lg:hidden overflow-hidden border-t ${
                  overHero ? "border-white/10" : "border-[#DFDDD5]"
                }`}
              >
                <div className="flex flex-col gap-1 px-3 py-3">
                  {links.map((link, i) => (
                    <motion.div key={link.id}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={`block rounded-xl px-3 py-2.5 text-[14px] font-medium ${
                          overHero
                            ? "text-white/90 hover:bg-white/10"
                            : "text-[#121211] hover:bg-white"
                        }`}
                        style={
                          reduce
                            ? undefined
                            : { animationDelay: `${0.04 * i}s` }
                        }
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                  <Link
                    href="/start"
                    onClick={() => setOpen(false)}
                    className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#EA580C] text-white px-4 py-3 text-[14px] font-medium"
                  >
                    {copy.nav.cta}
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
    </header>
  )
}
