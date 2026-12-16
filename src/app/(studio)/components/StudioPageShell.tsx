"use client"

import { useEffect, useState, type ReactNode } from "react"
import {
  STUDIO_CONTENT,
  type StudioCopy,
  type StudioLang,
} from "../data/studio-content"
import { suppressStudioIntro } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { StudioFooter } from "./sections/StudioFooter"
import { StudioCookieBanner } from "./StudioCookieBanner"

export function StudioPageShell({
  children,
  mainClassName = "flex-1",
  initialLang = "el",
  onLangChange,
}: {
  children: (ctx: { lang: StudioLang; copy: StudioCopy }) => ReactNode
  mainClassName?: string
  /** Seed UI language (e.g. from article locale). */
  initialLang?: StudioLang
  /** Called after UI lang updates — use to navigate to a paired article. */
  onLangChange?: (lang: StudioLang) => void
}) {
  const [lang, setLang] = useState<StudioLang>(initialLang)
  const copy = STUDIO_CONTENT[lang]

  useEffect(() => {
    setLang(initialLang)
  }, [initialLang])

  useEffect(() => {
    suppressStudioIntro()
    document.documentElement.lang = lang === "el" ? "el" : "en"
  }, [lang])

  function handleLangChange(next: StudioLang) {
    setLang(next)
    onLangChange?.(next)
  }

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F6F5F1]">
      <StudioSiteHeader copy={copy} lang={lang} onLangChange={handleLangChange} />
      <main className={mainClassName}>{children({ lang, copy })}</main>
      <StudioFooter copy={copy} lang={lang} />
      <StudioCookieBanner copy={copy} />
    </div>
  )
}
