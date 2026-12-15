"use client"

import { useEffect, useState } from "react"
import { Menu, X, ArrowUpRight } from "lucide-react"
import { StudioLogo } from "./StudioLogo"
import type { StudioCopy, StudioLang } from "../data/studio-content"

interface StudioSiteHeaderProps {
  copy: StudioCopy
  lang: StudioLang
  onLangChange: (lang: StudioLang) => void
}

export function StudioSiteHeader({ copy, lang, onLangChange }: StudioSiteHeaderProps) {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState("")

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0)
      setScrolled(window.scrollY > 24)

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
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const links = [
    { href: "#services", label: copy.nav.services, id: "services" },
    { href: "#demos", label: copy.nav.demos, id: "demos" },
    { href: "#work", label: copy.nav.work, id: "work" },
    { href: "#process", label: copy.nav.process, id: "process" },
    { href: "#packages", label: copy.nav.pricing, id: "packages" },
  ]

  const overHero = !scrolled && !open
  const navIdle = overHero ? "text-[#E5E3DC]/85 hover:text-white" : "text-[#53514B] hover:text-[#121211]"
  const navActive = overHero ? "text-white after:w-full" : "text-[#121211] after:w-full"

  const langToggle = (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex h-10 items-center rounded-[6px] border p-1 text-[12px] studio-mono transition-colors ${
        overHero
          ? "border-white/25 bg-white/10 backdrop-blur-sm"
          : "border-[#D4D1C7] bg-white"
      }`}
    >
      <button
        type="button"
        onClick={() => onLangChange("el")}
        className={`inline-flex h-8 items-center justify-center rounded-[4px] px-3 cursor-pointer transition-colors ${
          lang === "el"
            ? "bg-[#FFF1E8] text-[#C2410C] font-medium"
            : overHero
              ? "text-[#E5E3DC] hover:text-white"
              : "text-[#6B6860] hover:text-[#121211]"
        }`}
      >
        ΕΛ
      </button>
      <button
        type="button"
        onClick={() => onLangChange("en")}
        className={`inline-flex h-8 items-center justify-center rounded-[4px] px-3 cursor-pointer transition-colors ${
          lang === "en"
            ? "bg-[#FFF1E8] text-[#C2410C] font-medium"
            : overHero
              ? "text-[#E5E3DC] hover:text-white"
              : "text-[#6B6860] hover:text-[#121211]"
        }`}
      >
        EN
      </button>
    </div>
  )

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        overHero
          ? "bg-transparent border-b border-transparent"
          : "bg-[#F6F5F1]/95 backdrop-blur-md border-b border-[#DFDDD5]"
      }`}
    >
      <div className="studio-container h-[4.5rem] sm:h-20 grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="justify-self-start">
          <StudioLogo size="lg" tone={overHero ? "light" : "dark"} />
        </div>

        <nav
          aria-label="Primary"
          className={`hidden lg:flex items-center justify-center gap-8 text-[14px] font-medium transition-colors ${
            overHero ? "text-[#E5E3DC]" : "text-[#53514B]"
          }`}
        >
          {links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={`relative py-1 transition-colors after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:bg-[#EA580C] after:transition-all after:duration-200 ${navIdle} ${
                active === link.id ? navActive : "after:w-0 hover:after:w-full"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="justify-self-end flex items-center gap-2.5">
          {langToggle}

          <a
            href="/start"
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-[6px] bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 text-[13.5px] font-medium transition-colors"
          >
            {copy.nav.cta}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
            className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[6px] border cursor-pointer transition-colors ${
              overHero
                ? "border-white/30 bg-white/10 text-white"
                : "border-[#D4D1C7] bg-white text-[#121211]"
            }`}
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div
        className={`studio-scroll-progress ${overHero ? "opacity-0" : "opacity-100"}`}
        style={{ width: `${progress}%` }}
      />

      {open ? (
        <div className="lg:hidden border-t border-[#DFDDD5] bg-[#F6F5F1]">
          <div className="studio-container py-5 flex flex-col gap-3 text-[15px] font-medium text-[#121211]">
            {links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-2 border-b border-[#E5E3DC]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/start"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#EA580C] text-white px-4 py-3"
            >
              {copy.nav.cta}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      ) : null}
    </header>
  )
}
