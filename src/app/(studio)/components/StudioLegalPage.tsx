"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  STUDIO_CONTENT,
  type StudioLang,
} from "../data/studio-content"
import type { StudioLegalDoc } from "../data/studio-legal"
import { suppressStudioIntro } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { StudioFooter } from "./sections/StudioFooter"
import { StudioCookieBanner } from "./StudioCookieBanner"

export function StudioLegalPage({ docKey, controllerName }: { docKey: StudioLegalDoc["slug"]; controllerName?: string }) {
  const [lang, setLang] = useState<StudioLang>("el")
  const copy = STUDIO_CONTENT[lang]
  const doc: StudioLegalDoc = copy.legalPages[docKey]

  useEffect(() => {
    suppressStudioIntro()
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
            {doc.sections.map((section, index) => (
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
                {docKey === "privacy" && index === 0 && controllerName && (
                  <details className="mt-4 rounded-lg border border-[#DFDDD5] px-4 text-[15px] text-[#353430]">
                    <summary className="cursor-pointer py-3 font-medium focus-visible:outline-offset-2">
                      {lang === "el" ? "Στοιχεία υπευθύνου επεξεργασίας" : "Data controller details"}
                    </summary>
                    <div data-nosnippet="" className="pb-4">
                      <p lang="el">{controllerName}</p>
                      <a className="underline underline-offset-4" href={`mailto:${copy.contact.email}`}>
                        {copy.contact.email}
                      </a>
                    </div>
                  </details>
                )}
              </section>
            ))}
          </div>

          <div className="mt-14 border-t border-[#DFDDD5] pt-8">
            <p className="text-[13.5px] leading-[1.65] text-[#6B6860]">
              {copy.legalPages.contactLine}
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
      <StudioFooter copy={copy} lang={lang} />
      <StudioCookieBanner copy={copy} />
    </div>
  )
}
