"use client"

import { ArrowUpRight } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"
import { BrowserFrame } from "../BrowserFrame"

export function WorkSection({ copy }: { copy: StudioCopy }) {
  const featured = copy.workSection.items.find((i) => i.featured) || copy.workSection.items[0]
  const rest = copy.workSection.items.filter((i) => i.id !== featured.id)

  return (
    <section id="work" className="py-16 sm:py-24 border-b border-[#DFDDD5]">
      <div className="studio-container">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12">
            <div className="lg:col-span-7">
              <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
                {copy.workSection.eyebrow}
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
                {copy.workSection.heading}
              </h2>
            </div>
            <p className="lg:col-span-5 text-[15px] leading-[1.6] text-[#53514B]">
              {copy.workSection.intro}
            </p>
          </div>
        </Reveal>

        <Reveal>
          <article className="mb-6 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden rounded-[14px] border border-[#DFDDD5] bg-white">
            <div className="lg:col-span-7 p-4 sm:p-5">
              <BrowserFrame
                url={featured.domain}
                src={featured.image}
                fullSrc={featured.imageFull}
                alt={featured.name}
                heightClassName="h-56 sm:h-72 lg:h-[22rem]"
              />
            </div>
            <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 border-t lg:border-t-0 lg:border-l border-[#ECEAE3]">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="studio-display text-[2.4rem] leading-none text-[#EA580C]/80">01</span>
                  <span className="text-[11px] studio-mono text-[#7D7A72]">{featured.sector}</span>
                </div>
                <h3 className="mt-4 text-[26px] font-semibold tracking-tight">{featured.name}</h3>
                <p className="mt-3 text-[14.5px] leading-[1.65] text-[#53514B]">{featured.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {featured.deliverable.split("·").map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-[#DFDDD5] bg-[#F6F5F1] px-2.5 py-1 text-[11px] text-[#53514B]"
                    >
                      {chip.trim()}
                    </span>
                  ))}
                </div>
              </div>
              <a
                href={featured.url}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-[#DFDDD5] bg-[#F6F5F1] pl-4 pr-1.5 py-1.5 text-[13px] font-medium transition-all hover:border-[#EA580C] hover:bg-[#EA580C] hover:text-white group"
              >
                {copy.workSection.visitLabel}
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#121211] group-hover:bg-white/20 group-hover:text-white">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </a>
            </div>
          </article>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {rest.map((item, i) => {
            const num = String(i + 2).padStart(2, "0")
            return (
              <Reveal key={item.id} delay={0.06 * (i % 4)}>
                <article className="group rounded-[12px] border border-[#DFDDD5] bg-white p-4 sm:p-5 flex flex-col transition-colors hover:border-[#B6B2A6]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="studio-display text-[1.6rem] leading-none text-[#EA580C]/70">{num}</span>
                    <span className="text-[11px] studio-mono text-[#7D7A72]">{item.sector}</span>
                  </div>
                  <BrowserFrame
                    url={item.domain}
                    src={item.image}
                    fullSrc={item.imageFull}
                    alt={item.name}
                    heightClassName="h-44 sm:h-52"
                  />
                  <h3 className="mt-4 text-[18px] font-semibold tracking-tight">{item.name}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#53514B] flex-1">{item.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.deliverable.split("·").map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-[#ECEAE3] bg-[#F6F5F1] px-2 py-0.5 text-[10.5px] text-[#6B6860]"
                      >
                        {chip.trim()}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#ECEAE3] flex justify-end">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#DFDDD5] pl-3.5 pr-1 py-1 text-[12.5px] font-medium transition-all group-hover:border-[#EA580C] group-hover:bg-[#EA580C] group-hover:text-white"
                    >
                      {copy.workSection.visitLabel}
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F5F1] group-hover:bg-white/20">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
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
