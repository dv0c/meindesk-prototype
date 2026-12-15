"use client"

import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"

export function ProcessSection({ copy }: { copy: StudioCopy }) {
  return (
    <section id="process" className="py-16 sm:py-24 bg-[#121211] text-[#F6F5F1]">
      <div className="studio-container">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#2B2A27]">
            <div className="lg:col-span-7">
              <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
                {copy.processSection.eyebrow}
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
                {copy.processSection.heading}
              </h2>
            </div>
            <p className="lg:col-span-5 text-[15px] leading-[1.6] text-[#A8A59C]">
              {copy.processSection.intro}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 mb-6 flex items-center gap-2 overflow-x-auto">
          {copy.processSection.steps.map((step, i) => (
            <div key={step.number} className="flex items-center gap-2 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EA580C]/50 text-[11px] studio-mono text-[#EA580C]">
                {step.number}
              </div>
              {i < copy.processSection.steps.length - 1 ? (
                <div className="h-px w-8 sm:w-14 bg-[#2B2A27]" />
              ) : null}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 lg:divide-x divide-[#2B2A27]">
          {copy.processSection.steps.map((step, i) => (
            <Reveal
              key={step.number}
              delay={0.08 * i}
              className="py-10 px-0 md:px-6 lg:px-8 flex flex-col justify-between gap-8 min-h-[300px]"
            >
              <div>
                <div className="studio-display text-[4.5rem] leading-none text-[#EA580C]/35">
                  {step.number}
                </div>
                <div className="mt-2 text-[11px] studio-mono text-[#8F8C84]">{step.duration}</div>
                <h3 className="mt-3 text-[19px] font-semibold tracking-tight">{step.phase}</h3>
                <p className="mt-3 text-[14px] leading-[1.6] text-[#A8A59C]">{step.description}</p>
              </div>
              <div className="pt-4 border-t border-[#262522]">
                <div className="text-[10px] studio-mono uppercase tracking-[0.12em] text-[#7D7A72]">
                  {copy.processSection.artifactLabel}
                </div>
                <div className="mt-1 text-[13px] text-[#E5E3DC] font-medium">{step.artifact}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
