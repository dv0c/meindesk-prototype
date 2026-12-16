"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
import { formatStudioMoney, useStudioVat } from "../../lib/studio-vat"
import { Reveal } from "../Reveal"

export function ServicesSection({ copy, lang }: { copy: StudioCopy; lang: StudioLang }) {
  const { includeVat } = useStudioVat()
  const locale = lang === "el" ? "el" : "en"
  const viewAll = getStudioSeo(lang).ui.viewAll

  return (
    <section id="services" className="border-b border-[#DFDDD5] bg-[#F6F5F1] py-16 sm:py-24">
      <div className="studio-container">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-6 border-b border-[#DFDDD5] pb-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {copy.servicesSection.eyebrow}
              </p>
              <h2 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
                {copy.servicesSection.heading}
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="text-[15px] leading-[1.65] text-[#53514B]">{copy.servicesSection.intro}</p>
              <Link
                href="/services"
                className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
              >
                {viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="divide-y divide-[#DFDDD5]">
          {copy.servicesSection.items.map((service, idx) => {
            const priceLabel =
              typeof service.amountExVat === "number"
                ? `${service.fromPrefix ? copy.packagesSection.fromPrefix : ""}${formatStudioMoney(
                    service.amountExVat,
                    includeVat,
                    locale
                  )}`
                : service.startingPrice

            return (
              <Reveal key={service.id} delay={0.04 * idx}>
                <div className="group grid grid-cols-1 items-start gap-8 py-10 sm:py-12 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <span className="studio-display text-[2.75rem] leading-none text-[#EA580C]/55 transition-colors group-hover:text-[#EA580C]">
                      {service.index}
                    </span>
                    <h3 className="mt-3 text-[22px] font-semibold tracking-[-0.025em] text-[#121211] sm:text-[26px]">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] text-[#6B6860]">{service.subtitle}</p>
                  </div>

                  <div className="lg:col-span-5">
                    <p className="text-[14.5px] leading-[1.65] text-[#53514B]">{service.description}</p>
                    <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {service.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-[13px] text-[#121211]">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-5 lg:col-span-3 lg:border-l lg:border-[#DFDDD5] lg:pl-7">
                    <div>
                      <div className="studio-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7D7A72]">
                        {copy.servicesSection.timelineLabel}
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[#121211]">{service.timeline}</div>
                    </div>
                    <div>
                      <div className="studio-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7D7A72]">
                        {copy.servicesSection.investmentLabel}
                      </div>
                      <div className="mt-1 text-[22px] font-semibold tracking-tight text-[#121211]">
                        {priceLabel}
                      </div>
                    </div>
                    <Link
                      href={`/services/${service.id}`}
                      className="text-[13px] font-medium text-[#6B6860] underline-offset-4 hover:text-[#EA580C] hover:underline"
                    >
                      {getStudioSeo(lang).ui.viewDetails}
                    </Link>
                    <Link
                      href={`/start?service=${service.interestValue}`}
                      className="group/link inline-flex w-fit items-center gap-2 border-b border-[#121211] pb-1 text-[13.5px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
                    >
                      <span>{copy.servicesSection.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
