"use client"

import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, Minus, Plus } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
import { Reveal } from "../Reveal"

interface FaqSectionProps {
  copy: StudioCopy
  lang?: StudioLang
  openFaq: number | null
  onToggle: (idx: number | null) => void
}

export function FaqSection({ copy, lang = "el", openFaq, onToggle }: FaqSectionProps) {
  const viewAll = getStudioSeo(lang).ui.viewAll

  return (
    <section className="border-b border-[#DFDDD5] bg-[#F6F5F1] py-16 sm:py-24">
      <div className="studio-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
              {copy.faqSection.eyebrow}
            </p>
            <h2 className="mt-4 studio-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.94] tracking-[-0.02em] text-[#121211]">
              {copy.faqSection.heading}
            </h2>
            <Link
              href="/faq"
              className="mt-5 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] underline-offset-4 hover:text-[#EA580C] hover:underline"
            >
              {viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
          <div className="divide-y divide-[#DFDDD5] border-y border-[#DFDDD5] lg:col-span-8">
            {copy.faqSection.items.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => onToggle(isOpen ? null : idx)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="text-[16px] font-medium tracking-tight text-[#121211] transition-colors group-hover:text-[#EA580C]">
                      {faq.question}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#D4D1C7] text-[#121211] transition-colors group-hover:border-[#EA580C] group-hover:text-[#EA580C]">
                      {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28 }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pr-10 text-[14.5px] leading-[1.65] text-[#53514B]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
