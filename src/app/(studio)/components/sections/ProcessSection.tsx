"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
import { Reveal } from "../Reveal"

export function ProcessSection({ copy, lang = "el" }: { copy: StudioCopy; lang?: StudioLang }) {
  const viewAll = getStudioSeo(lang).ui.viewAll

  return (
    <section id="process" className="relative overflow-hidden bg-[#0c0b0a] py-20 text-[#F6F5F1] sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_100%,rgba(234,88,12,0.1),transparent_42%)]"
      />

      <div className="relative studio-container">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-6 border-b border-white/10 pb-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {copy.processSection.eyebrow}
              </p>
              <h2 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.92] tracking-[-0.02em]">
                {copy.processSection.heading}
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="text-[15px] leading-[1.65] text-[#A3A097]">{copy.processSection.intro}</p>
              <Link
                href="/process"
                className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#F6F5F1] underline-offset-4 hover:text-[#EA580C] hover:underline"
              >
                {viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 mb-4 flex items-center gap-3 overflow-x-auto pb-2">
          {copy.processSection.steps.map((step, i) => (
            <div key={step.number} className="flex min-w-0 items-center gap-3">
              <div className="studio-mono flex h-10 w-10 shrink-0 items-center justify-center border border-[#EA580C]/45 text-[12px] text-[#EA580C]">
                {step.number}
              </div>
              {i < copy.processSection.steps.length - 1 ? (
                <div className="h-px w-10 bg-white/10 sm:w-16" />
              ) : null}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {copy.processSection.steps.map((step, i) => (
            <Reveal
              key={step.number}
              delay={0.07 * i}
              className="flex min-h-[320px] flex-col justify-between gap-10 px-0 py-12 md:px-6 lg:px-8"
            >
              <div>
                <div className="studio-display text-[5rem] leading-none text-[#EA580C]/30">
                  {step.number}
                </div>
                <div className="mt-3 studio-mono text-[11px] text-[#7D7A72]">{step.duration}</div>
                <h3 className="mt-3 text-[20px] font-semibold tracking-tight">{step.phase}</h3>
                <p className="mt-4 text-[14px] leading-[1.65] text-[#A3A097]">{step.description}</p>
              </div>
              <div className="border-t border-white/10 pt-5">
                <div className="studio-mono text-[10px] uppercase tracking-[0.14em] text-[#7D7A72]">
                  {copy.processSection.artifactLabel}
                </div>
                <div className="mt-1.5 text-[13.5px] font-medium text-[#E8E5DC]">{step.artifact}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
