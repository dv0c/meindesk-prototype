"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Minus, Plus } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { Reveal } from "../Reveal"

interface FaqSectionProps {
  copy: StudioCopy
  openFaq: number | null
  onToggle: (idx: number | null) => void
}

export function FaqSection({ copy, openFaq, onToggle }: FaqSectionProps) {
  return (
    <section className="py-16 sm:py-24 border-b border-[#DFDDD5]">
      <div className="studio-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <Reveal className="lg:col-span-4">
            <p className="studio-mono text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-medium">
              {copy.faqSection.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">{copy.faqSection.heading}</h2>
          </Reveal>
          <div className="lg:col-span-8 divide-y divide-[#DFDDD5] border-y border-[#DFDDD5]">
            {copy.faqSection.items.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => onToggle(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  >
                    <span className="text-[16px] font-medium tracking-tight group-hover:text-[#EA580C] transition-colors">
                      {faq.question}
                    </span>
                    <span className="shrink-0 w-7 h-7 rounded-full border border-[#D4D1C7] flex items-center justify-center group-hover:border-[#EA580C] group-hover:text-[#EA580C] transition-colors">
                      {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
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
