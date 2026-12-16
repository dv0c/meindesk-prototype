"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"

export function ContactSection({ copy }: { copy: StudioCopy }) {
  const address = `${copy.contact.addressLine}, ${copy.contact.city} ${copy.contact.postalCode}`

  return (
    <section id="contact" className="relative overflow-hidden border-b border-[#DFDDD5] bg-[#F6F5F1]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(234,88,12,0.06),transparent_42%)]"
      />

      <div className="relative studio-container pt-16 pb-12 sm:pt-24 sm:pb-16">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-8 border-b border-[#DFDDD5] pb-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {copy.contactSection.eyebrow}
              </p>
              <h2 className="mt-4 max-w-4xl studio-display text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
                {copy.contactSection.heading}
              </h2>
            </div>
            <div className="lg:col-span-4 lg:pb-2">
              <p className="text-[15px] leading-[1.65] text-[#53514B]">{copy.contactSection.intro}</p>
              <p className="mt-4 studio-mono text-[12px] text-[#7D7A72]">
                {copy.contact.responseTime}
                <span className="mx-2 text-[#EA580C]">·</span>
                {copy.contact.workingHours}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <dl className="space-y-8">
              <div>
                <dt className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
                  {copy.contactSection.landlineLabel}
                </dt>
                <dd className="mt-2">
                  <a
                    href={`tel:${copy.contact.phoneLandline.replace(/\s/g, "")}`}
                    className="studio-display text-[clamp(1.75rem,3vw,2.5rem)] leading-none tracking-tight text-[#121211] transition-colors hover:text-[#EA580C]"
                  >
                    {copy.contact.phoneLandline}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
                  {copy.contactSection.mobileLabel}
                </dt>
                <dd className="mt-2">
                  <a
                    href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                    className="studio-display text-[clamp(1.75rem,3vw,2.5rem)] leading-none tracking-tight text-[#121211] transition-colors hover:text-[#EA580C]"
                  >
                    {copy.contact.phoneMobile}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
                  {copy.contactSection.emailLabel}
                </dt>
                <dd className="mt-2">
                  <a
                    href={`mailto:${copy.contact.email}`}
                    className="text-[clamp(1.35rem,2.4vw,1.85rem)] font-semibold tracking-[-0.02em] text-[#121211] transition-colors hover:text-[#EA580C]"
                  >
                    {copy.contact.email}
                  </a>
                </dd>
              </div>

              <div className="border-t border-[#DFDDD5] pt-8">
                <dt className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72]">
                  {copy.contactSection.addressLabel}
                </dt>
                <dd className="mt-3">
                  <p className="text-[16px] leading-[1.55] text-[#121211]">{address}</p>
                  <a
                    href={copy.contact.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group mt-4 inline-flex items-center gap-1.5 border-b border-[#121211]/30 pb-0.5 text-[13.5px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
                  >
                    {copy.contactSection.mapsLabel}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-12 flex flex-wrap items-center gap-3">
              <Link
                href="/start"
                className="inline-flex items-center justify-center gap-2 bg-[#EA580C] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#C2410C]"
              >
                {copy.contactSection.startCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 border border-[#D4D1C7] px-5 py-3.5 text-[14px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
              >
                <Phone className="h-4 w-4" />
                {copy.contactSection.callLabel}
              </a>
              <Link
                href="/contact"
                className="text-[13.5px] font-medium text-[#121211] underline underline-offset-4 transition-colors hover:text-[#EA580C]"
              >
                {copy.contactSection.formPageLink}
              </Link>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <div className="relative h-full min-h-[22rem] overflow-hidden sm:min-h-[28rem]">
              <iframe
                title="MEINDESK Studio map"
                src={copy.contact.mapsEmbedUrl}
                className="absolute inset-0 h-full w-full border-0 grayscale-[35%] contrast-[1.05]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#121211]/10"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
