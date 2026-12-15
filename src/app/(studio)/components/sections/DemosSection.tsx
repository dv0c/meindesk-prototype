"use client"

import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, LayoutGroup, motion } from "framer-motion"
import {
  ArrowUpRight,
  Building2,
  Car,
  Cross,
  Dumbbell,
  ExternalLink,
  Factory,
  HeartPulse,
  LayoutGrid,
  PartyPopper,
  Scissors,
  UtensilsCrossed,
} from "lucide-react"
import type { DemoCategory, StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"
import { Marquee } from "../Marquee"
import { BrowserFrame } from "../BrowserFrame"

const FILTER_ICONS: Record<DemoCategory, React.ComponentType<{ className?: string }>> = {
  all: LayoutGrid,
  hospitality: Building2,
  health: HeartPulse,
  beauty: Scissors,
  food: UtensilsCrossed,
  auto: Car,
  events: PartyPopper,
  services: Cross,
  fitness: Dumbbell,
  industry: Factory,
}

interface DemosSectionProps {
  copy: StudioCopy
  demoFilter: DemoCategory
  onFilterChange: (id: DemoCategory) => void
}

export function DemosSection({ copy, demoFilter, onFilterChange }: DemosSectionProps) {
  const demos =
    demoFilter === "all"
      ? copy.demosSection.items
      : copy.demosSection.items.filter((d) => d.category === demoFilter)

  const counts = copy.demosSection.filters.map((f) => ({
    ...f,
    count:
      f.id === "all"
        ? copy.demosSection.items.length
        : copy.demosSection.items.filter((d) => d.category === f.id).length,
  }))

  return (
    <section id="demos" className="py-16 sm:py-24 bg-[#EEECE4]/65 border-b border-[#DFDDD5]">
      <div className="studio-container">
        <Reveal>
          <div className="max-w-2xl pb-8">
            <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
              {copy.demosSection.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
              {copy.demosSection.heading}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#53514B]">{copy.demosSection.intro}</p>
          </div>
        </Reveal>

        <LayoutGroup>
          <div className="mb-8 -mx-1 overflow-x-auto snap-x snap-mandatory scrollbar-none">
            <div className="inline-flex min-w-full sm:min-w-0 rounded-[10px] border border-[#DFDDD5] bg-white p-1.5 gap-1">
              {counts.map((f) => {
                const Icon = FILTER_ICONS[f.id]
                const active = demoFilter === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onFilterChange(f.id)}
                    className={`relative snap-start shrink-0 inline-flex items-center gap-1.5 rounded-[7px] px-3.5 py-2 text-[12.5px] font-medium cursor-pointer transition-colors ${
                      active ? "text-[#121211]" : "text-[#6B6860] hover:text-[#121211]"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="demo-filter-pill"
                        className="absolute inset-0 rounded-[7px] bg-[#F6F5F1] border border-[#DFDDD5]"
                        transition={{ type: "spring", stiffness: 260, damping: 34 }}
                      />
                    ) : null}
                    <span className="relative z-[1] inline-flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {f.label}
                      <span className={`studio-mono text-[10.5px] ${active ? "text-[#EA580C]" : "text-[#9A968C]"}`}>
                        {f.count}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </LayoutGroup>

        <div className="mb-10 -mx-1">
          <Marquee duration={55}>
            {copy.demosSection.items.map((d) => (
              <div key={`mq-${d.id}`} className="mx-2 w-56 sm:w-64 shrink-0">
                <div className="rounded-[6px] overflow-hidden border border-[#DFDDD5] bg-white h-36 relative">
                  <Image src={d.image} alt={d.title} fill className="object-cover object-top" unoptimized />
                </div>
                <div className="mt-2 text-[12px] font-medium truncate">{d.title}</div>
              </div>
            ))}
          </Marquee>
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {demos.map((demo) => (
              <motion.article
                key={demo.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="group bg-white border border-[#DFDDD5] hover:border-[#B6B2A6] rounded-[12px] overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative p-3 pb-0">
                  <div className="relative">
                    <BrowserFrame
                      url={`demo.meindesk.gr/${demo.slug}`}
                      src={demo.image}
                      fullSrc={demo.imageFull}
                      alt={demo.title}
                      heightClassName="h-44 sm:h-48"
                    />
                    <span className="absolute top-3 left-3 z-[2] rounded-full bg-white/95 border border-[#DFDDD5] px-2.5 py-1 text-[10.5px] studio-mono font-medium">
                      {demo.categoryLabel}
                    </span>
                    <div className="absolute inset-0 z-[3] flex items-center justify-center gap-2 rounded-[10px] bg-[#121211]/55 opacity-0 transition-opacity group-hover:opacity-100">
                      <a
                        href={demo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[6px] bg-white px-3.5 py-2 text-[12.5px] font-medium"
                      >
                        {copy.demosSection.liveLabel}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <Link
                        href={`/start?demo=${demo.slug}&service=demo`}
                        className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#EA580C] text-white px-3.5 py-2 text-[12.5px] font-medium"
                      >
                        {copy.demosSection.wantLabel}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="p-5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-semibold tracking-tight truncate">{demo.title}</h3>
                    <p className="mt-1 text-[13px] text-[#53514B] line-clamp-2">{demo.tagline}</p>
                  </div>
                  <Link
                    href={`/start?demo=${demo.slug}&service=demo`}
                    className="shrink-0 mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFDDD5] bg-[#F6F5F1] text-[#121211] transition-all group-hover:bg-[#EA580C] group-hover:border-[#EA580C] group-hover:text-white group-hover:rotate-45"
                    aria-label={copy.demosSection.wantLabel}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
