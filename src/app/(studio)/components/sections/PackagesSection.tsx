"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"

export function PackagesSection({ copy }: { copy: StudioCopy }) {
  return (
    <section id="packages" className="py-16 sm:py-24 border-b border-[#DFDDD5]">
      <div className="studio-container">
        <Reveal>
          <div className="max-w-2xl pb-12">
            <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
              {copy.packagesSection.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
              {copy.packagesSection.heading}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#53514B]">{copy.packagesSection.intro}</p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {copy.packagesSection.items.map((pkg, i) => (
            <Reveal key={pkg.id} delay={0.08 * i}>
              <div
                className={`bg-white rounded-[8px] border flex flex-col overflow-hidden ${
                  pkg.recommended ? "border-[#EA580C]" : "border-[#DFDDD5]"
                }`}
              >
                <div className={`h-1 w-full ${pkg.recommended ? "bg-[#EA580C]" : "bg-transparent"}`} />
                <div className="p-7 flex-1">
                  <div className="min-h-[24px] mb-2">
                    {pkg.recommended ? (
                      <span className="text-[10.5px] studio-mono px-2.5 py-0.5 rounded-[4px] bg-[#FFF1E8] text-[#EA580C] font-medium">
                        {copy.packagesSection.recommendedTag}
                      </span>
                    ) : (
                      <span className="text-[10.5px] studio-mono uppercase tracking-[0.12em] text-[#85827A]">
                        MEINDESK STUDIO
                      </span>
                    )}
                  </div>
                  <h3 className="text-[20px] font-semibold tracking-tight">{pkg.name}</h3>
                  <p className="mt-1 text-[13px] text-[#6B6860]">{pkg.label}</p>
                  <div className="mt-6 pb-6 border-b border-[#ECEAE3]">
                    <div className="text-[34px] font-semibold tracking-tight leading-none">{pkg.price}</div>
                    <div className="mt-2 text-[11.5px] studio-mono text-[#7D7A72]">{pkg.billingNote}</div>
                  </div>
                  <p className="mt-5 text-[14px] leading-[1.6] text-[#53514B]">{pkg.description}</p>
                  <ul className="mt-6 space-y-3">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[13.5px]">
                        <Check className="w-4 h-4 mt-0.5 text-[#EA580C] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-7 pt-0">
                  <div className="pt-5 border-t border-[#ECEAE3] flex justify-between text-[12px] studio-mono text-[#6B6860] mb-4">
                    <span>{copy.packagesSection.timelineLabel}</span>
                    <span className="text-[#121211] font-medium">{pkg.timeline}</span>
                  </div>
                  <Link
                    href={`/start?service=${pkg.interestValue}&package=${pkg.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#121211] hover:bg-[#EA580C] text-white px-5 py-3 text-[13.5px] font-medium transition-colors"
                  >
                    {copy.packagesSection.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-[13.5px] text-[#6B6860] max-w-2xl">{copy.packagesSection.customNote}</p>
      </div>
    </section>
  )
}
