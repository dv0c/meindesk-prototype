"use client"

import { useState } from "react"
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import Link from "next/link"
import { Reveal } from "../Reveal"

export function ContactSection({ copy }: { copy: StudioCopy }) {
  const [copied, setCopied] = useState<string | null>(null)

  const copyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      window.setTimeout(() => setCopied(null), 1600)
    } catch {
      /* ignore */
    }
  }

  const tiles = [
    {
      key: "landline",
      icon: Phone,
      label: copy.contactSection.landlineLabel,
      value: copy.contact.phoneLandline,
      href: `tel:${copy.contact.phoneLandline.replace(/\s/g, "")}`,
      copyValue: copy.contact.phoneLandline.replace(/\s/g, ""),
    },
    {
      key: "mobile",
      icon: Phone,
      label: copy.contactSection.mobileLabel,
      value: copy.contact.phoneMobile,
      href: `tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`,
      copyValue: copy.contact.phoneMobile.replace(/\s/g, ""),
    },
    {
      key: "email",
      icon: Mail,
      label: copy.contactSection.emailLabel,
      value: copy.contact.email,
      href: `mailto:${copy.contact.email}`,
      copyValue: copy.contact.email,
    },
    {
      key: "address",
      icon: MapPin,
      label: copy.contactSection.addressLabel,
      value: `${copy.contact.addressLine}, ${copy.contact.city} ${copy.contact.postalCode}`,
      href: copy.contact.mapsUrl,
      copyValue: null as string | null,
    },
  ]

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#EEECE4]/55">
      <div className="studio-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <Reveal className="lg:col-span-5">
            <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
              {copy.contactSection.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
              {copy.contactSection.heading}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#53514B]">{copy.contactSection.intro}</p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tiles.map((tile) => {
                const Icon = tile.icon
                return (
                  <div
                    key={tile.key}
                    className="group rounded-[12px] border border-[#DFDDD5] bg-white p-4 transition-colors hover:border-[#EA580C]/60"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF1E8] text-[#EA580C]">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10.5px] studio-mono uppercase tracking-[0.12em] text-[#7D7A72]">
                          {tile.label}
                        </div>
                        <a
                          href={tile.href}
                          target={tile.key === "address" ? "_blank" : undefined}
                          rel={tile.key === "address" ? "noreferrer" : undefined}
                          className="mt-1 block text-[14px] font-medium text-[#121211] hover:text-[#EA580C] break-words"
                        >
                          {tile.value}
                        </a>
                        {tile.copyValue ? (
                          <button
                            type="button"
                            onClick={() => copyText(tile.copyValue!, tile.key)}
                            className="mt-2 inline-flex items-center gap-1 text-[11.5px] studio-mono text-[#7D7A72] hover:text-[#EA580C] cursor-pointer"
                          >
                            {copied === tile.key ? (
                              <>
                                <Check className="w-3 h-3" />
                                {copy.contactSection.copiedLabel}
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                {copy.contactSection.copyLabel}
                              </>
                            )}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-[#6B6860]">
              <span>
                <span className="studio-mono uppercase tracking-[0.1em] text-[#9A968C] mr-2">
                  {copy.contactSection.hoursLabel}
                </span>
                {copy.contact.workingHours}
              </span>
              <span>{copy.contact.responseTime}</span>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <div className="relative overflow-hidden rounded-[14px] border border-[#DFDDD5] bg-white">
              <iframe
                title="MEINDESK Studio map"
                src={copy.contact.mapsEmbedUrl}
                className="h-[320px] sm:h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={copy.contact.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-[6px] border border-[#DFDDD5] bg-white px-3 py-2 text-[12.5px] font-medium hover:border-[#EA580C] hover:text-[#EA580C]"
              >
                {copy.contactSection.mapsLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.05}>
          <div className="mt-10 rounded-[12px] bg-[#121211] text-[#F6F5F1] px-7 py-10 sm:px-12 sm:py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div>
              <h3 className="text-[2rem] sm:text-[2.6rem] font-semibold tracking-[-0.03em]">
                {copy.contactSection.ctaBandTitle}
              </h3>
              <p className="mt-2 text-[14.5px] text-[#A8A59C] max-w-xl">
                {copy.contact.responseTime} · {copy.contact.workingHours}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/start"
                className="inline-flex min-w-[170px] items-center justify-center gap-2 rounded-[6px] bg-[#EA580C] hover:bg-[#C2410C] text-white px-6 py-3.5 text-[14px] font-medium transition-colors"
              >
                {copy.contactSection.startCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-[6px] border border-[#3A3935] bg-transparent hover:border-[#EA580C] hover:text-[#EA580C] px-5 py-3.5 text-[14px] font-medium transition-colors"
              >
                <Phone className="w-4 h-4" />
                {copy.contactSection.callLabel}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
