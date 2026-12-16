"use client"

import type { StudioCopy } from "../../data/studio-content"
import { Marquee } from "../Marquee"

export function ServicesMarqueeSection({ copy }: { copy: StudioCopy }) {
  return (
    <section className="relative overflow-hidden border-b border-[#DFDDD5] bg-[#F6F5F1] py-12 sm:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-8 sm:w-14 bg-gradient-to-r from-[#F6F5F1] to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-8 sm:w-14 bg-gradient-to-l from-[#F6F5F1] to-transparent"
      />

      <Marquee duration={36}>
        {copy.servicesMarquee.map((s) => (
          <span
            key={s}
            className="mx-5 sm:mx-7 studio-display text-[3.25rem] sm:text-[5rem] md:text-[5.75rem] tracking-tight text-[#121211] whitespace-nowrap leading-none"
          >
            {s}
            <span className="text-[#EA580C] mx-5 sm:mx-7">/</span>
          </span>
        ))}
      </Marquee>
      <div className="mt-4 sm:mt-5">
        <Marquee duration={44} reverse>
          {[...copy.servicesMarquee].reverse().map((s) => (
            <span
              key={`r-${s}`}
              className="mx-5 sm:mx-7 studio-display text-[3.25rem] sm:text-[5rem] md:text-[5.75rem] tracking-tight text-[#121211]/22 whitespace-nowrap leading-none"
            >
              {s}
              <span className="text-[#EA580C]/45 mx-5 sm:mx-7">/</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
