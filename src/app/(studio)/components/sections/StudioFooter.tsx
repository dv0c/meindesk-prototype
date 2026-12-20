"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowUp, ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getFeaturedLocations, locationPath } from "../../data/studio-locations"
import { StudioLogo } from "../StudioLogo"

type FooterVariant = "default" | "flux"

function FluxLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  const className =
    "studio-mono text-[10.5px] uppercase tracking-[0.1em] text-white/75 transition-colors hover:text-white sm:text-[11px]"

  if (href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

function FluxCell({
  title,
  children,
  className = "",
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col p-4 sm:p-5 lg:p-6 ${className}`}>
      <div className="mb-5 text-[13px] font-medium tracking-[-0.015em] text-white sm:text-[14px]">
        {title}
      </div>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </div>
  )
}

function FluxFooter({ copy, lang }: { copy: StudioCopy; lang: StudioLang }) {
  const isEl = lang === "el"
  const exploreHeading = isEl ? "Εξερεύνηση" : "Explore"

  return (
    <footer className="relative isolate overflow-hidden text-[#F6F5F1]">
      <Image
        src="/studio/footer-bg.jpg"
        alt=""
        fill
        priority={false}
        sizes="100vw"
        className="object-cover object-center"
        aria-hidden
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(105deg,rgba(6,5,4,0.55)_0%,rgba(6,5,4,0.22)_40%,rgba(6,5,4,0.5)_100%),linear-gradient(to_top,rgba(6,5,4,0.65)_0%,transparent_48%)]"
      />

      <div className="relative studio-container py-8 sm:py-10 lg:py-12">
        {/* One connected hairline frame: brand | 3 cols / legal+© */}
        <div className="border border-white/20">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Brand column — shares frame with link grid */}
            <div className="flex flex-col justify-between gap-8 border-b border-white/20 p-5 sm:p-6 lg:col-span-4 lg:border-b-0 lg:border-r lg:p-7 xl:col-span-5">
              <div>
                <StudioLogo tone="light" size="xl" />
                <p className="mt-5 max-w-sm text-[13px] leading-[1.65] text-white/60 sm:text-[14px]">
                  {copy.footer.tagline}
                </p>
                <p className="mt-3 studio-mono text-[11px] text-white/40">
                  {copy.contact.addressLine}, {copy.contact.city}{" "}
                  {copy.contact.postalCode}
                </p>
              </div>
              <Link
                href="/start"
                className="inline-flex w-fit items-center gap-2 border border-white/25 bg-white/5 px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors hover:border-white/50 hover:bg-white/10"
              >
                {copy.nav.cta}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>

            {/* Link matrix + legal/copyright */}
            <div className="lg:col-span-8 xl:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-3">
                <FluxCell
                  title={copy.footer.navigationHeading}
                  className="border-b border-white/20 sm:border-r"
                >
                  <li>
                    <FluxLink href="/services">{copy.nav.services}</FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/process">{copy.nav.process}</FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/packages">{copy.nav.pricing}</FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/start">{copy.nav.cta}</FluxLink>
                  </li>
                </FluxCell>

                <FluxCell
                  title={exploreHeading}
                  className="border-b border-white/20 sm:border-r"
                >
                  <li>
                    <FluxLink href="/work">{copy.nav.work}</FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/demos">{copy.nav.demos}</FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/articles">
                      {isEl ? "Άρθρα" : "Articles"}
                    </FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/kataskevi-istoselidas">
                      {isEl
                        ? "Κατασκευή ιστοσελίδας"
                        : "Website development"}
                    </FluxLink>
                  </li>
                  {getFeaturedLocations()
                    .slice(0, 4)
                    .map((loc) => (
                      <li key={loc.slug}>
                        <FluxLink href={locationPath(loc.slug)}>
                          {isEl
                            ? `Κατασκευή ιστοσελίδας ${loc.name}`
                            : `Websites in ${loc.nameEn}`}
                        </FluxLink>
                      </li>
                    ))}
                </FluxCell>

                <FluxCell
                  title={copy.footer.connectHeading}
                  className="border-b border-white/20"
                >
                  <li>
                    <FluxLink href={`mailto:${copy.contact.email}`}>
                      {copy.contact.email}
                    </FluxLink>
                  </li>
                  <li>
                    <FluxLink
                      href={`tel:${copy.contact.phoneLandline.replace(/\s/g, "")}`}
                    >
                      {copy.contact.phoneLandline}
                    </FluxLink>
                  </li>
                  <li>
                    <FluxLink
                      href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                    >
                      {copy.contact.phoneMobile}
                    </FluxLink>
                  </li>
                  <li>
                    <FluxLink href="/contact">
                      {copy.contactPage.eyebrow}
                    </FluxLink>
                  </li>
                </FluxCell>
              </div>

              {/* Legal + © inside same frame */}
              <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6 lg:p-7">
                <div>
                  <div className="mb-4 text-[13px] font-medium tracking-[-0.015em] text-white sm:text-[14px]">
                    {copy.footer.legalHeading}
                  </div>
                  <ul className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
                    <li>
                      <FluxLink href="/privacy">
                        {copy.legalPages.privacyLink}
                      </FluxLink>
                    </li>
                    <li>
                      <FluxLink href="/cookies">
                        {copy.legalPages.cookiesLink}
                      </FluxLink>
                    </li>
                    <li>
                      <FluxLink href="/terms">
                        {copy.legalPages.termsLink}
                      </FluxLink>
                    </li>
                    <li>
                      <FluxLink href="/faq">FAQ</FluxLink>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-col gap-2 studio-mono text-[11px] text-white/45 sm:items-end">
                  <p>
                    © {new Date().getFullYear()} {copy.footer.rights}
                  </p>
                  <a
                    href="#top"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    {copy.footer.backToTop}
                    <ArrowUp className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

function DefaultFooter({ copy, lang }: { copy: StudioCopy; lang: StudioLang }) {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#0c0b0a] text-[#F6F5F1]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(234,88,12,0.12),transparent_45%),radial-gradient(ellipse_at_90%_100%,rgba(246,245,241,0.05),transparent_40%)]"
      />

      <div className="relative studio-container py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <StudioLogo tone="light" />
            <p className="mt-5 max-w-md text-[14px] leading-[1.65] text-[#A3A097]">
              {copy.footer.tagline}
            </p>
            <p className="mt-3 studio-mono text-[12px] text-[#7D7A72]">
              {copy.contact.addressLine}, {copy.contact.city}{" "}
              {copy.contact.postalCode}
            </p>
          </div>
          <div className="md:col-span-2">
            <div className="mb-4 studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
              {copy.footer.navigationHeading}
            </div>
            <ul className="space-y-2.5 text-[13.5px] text-[#C6C3B8]">
              <li>
                <Link
                  href="/services"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.nav.services}
                </Link>
              </li>
              <li>
                <Link
                  href="/kataskevi-istoselidas"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {lang === "el"
                    ? "Κατασκευή ιστοσελίδας"
                    : "Website development"}
                </Link>
              </li>
              {getFeaturedLocations()
                .slice(0, 4)
                .map((loc) => (
                  <li key={loc.slug}>
                    <Link
                      href={locationPath(loc.slug)}
                      className="transition-colors hover:text-[#EA580C]"
                    >
                      {lang === "el"
                        ? `Κατασκευή ιστοσελίδας ${loc.name}`
                        : `Websites in ${loc.nameEn}`}
                    </Link>
                  </li>
                ))}
              <li>
                <Link
                  href="/work"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.nav.work}
                </Link>
              </li>
              <li>
                <Link
                  href="/process"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.nav.process}
                </Link>
              </li>
              <li>
                <Link
                  href="/packages"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.nav.pricing}
                </Link>
              </li>
              <li>
                <Link
                  href="/demos"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.nav.demos}
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/articles"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {lang === "el" ? "Άρθρα" : "Articles"}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.contactPage.eyebrow}
                </Link>
              </li>
            </ul>
          </div>
          <div className="md:col-span-3">
            <div className="mb-4 studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
              {copy.footer.connectHeading}
            </div>
            <ul className="space-y-2.5 text-[13.5px] text-[#C6C3B8]">
              <li>
                <a
                  href={`mailto:${copy.contact.email}`}
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${copy.contact.phoneLandline.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.contact.phoneLandline}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.contact.phoneMobile}
                </a>
              </li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <div className="mb-4 studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
              {copy.footer.legalHeading}
            </div>
            <ul className="space-y-2.5 text-[13.5px] text-[#C6C3B8]">
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.legalPages.privacyLink}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.legalPages.cookiesLink}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-[#EA580C]"
                >
                  {copy.legalPages.termsLink}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 pt-6 studio-mono text-[12px] text-[#7D7A72] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {copy.footer.rights}
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#EA580C]"
          >
            {copy.footer.backToTop}
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}

export function StudioFooter({
  copy,
  lang = "el",
  variant = "default",
}: {
  copy: StudioCopy
  lang?: StudioLang
  variant?: FooterVariant
}) {
  if (variant === "flux") {
    return <FluxFooter copy={copy} lang={lang} />
  }
  return <DefaultFooter copy={copy} lang={lang} />
}
