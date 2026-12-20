"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioLang } from "../../data/studio-content"
import {
  getFeaturedLocations,
  locationPath,
  STUDIO_LOCATIONS,
} from "../../data/studio-locations"
import { Reveal } from "../Reveal"

export function LocationsSection({ lang }: { lang: StudioLang }) {
  const isEl = lang === "el"
  const featured = getFeaturedLocations()

  return (
    <section className="border-b border-[#DFDDD5] bg-white" id="locations">
      <div className="studio-container py-16 sm:py-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {isEl ? "Περιοχές" : "Areas"}
              </p>
              <h2 className="mt-3 studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
                {isEl
                  ? "Κατασκευή ιστοσελίδας σε όλη την Ελλάδα"
                  : "Website development across Greece"}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-[#6B6860]">
                {isEl
                  ? `Τοπικές σελίδες για ${STUDIO_LOCATIONS.length} πόλεις και περιοχές — από την Ηλεία μέχρι Αθήνα, Θεσσαλονίκη, Κρήτη και νησιά.`
                  : `Local pages for ${STUDIO_LOCATIONS.length} cities and areas — from Elis to Athens, Thessaloniki, Crete and the islands.`}
              </p>
            </div>
            <Link
              href="/kataskevi-istoselidas"
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
            >
              {isEl ? "Όλες οι περιοχές" : "All areas"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((loc) => (
            <li key={loc.slug}>
              <Link
                href={locationPath(loc.slug)}
                title={
                  isEl
                    ? `Κατασκευή ιστοσελίδας ${loc.locative}`
                    : `Website development in ${loc.nameEn}`
                }
                className="group flex items-center justify-between gap-3 border border-[#DFDDD5] bg-[#F6F5F1] px-4 py-3.5 transition-colors hover:border-[#EA580C]"
              >
                <span>
                  <span className="block text-[14px] font-semibold text-[#121211] group-hover:text-[#EA580C]">
                    {isEl
                      ? `Κατασκευή ιστοσελίδας ${loc.locative}`
                      : `Websites in ${loc.nameEn}`}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-[#7D7A72]">
                    {isEl ? loc.prefecture : loc.prefectureEn}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#C6C3B8] group-hover:text-[#EA580C]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
