"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { StudioLogo } from "../StudioLogo"
import { CountUp } from "../CountUp"

interface HeroSectionProps {
  copy: StudioCopy
}

export function HeroSection({ copy }: HeroSectionProps) {
  return (
    <>
      {/* Negative margin pulls hero under the sticky transparent header */}
      <section className="relative isolate -mt-[4.5rem] sm:-mt-20 min-h-[68svh] sm:min-h-[72svh] overflow-hidden bg-[#1a1917] text-[#F6F5F1]">
        <Image
          src="/studio/hero-bg.jpg"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-[72%_40%]"
          sizes="100vw"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#121211]/90 via-[#121211]/30 to-[#121211]/20"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-[#121211]/85 via-[#121211]/45 to-transparent"
        />

        <div className="relative studio-container flex min-h-[68svh] sm:min-h-[72svh] flex-col justify-end pb-10 pt-24 sm:pb-12 sm:pt-28">
          <div className="max-w-[42rem]">
            <StudioLogo href={null} size="xl" tone="light" />

            <h1 className="mt-4 text-[2.15rem] sm:text-[3rem] xl:text-[3.5rem] font-semibold leading-[1.08] tracking-[-0.036em] text-[#F6F5F1] max-w-[18ch] sm:max-w-[22ch]">
              {copy.hero.titleBefore}
              <span className="studio-serif italic font-normal text-[#EA580C]">
                {copy.hero.titleItalic}
              </span>
            </h1>

            <p className="mt-3 text-[16px] sm:text-[17px] leading-[1.55] text-[#C8C5BC] max-w-[42ch]">
              {copy.hero.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/start"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-[#EA580C] hover:bg-[#C2410C] text-white px-6 text-[14px] font-medium transition-colors"
              >
                {copy.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#demos"
                className="inline-flex h-11 items-center gap-2 rounded-[6px] border border-white/40 bg-transparent hover:border-white hover:bg-white/5 px-6 text-[14px] font-medium transition-colors"
              >
                {copy.hero.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#DFDDD5] bg-[#F6F5F1]">
        <div className="studio-container py-6 sm:py-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-3 gap-4 sm:gap-8 max-w-xl w-full">
            {copy.hero.counters.map((c) => (
              <div key={c.label} className="border-l border-[#DFDDD5] pl-3">
                <div className="text-[20px] sm:text-[24px] font-semibold tracking-tight text-[#121211]">
                  <CountUp value={c.value} />
                </div>
                <div className="text-[11px] studio-mono text-[#7D7A72] mt-0.5">{c.label}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] studio-mono text-[#6B6860] lg:justify-end">
            <span>{copy.contact.locationLabel}</span>
            <span>{copy.contact.responseTime}</span>
            <a
              href={`mailto:${copy.contact.email}`}
              className="text-[#121211] underline underline-offset-4 decoration-[#C6C3B8] hover:decoration-[#EA580C]"
            >
              {copy.contact.email}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
