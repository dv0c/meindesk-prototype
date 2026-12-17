"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
import { Reveal } from "../Reveal"
import { WorkShot } from "../WorkShot"

export function WorkSection({ copy, lang = "el" }: { copy: StudioCopy; lang?: StudioLang }) {
  const featured = copy.workSection.items.find((i) => i.featured) || copy.workSection.items[0]
  const rest = copy.workSection.items.filter((i) => i.id !== featured.id)
  const seoUi = getStudioSeo(lang).ui

  return (
    <section id="work" className="border-b border-[#DFDDD5] bg-[#F6F5F1] py-16 sm:py-24">
      <div className="studio-container">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-6 pb-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {copy.workSection.eyebrow}
              </p>
              <h2 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
                {copy.workSection.heading}
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="text-[15px] leading-[1.65] text-[#53514B]">{copy.workSection.intro}</p>
              <Link
                href="/work"
                className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
              >
                {seoUi.viewAll}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <article className="grid grid-cols-1 items-end gap-8 border-y border-[#DFDDD5] py-10 lg:grid-cols-12 lg:gap-12 lg:py-14">
            <Link
              href={`/work/${featured.id}`}
              className="block lg:col-span-8"
              aria-label={featured.name}
            >
              <WorkShot
                src={featured.image}
                alt={featured.name}
                heightClassName="h-[18rem] sm:h-[26rem] lg:h-[30rem]"
                priority
              />
            </Link>
            <div className="flex flex-col lg:col-span-4 lg:pb-1">
              <div className="flex items-baseline gap-3">
                <span className="studio-mono text-[12px] tabular-nums text-[#EA580C]">01</span>
                <span className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
                  {featured.sector}
                </span>
              </div>
              <h3 className="mt-4 text-[clamp(1.6rem,3vw,2.25rem)] font-semibold tracking-[-0.03em] text-[#121211]">
                <Link href={`/work/${featured.id}`} className="hover:text-[#EA580C]">
                  {featured.name}
                </Link>
              </h3>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#53514B]">{featured.summary}</p>
              <p className="mt-5 studio-mono text-[11px] text-[#7D7A72]">
                {featured.deliverable}
              </p>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                <Link
                  href={`/work/${featured.id}`}
                  className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] transition-colors hover:text-[#EA580C]"
                >
                  {seoUi.viewDetails}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={featured.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] transition-colors hover:text-[#EA580C]"
                >
                  {copy.workSection.visitLabel}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </article>
        </Reveal>

        <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2 md:mt-6">
          {rest.map((item, i) => {
            const num = String(i + 2).padStart(2, "0")
            return (
              <Reveal key={item.id} delay={0.05 * (i % 4)}>
                <article className="group flex flex-col">
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <span className="studio-mono text-[12px] tabular-nums text-[#EA580C]">
                      {num}
                    </span>
                    <span className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
                      {item.sector}
                    </span>
                  </div>
                  <Link href={`/work/${item.id}`} className="block" aria-label={item.name}>
                    <WorkShot
                      src={item.image}
                      alt={item.name}
                      heightClassName="h-52 sm:h-64"
                    />
                  </Link>
                  <h3 className="mt-5 text-[1.35rem] font-semibold tracking-[-0.02em] text-[#121211] transition-colors group-hover:text-[#53514B]">
                    <Link href={`/work/${item.id}`}>{item.name}</Link>
                  </h3>
                  <p className="mt-2 flex-1 text-[14px] leading-[1.65] text-[#53514B]">
                    {item.summary}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <span className="studio-mono text-[11px] text-[#7D7A72]">{item.domain}</span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#121211] transition-colors hover:text-[#EA580C]"
                    >
                      {copy.workSection.visitLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
