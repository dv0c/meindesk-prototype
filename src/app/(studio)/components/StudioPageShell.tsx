"use client"

import { useEffect, useState, type ReactNode } from "react"
import {
  STUDIO_CONTENT,
  type StudioCopy,
  type StudioLang,
} from "../data/studio-content"
import { STUDIO_INTRO_KEY } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { StudioFooter } from "./sections/StudioFooter"
import { StudioCookieBanner } from "./StudioCookieBanner"

export function StudioPageShell({
  children,
  mainClassName = "flex-1",
}: {
  children: (ctx: { lang: StudioLang; copy: StudioCopy }) => ReactNode
  mainClassName?: string
}) {
  const [lang, setLang] = useState<StudioLang>("el")
  const copy = STUDIO_CONTENT[lang]

  useEffect(() => {
    try {
      sessionStorage.setItem(STUDIO_INTRO_KEY, "1")
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang === "el" ? "el" : "en"
  }, [lang])

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F6F5F1]">
      <StudioSiteHeader copy={copy} lang={lang} onLangChange={setLang} />
      <main className={mainClassName}>{children({ lang, copy })}</main>
      <StudioFooter copy={copy} />
      <StudioCookieBanner copy={copy} />
    </div>
  )
}
