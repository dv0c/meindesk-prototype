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
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0c0b0a] text-[#F6F5F1]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(234,88,12,0.12),transparent_40%)]"
      />

      <div className="relative studio-container pt-16 pb-10 sm:pt-24 sm:pb-12">
        <Reveal>
          <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
            {copy.testimonialsSection.eyebrow}
          </p>
          <h2 className="mt-4 max-w-4xl studio-display text-[clamp(2.5rem,7vw,5rem)] leading-[0.92] tracking-[-0.02em]">
            {copy.testimonialsSection.heading}
          </h2>
          <p className="mt-3 studio-mono text-[12px] text-[#7D7A72]">
            {copy.testimonialsSection.draftNote}
          </p>
        </Reveal>
      </div>

      <div className="relative pb-6">
        <Marquee duration={52} pauseOnHover>
          {copy.testimonialsSection.items.map((t) => (
            <QuoteStrip key={t.id} t={t} />
          ))}
        </Marquee>
      </div>
      <div className="relative border-t border-white/8 pb-14 pt-6">
        <Marquee duration={60} reverse pauseOnHover>
          {[...copy.testimonialsSection.items].reverse().map((t) => (
            <QuoteStrip key={`r-${t.id}`} t={t} muted />
          ))}
        </Marquee>
      </div>
    </section>
  )
}

function QuoteStrip({
  t,
  muted = false,
}: {
  t: StudioCopy["testimonialsSection"]["items"][number]
  muted?: boolean
}) {
  return (
    <figure
      className={`mx-4 sm:mx-6 flex w-[min(92vw,28rem)] shrink-0 flex-col justify-between border border-white/10 bg-white/[0.03] px-6 py-7 sm:w-[32rem] sm:px-8 sm:py-8 ${
        muted ? "opacity-70" : ""
      }`}
    >
      <blockquote className="studio-serif text-[1.2rem] leading-[1.45] text-[#E8E5DC] sm:text-[1.35rem]">
        &ldquo;{t.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-3 border-t border-white/10 pt-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-[#161614] text-[11px] font-semibold text-[#EA580C]">
          {initials(t.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium text-[#F6F5F1]">{t.name}</div>
          <div className="truncate text-[12px] text-[#7D7A72]">{t.role}</div>
        </div>
        <span className="shrink-0 studio-mono text-[10.5px] text-[#A3A097]">{t.project}</span>
      </figcaption>
    </figure>
  )
}
