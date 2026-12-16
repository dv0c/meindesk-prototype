"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
import { formatStudioMoney, useStudioVat } from "../../lib/studio-vat"
import { Reveal } from "../Reveal"

export function PackagesSection({ copy, lang }: { copy: StudioCopy; lang: StudioLang }) {
  const { includeVat, setIncludeVat } = useStudioVat()
  const locale = lang === "el" ? "el" : "en"
  const viewAll = getStudioSeo(lang).ui.viewAll

  return (
    <section id="packages" className="border-b border-[#DFDDD5] bg-[#F6F5F1] py-16 sm:py-24">
      <div className="studio-container">
        <Reveal>
          <div className="flex flex-col gap-8 border-b border-[#DFDDD5] pb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {copy.packagesSection.eyebrow}
              </p>
              <h2 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
                {copy.packagesSection.heading}
              </h2>
              <p className="mt-5 max-w-xl text-[15px] leading-[1.65] text-[#53514B]">
                {copy.packagesSection.intro}
              </p>
              <Link
                href="/packages"
                className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
              >
                {viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="shrink-0">
              <div className="inline-flex border border-[#DFDDD5] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setIncludeVat(false)}
                  className={`cursor-pointer px-3.5 py-2 studio-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    !includeVat ? "bg-[#121211] text-white" : "text-[#6B6860] hover:text-[#121211]"
                  }`}
                >
                  {copy.packagesSection.vatExLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setIncludeVat(true)}
                  className={`cursor-pointer px-3.5 py-2 studio-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    includeVat ? "bg-[#121211] text-white" : "text-[#6B6860] hover:text-[#121211]"
                  }`}
                >
                  {copy.packagesSection.vatIncLabel}
                </button>
              </div>
              <p className="mt-2 studio-mono text-[11px] text-[#7D7A72]">
                {includeVat ? copy.packagesSection.vatNoteInc : copy.packagesSection.vatNoteEx}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden border border-[#DFDDD5] bg-[#DFDDD5] lg:grid-cols-3">
          {copy.packagesSection.items.map((pkg, i) => {
            const dark = Boolean(pkg.recommended)
            const price = formatStudioMoney(pkg.amountExVat, includeVat, locale)
            return (
              <Reveal key={pkg.id} delay={0.06 * i} className="h-full">
                <div
                  className={`flex h-full flex-col ${
                    dark ? "bg-[#0c0b0a] text-[#F6F5F1]" : "bg-[#F6F5F1] text-[#121211]"
                  }`}
                >
                  <div className="flex flex-1 flex-col p-7 sm:p-8">
                    <div className="mb-4 min-h-[22px]">
                      {pkg.recommended ? (
                        <span className="studio-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#EA580C]">
                          {copy.packagesSection.recommendedTag}
                        </span>
                      ) : (
                        <span
                          className={`studio-mono text-[10.5px] uppercase tracking-[0.14em] ${
                            dark ? "text-[#7D7A72]" : "text-[#85827A]"
                          }`}
                        >
                          MEINDESK STUDIO
                        </span>
                      )}
                    </div>
                    <h3 className="text-[22px] font-semibold tracking-tight">{pkg.name}</h3>
                    <p className={`mt-1 text-[13px] ${dark ? "text-[#A3A097]" : "text-[#6B6860]"}`}>
                      {pkg.label}
                    </p>
                    <div
                      className={`mt-7 border-b pb-6 ${dark ? "border-white/10" : "border-[#DFDDD5]"}`}
                    >
                      <div className="studio-display text-[3.25rem] leading-none tracking-tight">
                        {price}
                      </div>
                      <div className="mt-2 studio-mono text-[11.5px] text-[#7D7A72]">
                        {pkg.billingNote}
                      </div>
                    </div>
                    <p
                      className={`mt-5 text-[14px] leading-[1.6] ${
                        dark ? "text-[#C6C3B8]" : "text-[#53514B]"
                      }`}
                    >
                      {pkg.description}
                    </p>
                    <ul className="mt-6 space-y-3">
                      {pkg.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[13.5px]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-7 pt-0 sm:p-8 sm:pt-0">
                    <div
                      className={`mb-4 flex justify-between border-t pt-5 studio-mono text-[12px] ${
                        dark ? "border-white/10 text-[#A3A097]" : "border-[#DFDDD5] text-[#6B6860]"
                      }`}
                    >
                      <span>{copy.packagesSection.timelineLabel}</span>
                      <span className={dark ? "text-[#F6F5F1]" : "font-medium text-[#121211]"}>
                        {pkg.timeline}
                      </span>
                    </div>
                    <Link
                      href={`/packages/${pkg.id}`}
                      className={`mb-3 inline-flex w-full items-center justify-center gap-2 border px-5 py-3 text-[13px] font-medium transition-colors ${
                        dark
                          ? "border-white/20 text-[#F6F5F1] hover:border-[#EA580C] hover:text-[#EA580C]"
                          : "border-[#D4D1C7] text-[#121211] hover:border-[#EA580C] hover:text-[#EA580C]"
                      }`}
                    >
                      {getStudioSeo(lang).ui.viewDetails}
                    </Link>
                    <Link
                      href={`/start?service=${pkg.interestValue}&package=${pkg.id}`}
                      className={`inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 text-[13.5px] font-medium transition-colors ${
                        dark
                          ? "bg-[#EA580C] text-white hover:bg-[#C2410C]"
                          : "bg-[#121211] text-white hover:bg-[#EA580C]"
                      }`}
                    >
                      {copy.packagesSection.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
        <p className="mt-8 max-w-2xl text-[13.5px] text-[#6B6860]">{copy.packagesSection.customNote}</p>

        <div id="hosting" className="mt-16 border-t border-[#DFDDD5] pt-14">
          <Reveal>
            <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
              {copy.hostingSection.eyebrow}
            </p>
            <h3 className="mt-4 studio-display text-[clamp(2rem,4vw,3.25rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
              {copy.hostingSection.heading}
            </h3>
            <p className="mt-4 max-w-xl text-[15px] leading-[1.65] text-[#53514B]">
              {copy.hostingSection.intro}
            </p>
            <Link
              href="/hosting"
              className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
            >
              {viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden border border-[#DFDDD5] bg-[#DFDDD5] md:grid-cols-2">
            {copy.hostingSection.options.map((opt, i) => (
              <Reveal key={opt.id} delay={0.05 * i}>
                <div className="flex h-full flex-col bg-[#F6F5F1] p-7 sm:p-8">
                  <h4 className="text-[20px] font-semibold tracking-tight text-[#121211]">
                    {opt.title}
                  </h4>
                  <div className="mt-5 studio-display text-[2.75rem] leading-none text-[#121211]">
                    {formatStudioMoney(opt.amountExVat, includeVat, locale)}
                  </div>
                  <p className="mt-2 studio-mono text-[11.5px] text-[#7D7A72]">{opt.billingNote}</p>
                  <ul className="mt-6 space-y-2.5">
                    {opt.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[13.5px] text-[#121211]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
