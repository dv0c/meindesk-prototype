"use client"

import type { StudioCopy } from "../../data/studio-content"
import { Marquee } from "../Marquee"

export function ServicesMarqueeSection({ copy }: { copy: StudioCopy }) {
  return (
    <section className="py-8 border-b border-[#DFDDD5] overflow-hidden">
      <Marquee duration={38}>
        {copy.servicesMarquee.map((s) => (
          <span
            key={s}
            className="mx-5 studio-display text-[3rem] sm:text-[4.5rem] tracking-tight text-[#121211]/90 whitespace-nowrap"
          >
            {s}
            <span className="text-[#EA580C] mx-5">/</span>
          </span>
        ))}
      </Marquee>
      <div className="mt-3">
        <Marquee duration={42} reverse>
          {[...copy.servicesMarquee].reverse().map((s) => (
            <span
              key={`r-${s}`}
              className="mx-5 studio-display text-[3rem] sm:text-[4.5rem] tracking-tight text-[#121211]/25 whitespace-nowrap"
            >
              {s}
              <span className="text-[#EA580C]/50 mx-5">/</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
