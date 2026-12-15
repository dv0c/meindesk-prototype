"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"

export function ServicesSection({ copy }: { copy: StudioCopy }) {
  return (
    <section id="services" className="py-16 sm:py-24 border-b border-[#DFDDD5]">
      <div className="studio-container">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12 border-b border-[#DFDDD5]">
            <div className="lg:col-span-7">
              <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
                {copy.servicesSection.eyebrow}
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#121211]">
                {copy.servicesSection.heading}
              </h2>
            </div>
            <p className="lg:col-span-5 text-[15px] leading-[1.6] text-[#53514B]">
              {copy.servicesSection.intro}
            </p>
          </div>
        </Reveal>

        <div className="divide-y divide-[#DFDDD5]">
          {copy.servicesSection.items.map((service, idx) => (
            <Reveal key={service.id} delay={0.05 * idx}>
              <div className="group py-9 sm:py-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start transition-colors hover:bg-[#FFF1E8]/35 -mx-3 px-3 rounded-[8px]">
                <div className="lg:col-span-4">
                  <span className="studio-mono text-[12px] text-[#7D7A72] group-hover:text-[#EA580C] transition-colors">
                    {service.index}
                  </span>
                  <h3 className="mt-2 text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] text-[#6B6860]">{service.subtitle}</p>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-[14.5px] leading-[1.65] text-[#53514B]">{service.description}</p>
                  <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {service.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-[13px]">
                        <Check className="w-3.5 h-3.5 mt-0.5 text-[#EA580C] shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="lg:col-span-3 lg:border-l lg:border-[#DFDDD5] lg:pl-7 flex flex-col gap-5">
                  <div>
                    <div className="text-[10.5px] studio-mono uppercase tracking-[0.12em] text-[#7D7A72]">
                      {copy.servicesSection.timelineLabel}
                    </div>
                    <div className="mt-1 text-[14px] font-medium">{service.timeline}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] studio-mono uppercase tracking-[0.12em] text-[#7D7A72]">
                      {copy.servicesSection.investmentLabel}
                    </div>
                    <div className="mt-1 text-[18px] font-semibold tracking-tight">
                      {service.startingPrice}
                    </div>
                  </div>
                  <Link
                    href={`/start?service=${service.interestValue}`}
                    className="inline-flex items-center justify-between gap-2 w-full rounded-[5px] border border-[#C6C3B8] bg-white group-hover:border-[#EA580C] group-hover:text-[#EA580C] px-4 py-2.5 text-[13px] font-medium transition-all"
                  >
                    <span>{copy.servicesSection.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
