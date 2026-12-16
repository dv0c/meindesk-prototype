"use client"

import { useEffect, useState } from "react"
import {
  STUDIO_CONTENT,
  type StudioLang,
  type DemoCategory,
} from "../data/studio-content"
import { StudioIntro } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { HeroSection } from "./sections/HeroSection"
import { ClientsSection } from "./sections/ClientsSection"
import { ServicesMarqueeSection } from "./sections/ServicesMarqueeSection"
import { ServicesSection } from "./sections/ServicesSection"
import { DemosSection } from "./sections/DemosSection"
import { WorkSection } from "./sections/WorkSection"
import { TestimonialsSection } from "./sections/TestimonialsSection"
import { ProcessSection } from "./sections/ProcessSection"
import { PackagesSection } from "./sections/PackagesSection"
import { FaqSection } from "./sections/FaqSection"
import { ContactSection } from "./sections/ContactSection"
import { StudioFooter } from "./sections/StudioFooter"

export function StudioHome() {
  const [lang, setLang] = useState<StudioLang>("el")
  const [demoFilter, setDemoFilter] = useState<DemoCategory>("all")
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const copy = STUDIO_CONTENT[lang]

  useEffect(() => {
    document.documentElement.lang = lang === "el" ? "el" : "en"
  }, [lang])

  return (
    <StudioIntro>
      <div id="top" className="min-h-screen flex flex-col">
        <StudioSiteHeader copy={copy} lang={lang} onLangChange={setLang} />

        <main className="flex-1">
          <HeroSection copy={copy} lang={lang} />
          <div data-home-rest>
            <ClientsSection copy={copy} />
            <ServicesMarqueeSection copy={copy} />
            <ServicesSection copy={copy} />
            <DemosSection
              copy={copy}
              demoFilter={demoFilter}
              onFilterChange={setDemoFilter}
            />
            <WorkSection copy={copy} />
            <TestimonialsSection copy={copy} />
            <ProcessSection copy={copy} />
            <PackagesSection copy={copy} />
            <FaqSection copy={copy} openFaq={openFaq} onToggle={setOpenFaq} />
            <ContactSection copy={copy} />
          </div>
        </main>

        <StudioFooter copy={copy} />
      </div>
    </StudioIntro>
  )
}
