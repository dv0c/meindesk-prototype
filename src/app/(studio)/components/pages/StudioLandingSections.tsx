"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Check } from "lucide-react"
import type { ReactNode } from "react"
import type { StudioSeoUi } from "../../data/studio-seo-pages"
import { SeoBreadcrumb } from "./StudioSeoChrome"

export function LandingBand({
  children,
  className = "border-b border-[#DFDDD5] bg-[#F6F5F1]",
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <section id={id} className={className}>
      <div className="studio-container py-16 sm:py-24">{children}</div>
    </section>
  )
}

export function LandingHero({
  ui,
  eyebrow,
  heading,
  support,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  hubHref,
  hubLabel,
  current,
  media,
  tone = "light",
}: {
  ui: StudioSeoUi
  eyebrow: string
  heading: string
  support: string
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
  hubHref?: string
  hubLabel?: string
  current?: string
  media?: { src: string; alt: string }
  tone?: "light" | "dark"
}) {
  const dark = tone === "dark"
  return (
    <section
      className={`relative overflow-hidden border-b ${
        dark ? "border-white/10 bg-[#0c0b0a] text-[#F6F5F1]" : "border-[#DFDDD5] bg-[#F6F5F1] text-[#121211]"
      }`}
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 ${
          dark
            ? "bg-[radial-gradient(ellipse_at_15%_0%,rgba(234,88,12,0.18),transparent_45%),radial-gradient(ellipse_at_90%_80%,rgba(246,245,241,0.06),transparent_40%)]"
            : "bg-[radial-gradient(ellipse_at_10%_0%,rgba(234,88,12,0.1),transparent_42%),radial-gradient(ellipse_at_100%_40%,rgba(18,18,17,0.04),transparent_45%)]"
        }`}
      />
      <div className="relative studio-container pt-28 pb-16 sm:pt-32 sm:pb-24">
        <SeoBreadcrumb
          ui={ui}
          hubHref={hubHref}
          hubLabel={hubLabel}
          current={current}
        />
        <div
          className={`mt-10 grid grid-cols-1 items-end gap-10 ${
            media ? "lg:grid-cols-12" : ""
          }`}
        >
          <div className={media ? "lg:col-span-6" : "max-w-3xl"}>
            <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
              {eyebrow}
            </p>
            <h1 className="mt-4 studio-display text-[clamp(2.75rem,7vw,5rem)] leading-[0.92] tracking-[-0.02em]">
              {heading}
            </h1>
            <p
              className={`mt-5 max-w-xl text-[16px] leading-[1.7] ${
                dark ? "text-[#C6C3B8]" : "text-[#53514B]"
              }`}
            >
              {support}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href={primaryHref}
                className="inline-flex items-center gap-2 bg-[#EA580C] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#C2410C]"
              >
                {primaryLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {secondaryHref && secondaryLabel ? (
                <Link
                  href={secondaryHref}
                  className={`inline-flex items-center gap-2 border px-5 py-3.5 text-[14px] font-medium transition-colors ${
                    dark
                      ? "border-white/20 text-[#F6F5F1] hover:border-[#EA580C] hover:text-[#EA580C]"
                      : "border-[#D4D1C7] text-[#121211] hover:border-[#EA580C] hover:text-[#EA580C]"
                  }`}
                >
                  {secondaryLabel}
                </Link>
              ) : null}
            </div>
          </div>
          {media ? (
            <div className="relative lg:col-span-6">
              <div className="relative aspect-[16/11] overflow-hidden border border-[#DFDDD5]/80 bg-[#EAE8E1]">
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export function LandingAudience({
  heading,
  forWho,
  outcomesHeading,
  outcomes,
}: {
  heading: string
  forWho: string
  outcomesHeading: string
  outcomes: string[]
}) {
  return (
    <LandingBand>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C]">
            {heading}
          </p>
          <p className="mt-4 text-[18px] leading-[1.65] font-medium tracking-tight text-[#121211]">
            {forWho}
          </p>
        </div>
        <div className="lg:col-span-7">
          <h2 className="text-[22px] font-semibold tracking-tight text-[#121211]">
            {outcomesHeading}
          </h2>
          <ul className="mt-6 space-y-4">
            {outcomes.map((o) => (
              <li key={o.slice(0, 48)} className="flex gap-3 text-[15px] leading-[1.65] text-[#53514B]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA580C]" />
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LandingBand>
  )
}

export function LandingIncludes({
  eyebrow,
  heading,
  items,
}: {
  eyebrow: string
  heading: string
  items: string[]
}) {
  return (
    <LandingBand className="border-b border-[#DFDDD5] bg-white">
      <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C]">
        {eyebrow}
      </p>
      <h2 className="mt-3 max-w-2xl studio-display text-[clamp(2rem,4vw,3rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
        {heading}
      </h2>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-start gap-3 border border-[#DFDDD5] bg-[#F6F5F1] px-5 py-4 text-[14.5px] text-[#121211]"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </LandingBand>
  )
}

export function LandingInvestment({
  ui,
  timeline,
  priceLabel,
  note,
  vatToggle,
}: {
  ui: StudioSeoUi
  timeline?: string
  priceLabel: string
  note: string
  vatToggle?: ReactNode
}) {
  return (
    <LandingBand className="border-b border-white/10 bg-[#0c0b0a] text-[#F6F5F1]">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C]">
            {ui.investmentHeading}
          </p>
          <div className="mt-4 studio-display text-[clamp(2.75rem,6vw,4rem)] leading-none tracking-tight">
            {priceLabel}
          </div>
          {vatToggle ? <div className="mt-5">{vatToggle}</div> : null}
        </div>
        <div className="lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-10">
          {timeline ? (
            <div>
              <div className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
                {ui.timelineHeading}
              </div>
              <p className="mt-2 text-[20px] font-semibold text-[#F6F5F1]">{timeline}</p>
            </div>
          ) : null}
          <p className="mt-6 text-[15px] leading-[1.65] text-[#A3A097]">{note}</p>
          <p className="mt-4 text-[13.5px] leading-[1.6] text-[#7D7A72]">{ui.ownershipNote}</p>
        </div>
      </div>
    </LandingBand>
  )
}

export function LandingProof({
  heading,
  links,
}: {
  heading: string
  links: { href: string; label: string; meta?: string }[]
}) {
  if (!links.length) return null
  return (
    <LandingBand>
      <h2 className="studio-display text-[clamp(2rem,4vw,3rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
        {heading}
      </h2>
      <ul className="mt-10 divide-y divide-[#DFDDD5] border-y border-[#DFDDD5]">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="group flex flex-col gap-1 py-5 transition-colors sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-[17px] font-semibold tracking-tight text-[#121211] group-hover:text-[#EA580C]">
                {l.label}
              </span>
              <span className="inline-flex items-center gap-2 studio-mono text-[12px] text-[#7D7A72]">
                {l.meta || ""}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </LandingBand>
  )
}

export function LandingClosingCta({
  heading,
  body,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  heading: string
  body: string
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}) {
  return (
    <LandingBand className="border-b border-[#DFDDD5] bg-[#FFF1E8]">
      <div className="max-w-2xl">
        <h2 className="studio-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
          {heading}
        </h2>
        <p className="mt-4 text-[16px] leading-[1.7] text-[#53514B]">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={primaryHref}
            className="inline-flex items-center gap-2 bg-[#121211] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#EA580C]"
          >
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
          {secondaryHref && secondaryLabel ? (
            <Link
              href={secondaryHref}
              className="inline-flex items-center gap-2 border border-[#121211]/20 px-5 py-3.5 text-[14px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
            >
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </LandingBand>
  )
}

export function LandingCatalog({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <LandingBand className="border-b border-[#DFDDD5] bg-white">
      <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C]">
        {heading}
      </p>
      <h2 className="mt-3 studio-display text-[clamp(2rem,4vw,3rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
        {heading}
      </h2>
      <div className="mt-10">{children}</div>
    </LandingBand>
  )
}

export function LandingSupport({
  heading,
  body,
  ctaHref,
  ctaLabel,
}: {
  heading: string
  body: string
  ctaHref: string
  ctaLabel: string
}) {
  return (
    <LandingBand>
      <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C]">
            {heading}
          </p>
          <h2 className="mt-3 studio-display text-[clamp(2rem,4vw,3rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
            {heading}
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-[#53514B]">{body}</p>
        </div>
        <div className="lg:col-span-4 lg:justify-self-end">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 border-b border-[#121211] pb-1 text-[14px] font-medium text-[#121211] hover:border-[#EA580C] hover:text-[#EA580C]"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </LandingBand>
  )
}

export function VatToggleButtons({
  includeVat,
  setIncludeVat,
  exLabel,
  incLabel,
  note,
  light,
}: {
  includeVat: boolean
  setIncludeVat: (v: boolean) => void
  exLabel: string
  incLabel: string
  note: string
  light?: boolean
}) {
  return (
    <div>
      <div
        className={`inline-flex border p-1 ${
          light ? "border-white/20 bg-white/5" : "border-[#DFDDD5] bg-white"
        }`}
      >
        <button
          type="button"
          onClick={() => setIncludeVat(false)}
          className={`cursor-pointer px-3.5 py-2 studio-mono text-[11px] uppercase tracking-[0.12em] ${
            !includeVat
              ? light
                ? "bg-[#F6F5F1] text-[#121211]"
                : "bg-[#121211] text-white"
              : light
                ? "text-[#A3A097]"
                : "text-[#6B6860]"
          }`}
        >
          {exLabel}
        </button>
        <button
          type="button"
          onClick={() => setIncludeVat(true)}
          className={`cursor-pointer px-3.5 py-2 studio-mono text-[11px] uppercase tracking-[0.12em] ${
            includeVat
              ? light
                ? "bg-[#F6F5F1] text-[#121211]"
                : "bg-[#121211] text-white"
              : light
                ? "text-[#A3A097]"
                : "text-[#6B6860]"
          }`}
        >
          {incLabel}
        </button>
      </div>
      <p className={`mt-2 studio-mono text-[11px] ${light ? "text-[#7D7A72]" : "text-[#7D7A72]"}`}>
        {note}
      </p>
    </div>
  )
}
