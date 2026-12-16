"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Marquee } from "../Marquee"
import { Reveal } from "../Reveal"

interface ClientsSectionProps {
  copy: StudioCopy
}

type Client = StudioCopy["workSection"]["items"][number]

export function ClientsSection({ copy }: ClientsSectionProps) {
  const clients = copy.workSection.items

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0c0b0a] text-[#F6F5F1]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(234,88,12,0.14),transparent_42%),radial-gradient(ellipse_at_80%_100%,rgba(246,245,241,0.06),transparent_45%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />

      <div className="relative studio-container pt-16 pb-10 sm:pt-24 sm:pb-14">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="studio-mono text-[11px] uppercase tracking-[0.22em] text-[#EA580C]">
                {copy.clientsSection.eyebrow}
              </p>
              <h2 className="mt-4 studio-display text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.92] tracking-[-0.02em] text-[#F6F5F1]">
                {copy.clientsSection.heading}
              </h2>
            </div>
            <p className="studio-mono text-[12px] text-[#A3A097] lg:pb-2">
              <span className="text-[#F6F5F1]">{String(clients.length).padStart(2, "0")}</span>
              <span className="mx-2 text-[#EA580C]">/</span>
              live partners
            </p>
          </div>
        </Reveal>
      </div>

      <div className="relative py-8 sm:py-10">
        <Marquee duration={56} pauseOnHover>
          {clients.map((client) => (
            <ClientMark key={`mark-${client.id}`} client={client} />
          ))}
        </Marquee>
      </div>

      <div className="relative border-t border-white/8 py-5 sm:py-7">
        <Marquee duration={48} reverse pauseOnHover>
          {clients.map((client) => (
            <a
              key={`name-${client.id}`}
              href={client.url}
              target="_blank"
              rel="noreferrer"
              className="group mx-4 sm:mx-7 inline-flex items-baseline gap-3 whitespace-nowrap opacity-80 transition-opacity hover:opacity-100"
            >
              <span className="studio-display text-[2.4rem] leading-none tracking-tight text-[#F6F5F1]/88 transition-colors group-hover:text-[#EA580C] sm:text-[3.6rem] md:text-[4.25rem]">
                {client.name}
              </span>
              <span className="studio-mono text-[11px] text-[#7D7A72] transition-colors group-hover:text-[#EA580C]">
                ↗
              </span>
            </a>
          ))}
        </Marquee>
      </div>
    </section>
  )
}

function ClientMark({ client }: { client: Client }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <a
      href={client.url}
      target="_blank"
      rel="noreferrer"
      className="group mx-5 sm:mx-8 inline-flex items-center gap-4 whitespace-nowrap transition-opacity"
    >
      <span className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center overflow-hidden rounded-full border border-white/12 bg-[#161614] text-[13px] font-semibold text-[#D8D5CC] transition-colors group-hover:border-[#EA580C]/70">
        {client.favicon && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={client.favicon}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8"
            onError={() => setImgFailed(true)}
          />
        ) : (
          client.initials
        )}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.015em] text-[#F6F5F1]/88 transition-colors group-hover:text-[#EA580C]">
          {client.name}
          <ArrowUpRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
        </span>
        <span className="mt-0.5 block studio-mono text-[11px] text-[#6B6860] transition-colors group-hover:text-[#A3A097]">
          {client.domain}
        </span>
      </span>
    </a>
  )
}
