"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import type { StudioSeoFeature, StudioSeoHub, StudioSeoUi } from "../../data/studio-seo-pages"

export function SeoBreadcrumb({
  ui,
  hubHref,
  hubLabel,
  current,
}: {
  ui: StudioSeoUi
  hubHref?: string
  hubLabel?: string
  current?: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
      <Link href="/" className="transition-colors hover:text-[#EA580C]">
        ← {ui.backHome}
      </Link>
      {hubHref && hubLabel ? (
        <>
          <span aria-hidden>/</span>
          <Link href={hubHref} className="transition-colors hover:text-[#EA580C]">
            {hubLabel}
          </Link>
        </>
      ) : null}
      {current ? (
        <>
          <span aria-hidden>/</span>
          <span className="text-[#53514B] normal-case tracking-normal">{current}</span>
        </>
      ) : null}
    </div>
  )
}

export function SeoPageHero({
  eyebrow,
  heading,
  intro,
  body,
}: {
  eyebrow: string
  heading: string
  intro: string
  body?: string[]
}) {
  return (
    <header className="max-w-3xl">
      <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
        {eyebrow}
      </p>
      <h1 className="mt-4 studio-display text-[clamp(2.5rem,6vw,4.25rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
        {heading}
      </h1>
      <p className="mt-5 text-[16px] leading-[1.7] text-[#53514B]">{intro}</p>
      {body && body.length > 0 ? (
        <div className="mt-5 space-y-3">
          {body.map((p) => (
            <p key={p.slice(0, 40)} className="text-[15px] leading-[1.7] text-[#6B6860]">
              {p}
            </p>
          ))}
        </div>
      ) : null}
    </header>
  )
}

export function SeoCtaRow({
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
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
          className="inline-flex items-center gap-2 border border-[#D4D1C7] px-5 py-3.5 text-[14px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
        >
          {secondaryLabel}
        </Link>
      ) : null}
    </div>
  )
}

export function SeoIncludes({
  heading,
  items,
}: {
  heading: string
  items: string[]
}) {
  if (!items.length) return null
  return (
    <section className="mt-14">
      <h2 className="text-[18px] font-semibold tracking-tight text-[#121211]">{heading}</h2>
      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[14px] text-[#121211]">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function SeoRelated({
  heading,
  links,
}: {
  heading: string
  links: { href: string; label: string }[]
}) {
  if (!links.length) return null
  return (
    <section className="mt-16 border-t border-[#DFDDD5] pt-10">
      <h2 className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
        {heading}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-[14px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function hubCtas(hub: StudioSeoHub, paths: { primary: string; secondary: string }) {
  return {
    primaryHref: paths.primary,
    primaryLabel: hub.primaryCta,
    secondaryHref: paths.secondary,
    secondaryLabel: hub.secondaryCta,
  }
}

export function featureForWho(ui: StudioSeoUi, feature: StudioSeoFeature) {
  return (
    <section className="mt-12 max-w-2xl border-l-2 border-[#EA580C]/50 pl-5">
      <h2 className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
        {ui.forWhoHeading}
      </h2>
      <p className="mt-2 text-[15px] leading-[1.65] text-[#53514B]">{feature.forWho}</p>
    </section>
  )
}
