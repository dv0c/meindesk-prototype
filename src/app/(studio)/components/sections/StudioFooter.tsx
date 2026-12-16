"use client"

import Link from "next/link"
import { ArrowUp } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { StudioLogo } from "../StudioLogo"

export function StudioFooter({
  copy,
  lang = "el",
}: {
  copy: StudioCopy
  lang?: StudioLang
}) {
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
              {copy.contact.addressLine}, {copy.contact.city} {copy.contact.postalCode}
            </p>
          </div>
          <div className="md:col-span-2">
            <div className="mb-4 studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
              {copy.footer.navigationHeading}
            </div>
            <ul className="space-y-2.5 text-[13.5px] text-[#C6C3B8]">
              <li>
                <Link href="/services" className="transition-colors hover:text-[#EA580C]">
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
              <li>
                <Link href="/work" className="transition-colors hover:text-[#EA580C]">
                  {copy.nav.work}
                </Link>
              </li>
              <li>
                <Link href="/process" className="transition-colors hover:text-[#EA580C]">
                  {copy.nav.process}
                </Link>
              </li>
              <li>
                <Link href="/packages" className="transition-colors hover:text-[#EA580C]">
                  {copy.nav.pricing}
                </Link>
              </li>
              <li>
                <Link href="/demos" className="transition-colors hover:text-[#EA580C]">
                  {copy.nav.demos}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-[#EA580C]">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/articles" className="transition-colors hover:text-[#EA580C]">
                  {lang === "el" ? "Άρθρα" : "Articles"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#EA580C]">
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
                <Link href="/privacy" className="transition-colors hover:text-[#EA580C]">
                  {copy.legalPages.privacyLink}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="transition-colors hover:text-[#EA580C]">
                  {copy.legalPages.cookiesLink}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-[#EA580C]">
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
