"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"

interface ClientsSectionProps {
  copy: StudioCopy
}

export function ClientsSection({ copy }: ClientsSectionProps) {
  return (
    <section className="py-12 sm:py-16 border-b border-[#DFDDD5] bg-[#EEECE4]/55">
      <div className="studio-container">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
            <div>
              <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
                {copy.clientsSection.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#121211]">
                {copy.clientsSection.heading}
              </h2>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {copy.workSection.items.map((client, i) => (
            <Reveal key={client.id} delay={0.05 * i}>
              <ClientCard client={client} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function ClientCard({
  client,
}: {
  client: StudioCopy["workSection"]["items"][number]
}) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <a
      href={client.url}
      target="_blank"
      rel="noreferrer"
      className="group flex items-center gap-3 rounded-[10px] border border-[#DFDDD5] bg-white px-4 py-4 transition-colors hover:border-[#EA580C]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#ECEAE3] bg-[#F6F5F1] text-[12px] font-semibold text-[#53514B]">
        {client.favicon && !imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={client.favicon}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7"
            onError={() => setImgFailed(true)}
          />
        ) : (
          client.initials
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13.5px] font-semibold text-[#121211]">{client.name}</div>
        <div className="truncate text-[11.5px] studio-mono text-[#7D7A72]">{client.domain}</div>
      </div>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#C6C3B8] opacity-0 transition-all group-hover:opacity-100 group-hover:text-[#EA580C]" />
    </a>
  )
}
