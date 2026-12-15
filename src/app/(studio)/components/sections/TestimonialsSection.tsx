"use client"

import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"
import { Marquee } from "../Marquee"

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("")
}

export function TestimonialsSection({ copy }: { copy: StudioCopy }) {
  return (
    <section className="py-16 sm:py-20 border-b border-[#DFDDD5] bg-[#FFF1E8]/35">
      <div className="studio-container mb-8">
        <Reveal>
          <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
            {copy.testimonialsSection.eyebrow}
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
            {copy.testimonialsSection.heading}
          </h2>
          <p className="mt-2 text-[12px] studio-mono text-[#7D7A72]">{copy.testimonialsSection.draftNote}</p>
        </Reveal>
      </div>

      <Marquee duration={50}>
        {copy.testimonialsSection.items.map((t) => (
          <TestimonialCard key={t.id} t={t} />
        ))}
      </Marquee>
      <div className="mt-4">
        <Marquee duration={55} reverse>
          {[...copy.testimonialsSection.items].reverse().map((t) => (
            <TestimonialCard key={`r-${t.id}`} t={t} tone="soft" />
          ))}
        </Marquee>
      </div>
    </section>
  )
}

function TestimonialCard({
  t,
  tone = "white",
}: {
  t: StudioCopy["testimonialsSection"]["items"][number]
  tone?: "white" | "soft"
}) {
  return (
    <div
      className={`mx-3 w-[320px] sm:w-[380px] shrink-0 rounded-[12px] border border-[#DFDDD5] p-6 ${
        tone === "soft" ? "bg-[#F6F5F1]" : "bg-white"
      }`}
    >
      <div className="studio-display text-[3.5rem] leading-none text-[#EA580C]/35">&ldquo;</div>
      <p className="mt-1 text-[15px] leading-[1.6] text-[#2A2926]">{t.quote}</p>
      <div className="mt-5 pt-4 border-t border-[#ECEAE3] flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1E8] text-[12px] font-semibold text-[#C2410C]">
          {initials(t.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-[14px] truncate">{t.name}</div>
          <div className="text-[12px] text-[#6B6860] truncate">{t.role}</div>
        </div>
        <span className="shrink-0 rounded-full border border-[#DFDDD5] bg-white px-2.5 py-1 text-[10.5px] studio-mono text-[#53514B]">
          {t.project}
        </span>
      </div>
    </div>
  )
}
