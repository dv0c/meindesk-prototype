"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  STUDIO_CONTENT,
  type StudioLang,
} from "../data/studio-content"
import type { StudioLegalDoc } from "../data/studio-legal"
import { STUDIO_INTRO_KEY } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { StudioFooter } from "./sections/StudioFooter"
import { StudioCookieBanner } from "./StudioCookieBanner"

export function StudioLegalPage({ docKey }: { docKey: "privacy" | "cookies" | "terms" }) {
  const [lang, setLang] = useState<StudioLang>("el")
  const copy = STUDIO_CONTENT[lang]
  const doc: StudioLegalDoc = copy.legalPages[docKey]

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
      <main className="flex-1 pt-28 pb-16 sm:pt-32 sm:pb-24">
        <article className="studio-container max-w-3xl">
          <Link
            href="/"
            className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72] transition-colors hover:text-[#EA580C]"
          >
            ← {copy.legalPages.backHome}
          </Link>
          <p className="mt-8 studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
            {doc.eyebrow}
          </p>
          <h1 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
            {doc.title}
          </h1>
          <p className="mt-4 studio-mono text-[12px] text-[#7D7A72]">
            {doc.updatedLabel}: {doc.updatedDate}
          </p>
          <p className="mt-6 text-[16px] leading-[1.7] text-[#53514B]">{doc.intro}</p>
          <p className="mt-4 border-l-2 border-[#EA580C]/50 pl-4 text-[13.5px] leading-[1.6] text-[#6B6860]">
            {doc.disclaimer}
          </p>

          <div className="mt-12 space-y-10">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-[18px] font-semibold tracking-tight text-[#121211]">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((p) => (
                    <p key={p.slice(0, 48)} className="text-[15px] leading-[1.7] text-[#53514B]">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-14 border-t border-[#DFDDD5] pt-8">
            <p className="text-[13.5px] leading-[1.65] text-[#6B6860]">
              {copy.legalPages.partnershipLine}
            </p>
            <p className="mt-3 studio-mono text-[12px] text-[#7D7A72]">
              {copy.legalEntity.operatorName} ·{" "}
              {lang === "el" ? "ΑΦΜ" : "VAT"} {copy.legalEntity.afm} · {copy.legalEntity.doy}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 studio-mono text-[12px]">
              <Link href="/privacy" className="text-[#53514B] hover:text-[#EA580C]">
                {copy.legalPages.privacyLink}
              </Link>
              <Link href="/cookies" className="text-[#53514B] hover:text-[#EA580C]">
                {copy.legalPages.cookiesLink}
              </Link>
              <Link href="/terms" className="text-[#53514B] hover:text-[#EA580C]">
                {copy.legalPages.termsLink}
              </Link>
            </div>
          </div>
        </article>
      </main>
      <StudioFooter copy={copy} />
      <StudioCookieBanner copy={copy} />
    </div>
  )
}
