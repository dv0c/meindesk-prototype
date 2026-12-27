"use client"

import { useEffect, useState } from "react"
import {
  STUDIO_CONTENT,
  type StudioLang,
  type DemoCategory,
} from "../data/studio-content"
import { StudioIntro } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { PrototypeSection } from "./sections/PrototypeSection"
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
import { BlogSection } from "./sections/BlogSection"
import { LocationsSection } from "./sections/LocationsSection"
import { ContactSection } from "./sections/ContactSection"
import { StudioFooter } from "./sections/StudioFooter"
import { StudioCookieBanner } from "./StudioCookieBanner"
import type { StudioArticleListItem } from "../lib/studio-articles-shared"

export function StudioHome({
  latestArticles = [],
}: {
  latestArticles?: StudioArticleListItem[]
}) {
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
          <HeroSection copy={copy} lang={lang} articles={latestArticles} />
          <div data-home-rest>
            <ServicesMarqueeSection copy={copy} />
            <ServicesSection copy={copy} lang={lang} />
            <DemosSection
              copy={copy}
              lang={lang}
              demoFilter={demoFilter}
              onFilterChange={setDemoFilter}
            />
            <WorkSection copy={copy} lang={lang} />
            <TestimonialsSection copy={copy} />
            <ProcessSection copy={copy} lang={lang} />
            <PackagesSection copy={copy} lang={lang} />
            <PrototypeSection lang={lang} />
            <BlogSection lang={lang} articles={latestArticles} />
            <LocationsSection lang={lang} />
            <FaqSection copy={copy} lang={lang} openFaq={openFaq} onToggle={setOpenFaq} />
            <ContactSection copy={copy} />
            <ClientsSection copy={copy} />
          </div>
        </main>

        <StudioFooter copy={copy} lang={lang} variant="flux" />
        <StudioCookieBanner copy={copy} />
      </div>
    </StudioIntro>
  )
}
