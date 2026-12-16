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
import type { DemoCategory, StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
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
  lang?: StudioLang
  demoFilter: DemoCategory
  onFilterChange: (id: DemoCategory) => void
}

export function DemosSection({ copy, lang = "el", demoFilter, onFilterChange }: DemosSectionProps) {
  const seoUi = getStudioSeo(lang).ui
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
    <section id="demos" className="border-b border-[#DFDDD5] bg-[#F6F5F1] py-16 sm:py-24">
      <div className="studio-container">
        <Reveal>
          <div className="max-w-3xl pb-10">
            <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
              {copy.demosSection.eyebrow}
            </p>
            <h2 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
              {copy.demosSection.heading}
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.65] text-[#53514B]">
              {copy.demosSection.intro}
            </p>
            <Link
              href="/demos"
              className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
            >
              {seoUi.viewAll}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <LayoutGroup>
          <div className="-mx-1 mb-10 overflow-x-auto snap-x snap-mandatory scrollbar-none">
            <div className="inline-flex min-w-full gap-1 border-b border-[#DFDDD5] pb-px sm:min-w-0">
              {counts.map((f) => {
                const Icon = FILTER_ICONS[f.id]
                const active = demoFilter === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onFilterChange(f.id)}
                    className={`relative snap-start shrink-0 inline-flex items-center gap-1.5 px-3.5 py-3 text-[12.5px] font-medium cursor-pointer transition-colors ${
                      active ? "text-[#121211]" : "text-[#6B6860] hover:text-[#121211]"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="demo-filter-line"
                        className="absolute inset-x-2 bottom-0 h-[2px] bg-[#EA580C]"
                        transition={{ type: "spring", stiffness: 320, damping: 32 }}
                      />
                    ) : null}
                    <span className="relative z-[1] inline-flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5" />
                      {f.label}
                      <span
                        className={`studio-mono text-[10.5px] ${
                          active ? "text-[#EA580C]" : "text-[#9A968C]"
                        }`}
                      >
                        {f.count}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </LayoutGroup>

        <div className="-mx-1 mb-12">
          <Marquee duration={55}>
            {copy.demosSection.items.map((d) => (
              <div key={`mq-${d.id}`} className="mx-2 w-56 shrink-0 sm:w-64">
                <div className="relative h-36 overflow-hidden border border-[#DFDDD5] bg-[#EEECE4]">
                  <Image
                    src={d.image}
                    alt={d.title}
                    fill
                    className="object-cover object-top"
                    unoptimized
                  />
                </div>
                <div className="mt-2 truncate text-[12px] font-medium text-[#121211]">{d.title}</div>
              </div>
            ))}
          </Marquee>
        </div>

        <motion.div layout className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {demos.map((demo) => (
              <motion.article
                key={demo.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="group flex flex-col"
              >
                <div className="relative">
                  <BrowserFrame
                    url={`demo.meindesk.gr/${demo.slug}`}
                    src={demo.image}
                    fullSrc={demo.imageFull}
                    alt={demo.title}
                    heightClassName="h-48 sm:h-52"
                  />
                  <span className="absolute top-3 left-3 z-[2] studio-mono text-[10.5px] font-medium text-[#F6F5F1] bg-[#121211]/75 px-2.5 py-1 backdrop-blur-sm">
                    {demo.categoryLabel}
                  </span>
                  <div className="absolute inset-0 z-[3] flex flex-wrap items-center justify-center gap-2 bg-[#121211]/55 p-3 opacity-0 transition-opacity group-hover:opacity-100">
                    <a
                      href={demo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-demo-cta inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#121211] transition-transform hover:-translate-y-0.5"
                    >
                      {copy.demosSection.liveLabel}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    <Link
                      href={`/demos/${demo.slug}`}
                      className="studio-demo-cta inline-flex items-center gap-1.5 bg-white/90 px-3.5 py-2 text-[12.5px] font-medium text-[#121211] transition-transform hover:-translate-y-0.5"
                    >
                      {seoUi.viewDetails}
                    </Link>
                    <Link
                      href={`/start?demo=${demo.slug}&service=demo`}
                      className="studio-demo-cta inline-flex items-center gap-1.5 bg-[#EA580C] px-3.5 py-2 text-[12.5px] font-medium text-white transition-transform hover:-translate-y-0.5"
                    >
                      {copy.demosSection.wantLabel}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </div>
                </div>
                <div className="mt-4 flex items-start justify-between gap-3 border-t border-[#DFDDD5] pt-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-[17px] font-semibold tracking-tight text-[#121211]">
                      <Link href={`/demos/${demo.slug}`} className="hover:text-[#EA580C]">
                        {demo.title}
                      </Link>
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[13px] text-[#53514B]">{demo.tagline}</p>
                  </div>
                  <Link
                    href={`/start?demo=${demo.slug}&service=demo`}
                    className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#DFDDD5] text-[#121211] transition-all group-hover:border-[#EA580C] group-hover:bg-[#EA580C] group-hover:text-white group-hover:rotate-45"
                    aria-label={copy.demosSection.wantLabel}
                  >
                    <ArrowUpRight className="h-4 w-4" />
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
