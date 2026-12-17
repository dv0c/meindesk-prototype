"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowRight, Check } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import { getStudioSeo } from "../../data/studio-seo-pages"
import { formatStudioMoney, useStudioVat } from "../../lib/studio-vat"
import { StudioPageShell } from "../StudioPageShell"
import { WorkShot } from "../WorkShot"
import {
  LandingAudience,
  LandingCatalog,
  LandingClosingCta,
  LandingHero,
  LandingIncludes,
  LandingInvestment,
  LandingProof,
  LandingSupport,
  VatToggleButtons,
} from "./StudioLandingSections"

function useSeo(lang: StudioLang) {
  return getStudioSeo(lang)
}

export function ServicesHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.services
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/start"
              primaryLabel={hub.primaryCta}
              secondaryHref="/packages"
              secondaryLabel={hub.secondaryCta}
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <div className="divide-y divide-[#DFDDD5] border-y border-[#DFDDD5]">
                {copy.servicesSection.items.map((service) => (
                  <div
                    key={service.id}
                    className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12"
                  >
                    <div className="lg:col-span-4">
                      <span className="studio-display text-[2.5rem] leading-none text-[#EA580C]/55">
                        {service.index}
                      </span>
                      <h3 className="mt-3 text-[22px] font-semibold text-[#121211]">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#6B6860]">{service.subtitle}</p>
                    </div>
                    <p className="text-[14.5px] leading-[1.65] text-[#53514B] lg:col-span-5">
                      {seo.services[service.id]?.intro || service.description}
                    </p>
                    <div className="lg:col-span-3 lg:border-l lg:border-[#DFDDD5] lg:pl-7">
                      <div className="text-[20px] font-semibold text-[#121211]">
                        {service.startingPrice}
                      </div>
                      <Link
                        href={`/services/${service.id}`}
                        className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] hover:text-[#EA580C]"
                      >
                        {seo.ui.viewDetails}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/process"
              ctaLabel={seo.hubs.process.eyebrow}
            />
            <LandingSupport
              heading={
                lang === "el"
                  ? "Κατασκευή ιστοσελίδας ανά περιοχή"
                  : "Website development by area"
              }
              body={
                lang === "el"
                  ? "Τοπικές SEO σελίδες για Αμαλιάδα, Πύργο, Πάτρα, Αθήνα, Ιωάννινα και δεκάδες περιοχές σε όλη την Ελλάδα."
                  : "Local SEO landings for Amaliada, Pyrgos, Patra, Athens, Ioannina and dozens of areas across Greece."
              }
              ctaHref="/kataskevi-istoselidas"
              ctaLabel={lang === "el" ? "Δείτε όλες τις περιοχές" : "Browse all areas"}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/start"
              primaryLabel={seo.ui.startCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

export function ServiceFeatureView({ slug }: { slug: string }) {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const feature = seo.services[slug]
        const service = copy.servicesSection.items.find((s) => s.id === slug)
        if (!feature || !service) {
          return <p className="studio-container py-24 text-[#53514B]">Not found</p>
        }
        const includes = [...service.deliverables, ...feature.includesExtra]
        const related = copy.servicesSection.items
          .filter((s) => s.id !== slug)
          .map((s) => ({
            href: `/services/${s.id}`,
            label: s.title,
            meta: s.startingPrice,
          }))

        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={feature.eyebrow}
              heading={feature.heading}
              support={feature.heroSupport}
              primaryHref={`/start?service=${service.interestValue}`}
              primaryLabel={feature.primaryCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
              hubHref="/services"
              hubLabel={seo.hubs.services.eyebrow}
              current={service.title}
            />
            <LandingAudience
              heading={feature.audienceHeading}
              forWho={feature.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={feature.outcomes}
            />
            <LandingIncludes
              eyebrow={seo.ui.includesHeading}
              heading={feature.heading}
              items={includes}
            />
            <LandingInvestment
              ui={seo.ui}
              timeline={service.timeline}
              priceLabel={service.startingPrice}
              note={feature.investmentNote}
            />
            <LandingProof heading={feature.proofHeading} links={related} />
            <LandingClosingCta
              heading={feature.closingHeading}
              body={feature.closingBody}
              primaryHref={`/start?service=${service.interestValue}`}
              primaryLabel={feature.primaryCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

function PackagesCatalog({ lang, copy }: { lang: StudioLang; copy: StudioCopy }) {
  const seo = useSeo(lang)
  const { includeVat, setIncludeVat } = useStudioVat()
  const locale = lang === "el" ? "el" : "en"
  return (
    <>
      <div className="mb-8">
        <VatToggleButtons
          includeVat={includeVat}
          setIncludeVat={setIncludeVat}
          exLabel={copy.packagesSection.vatExLabel}
          incLabel={copy.packagesSection.vatIncLabel}
          note={includeVat ? copy.packagesSection.vatNoteInc : copy.packagesSection.vatNoteEx}
        />
      </div>
      <div className="grid grid-cols-1 gap-px overflow-hidden border border-[#DFDDD5] bg-[#DFDDD5] lg:grid-cols-3">
        {copy.packagesSection.items.map((pkg) => (
          <div key={pkg.id} className="flex flex-col bg-[#F6F5F1] p-7 sm:p-8">
            {pkg.recommended ? (
              <span className="studio-mono text-[10.5px] uppercase tracking-[0.14em] text-[#EA580C]">
                {copy.packagesSection.recommendedTag}
              </span>
            ) : null}
            <h3 className="mt-2 text-[22px] font-semibold text-[#121211]">{pkg.name}</h3>
            <p className="mt-1 text-[13px] text-[#6B6860]">{pkg.label}</p>
            <div className="mt-6 studio-display text-[3rem] leading-none text-[#121211]">
              {formatStudioMoney(pkg.amountExVat, includeVat, locale)}
            </div>
            <p className="mt-4 flex-1 text-[14px] leading-[1.6] text-[#53514B]">{pkg.description}</p>
            <Link
              href={`/packages/${pkg.id}`}
              className="mt-6 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] hover:text-[#EA580C]"
            >
              {seo.ui.viewDetails}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/start?service=${pkg.interestValue}&package=${pkg.id}`}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#121211] px-5 py-3.5 text-[13.5px] font-medium text-white hover:bg-[#EA580C]"
            >
              {copy.packagesSection.ctaLabel}
            </Link>
          </div>
        ))}
      </div>
    </>
  )
}

export function PackagesHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.packages
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/start"
              primaryLabel={hub.primaryCta}
              secondaryHref="/hosting"
              secondaryLabel={hub.secondaryCta}
              tone="dark"
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <PackagesCatalog lang={lang} copy={copy} />
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/hosting"
              ctaLabel={seo.hubs.hosting.eyebrow}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/start"
              primaryLabel={seo.ui.startCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

function PackageFeatureBody({
  slug,
  lang,
  copy,
}: {
  slug: string
  lang: StudioLang
  copy: StudioCopy
}) {
  const seo = useSeo(lang)
  const feature = seo.packages[slug]
  const pkg = copy.packagesSection.items.find((p) => p.id === slug)
  const { includeVat, setIncludeVat } = useStudioVat()
  const locale = lang === "el" ? "el" : "en"
  if (!feature || !pkg) {
    return <p className="studio-container py-24 text-[#53514B]">Not found</p>
  }
  const includes = [...pkg.features, ...feature.includesExtra]
  const related = [
    ...copy.packagesSection.items
      .filter((p) => p.id !== slug)
      .map((p) => ({ href: `/packages/${p.id}`, label: p.name, meta: p.price })),
    { href: "/hosting", label: seo.hubs.hosting.eyebrow, meta: "Hosting" },
  ]

  return (
    <>
      <LandingHero
        ui={seo.ui}
        eyebrow={feature.eyebrow}
        heading={feature.heading}
        support={feature.heroSupport}
        primaryHref={`/start?service=${pkg.interestValue}&package=${pkg.id}`}
        primaryLabel={feature.primaryCta}
        secondaryHref="/hosting"
        secondaryLabel={seo.hubs.hosting.eyebrow}
        hubHref="/packages"
        hubLabel={seo.hubs.packages.eyebrow}
        current={pkg.name}
        tone="dark"
      />
      <LandingAudience
        heading={feature.audienceHeading}
        forWho={feature.forWho}
        outcomesHeading={seo.ui.outcomesHeading}
        outcomes={feature.outcomes}
      />
      <LandingIncludes
        eyebrow={seo.ui.includesHeading}
        heading={pkg.name}
        items={includes}
      />
      <LandingInvestment
        ui={seo.ui}
        timeline={pkg.timeline}
        priceLabel={formatStudioMoney(pkg.amountExVat, includeVat, locale)}
        note={feature.investmentNote}
        vatToggle={
          <VatToggleButtons
            includeVat={includeVat}
            setIncludeVat={setIncludeVat}
            exLabel={copy.packagesSection.vatExLabel}
            incLabel={copy.packagesSection.vatIncLabel}
            note={includeVat ? copy.packagesSection.vatNoteInc : copy.packagesSection.vatNoteEx}
            light
          />
        }
      />
      <LandingProof heading={feature.proofHeading} links={related} />
      <LandingClosingCta
        heading={feature.closingHeading}
        body={feature.closingBody}
        primaryHref={`/start?service=${pkg.interestValue}&package=${pkg.id}`}
        primaryLabel={feature.primaryCta}
        secondaryHref="/contact"
        secondaryLabel={seo.ui.contactCta}
      />
    </>
  )
}

export function PackageFeatureView({ slug }: { slug: string }) {
  return (
    <StudioPageShell>
      {({ lang, copy }) => <PackageFeatureBody slug={slug} lang={lang} copy={copy} />}
    </StudioPageShell>
  )
}

export function ProcessHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.process
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/start"
              primaryLabel={hub.primaryCta}
              secondaryHref="/contact"
              secondaryLabel={hub.secondaryCta}
              tone="dark"
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <ol className="divide-y divide-[#DFDDD5] border-y border-[#DFDDD5]">
                {copy.processSection.steps.map((step) => (
                  <li key={step.number} className="grid grid-cols-1 gap-4 py-10 lg:grid-cols-12">
                    <div className="lg:col-span-2">
                      <span className="studio-display text-[2.75rem] leading-none text-[#EA580C]">
                        {step.number}
                      </span>
                    </div>
                    <div className="lg:col-span-4">
                      <h3 className="text-[20px] font-semibold text-[#121211]">{step.phase}</h3>
                      <p className="mt-1 studio-mono text-[12px] text-[#7D7A72]">{step.duration}</p>
                    </div>
                    <div className="lg:col-span-6">
                      <p className="text-[15px] leading-[1.65] text-[#53514B]">{step.description}</p>
                      <p className="mt-3 studio-mono text-[12px] text-[#7D7A72]">
                        {copy.processSection.artifactLabel}: {step.artifact}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/packages"
              ctaLabel={seo.hubs.packages.eyebrow}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/start"
              primaryLabel={seo.ui.startCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

export function WorkHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.work
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/start"
              primaryLabel={hub.primaryCta}
              secondaryHref="/demos"
              secondaryLabel={hub.secondaryCta}
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <div className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2">
                {copy.workSection.items.map((item, i) => (
                  <article key={item.id} className="group flex flex-col">
                    <div className="mb-4 flex items-baseline justify-between gap-4">
                      <span className="studio-mono text-[12px] tabular-nums text-[#EA580C]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
                        {item.sector}
                      </span>
                    </div>
                    <Link href={`/work/${item.id}`} className="block" aria-label={item.name}>
                      <WorkShot
                        src={item.image}
                        alt={item.name}
                        heightClassName="h-[14rem] sm:h-[18rem]"
                      />
                    </Link>
                    <h3 className="mt-5 text-[1.35rem] font-semibold tracking-[-0.02em] text-[#121211] transition-colors group-hover:text-[#53514B]">
                      <Link href={`/work/${item.id}`}>{item.name}</Link>
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.65] text-[#53514B]">
                      {item.summary}
                    </p>
                    <Link
                      href={`/work/${item.id}`}
                      className="mt-5 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] hover:text-[#EA580C]"
                    >
                      {seo.ui.viewDetails}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </article>
                ))}
              </div>
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/services"
              ctaLabel={seo.hubs.services.eyebrow}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/start"
              primaryLabel={seo.ui.startCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

export function WorkFeatureView({ slug }: { slug: string }) {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const feature = seo.work[slug]
        const item = copy.workSection.items.find((w) => w.id === slug)
        if (!feature || !item) {
          return <p className="studio-container py-24 text-[#53514B]">Not found</p>
        }
        const includes = [
          ...item.deliverable.split("·").map((s) => s.trim()),
          ...feature.includesExtra,
        ]
        const related = copy.workSection.items
          .filter((w) => w.id !== slug)
          .map((w) => ({ href: `/work/${w.id}`, label: w.name, meta: w.sector }))

        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={feature.eyebrow}
              heading={feature.heading}
              support={feature.heroSupport}
              primaryHref="/start"
              primaryLabel={feature.primaryCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
              hubHref="/work"
              hubLabel={seo.hubs.work.eyebrow}
              current={item.name}
              media={{ src: item.imageFull || item.image, alt: item.name }}
            />
            <LandingAudience
              heading={feature.audienceHeading}
              forWho={feature.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={feature.outcomes}
            />
            <LandingIncludes
              eyebrow={seo.ui.includesHeading}
              heading={item.name}
              items={includes}
            />
            <LandingInvestment
              ui={seo.ui}
              priceLabel={item.sector}
              note={feature.investmentNote}
            />
            <LandingProof heading={feature.proofHeading} links={related} />
            <LandingClosingCta
              heading={feature.closingHeading}
              body={feature.closingBody}
              primaryHref="/start"
              primaryLabel={feature.primaryCta}
              secondaryHref={item.url}
              secondaryLabel={seo.ui.visitLive}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

function DemosCatalog({ lang, copy }: { lang: StudioLang; copy: StudioCopy }) {
  const seo = useSeo(lang)
  const [filter, setFilter] = useState("all")
  const items =
    filter === "all"
      ? copy.demosSection.items
      : copy.demosSection.items.filter((d) => d.category === filter)

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2">
        {copy.demosSection.filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`cursor-pointer border px-3 py-1.5 studio-mono text-[11px] uppercase tracking-[0.12em] ${
              filter === f.id
                ? "border-[#121211] bg-[#121211] text-white"
                : "border-[#DFDDD5] text-[#6B6860] hover:border-[#121211]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((demo) => (
          <article key={demo.id} className="flex flex-col">
            <div className="relative aspect-[16/10] overflow-hidden border border-[#DFDDD5] bg-[#EAE8E1]">
              <Image
                src={demo.image}
                alt={demo.title}
                fill
                className="object-cover object-top"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <p className="mt-3 studio-mono text-[11px] text-[#7D7A72]">{demo.categoryLabel}</p>
            <h3 className="mt-1 text-[18px] font-semibold text-[#121211]">{demo.title}</h3>
            <p className="mt-2 text-[13.5px] leading-[1.55] text-[#53514B]">{demo.tagline}</p>
            <Link
              href={`/demos/${demo.slug}`}
              className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#121211] hover:text-[#EA580C]"
            >
              {seo.ui.viewDetails}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </>
  )
}

export function DemosHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.demos
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/start?service=demo"
              primaryLabel={hub.primaryCta}
              secondaryHref="/services"
              secondaryLabel={hub.secondaryCta}
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <DemosCatalog lang={lang} copy={copy} />
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/packages"
              ctaLabel={seo.hubs.packages.eyebrow}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/start?service=demo"
              primaryLabel={seo.ui.startCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

export function DemoFeatureView({ slug }: { slug: string }) {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const feature = seo.demos[slug]
        const demo = copy.demosSection.items.find((d) => d.slug === slug || d.id === slug)
        if (!feature || !demo) {
          return <p className="studio-container py-24 text-[#53514B]">Not found</p>
        }
        const related = copy.demosSection.items
          .filter((d) => d.slug !== slug)
          .slice(0, 5)
          .map((d) => ({
            href: `/demos/${d.slug}`,
            label: d.title,
            meta: d.categoryLabel,
          }))

        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={feature.eyebrow}
              heading={feature.heading}
              support={feature.heroSupport}
              primaryHref={`/start?demo=${demo.slug}&service=demo`}
              primaryLabel={feature.primaryCta}
              secondaryHref={demo.url}
              secondaryLabel={seo.ui.openDemo}
              hubHref="/demos"
              hubLabel={seo.hubs.demos.eyebrow}
              current={demo.title}
              media={{ src: demo.imageFull || demo.image, alt: demo.title }}
            />
            <LandingAudience
              heading={feature.audienceHeading}
              forWho={feature.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={feature.outcomes}
            />
            <LandingIncludes
              eyebrow={seo.ui.includesHeading}
              heading={demo.title}
              items={feature.includesExtra}
            />
            <LandingInvestment
              ui={seo.ui}
              priceLabel={demo.categoryLabel}
              note={feature.investmentNote}
            />
            <LandingProof heading={feature.proofHeading} links={related} />
            <LandingClosingCta
              heading={feature.closingHeading}
              body={feature.closingBody}
              primaryHref={`/start?demo=${demo.slug}&service=demo`}
              primaryLabel={feature.primaryCta}
              secondaryHref="/contact"
              secondaryLabel={seo.ui.contactCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

function FaqCatalog({ copy }: { copy: StudioCopy }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-[#DFDDD5] border-y border-[#DFDDD5]">
      {copy.faqSection.items.map((faq, idx) => {
        const isOpen = open === idx
        return (
          <div key={faq.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : idx)}
              className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left"
            >
              <span className="text-[16px] font-medium text-[#121211]">{faq.question}</span>
              <span className="studio-mono text-[12px] text-[#7D7A72]">{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen ? (
              <p className="pb-6 pr-8 text-[14.5px] leading-[1.65] text-[#53514B]">{faq.answer}</p>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export function FaqHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.faq
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/contact"
              primaryLabel={hub.primaryCta}
              secondaryHref="/packages"
              secondaryLabel={hub.secondaryCta}
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <FaqCatalog copy={copy} />
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/packages"
              ctaLabel={seo.hubs.packages.eyebrow}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/contact"
              primaryLabel={seo.ui.contactCta}
              secondaryHref="/start"
              secondaryLabel={seo.ui.startCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}

function HostingCatalog({ lang, copy }: { lang: StudioLang; copy: StudioCopy }) {
  const { includeVat, setIncludeVat } = useStudioVat()
  const locale = lang === "el" ? "el" : "en"
  return (
    <>
      <div className="mb-8">
        <VatToggleButtons
          includeVat={includeVat}
          setIncludeVat={setIncludeVat}
          exLabel={copy.packagesSection.vatExLabel}
          incLabel={copy.packagesSection.vatIncLabel}
          note={includeVat ? copy.packagesSection.vatNoteInc : copy.packagesSection.vatNoteEx}
        />
      </div>
      <div className="grid grid-cols-1 gap-px overflow-hidden border border-[#DFDDD5] bg-[#DFDDD5] md:grid-cols-2">
        {copy.hostingSection.options.map((opt) => (
          <div key={opt.id} className="bg-[#F6F5F1] p-7 sm:p-8">
            <h3 className="text-[22px] font-semibold text-[#121211]">{opt.title}</h3>
            <div className="mt-5 studio-display text-[2.75rem] leading-none text-[#121211]">
              {formatStudioMoney(opt.amountExVat, includeVat, locale)}
            </div>
            <p className="mt-2 studio-mono text-[11.5px] text-[#7D7A72]">{opt.billingNote}</p>
            <ul className="mt-6 space-y-2.5">
              {opt.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[13.5px] text-[#121211]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}

export function HostingHubView() {
  return (
    <StudioPageShell>
      {({ lang, copy }) => {
        const seo = useSeo(lang)
        const hub = seo.hubs.hosting
        return (
          <>
            <LandingHero
              ui={seo.ui}
              eyebrow={hub.eyebrow}
              heading={hub.heading}
              support={hub.heroSupport}
              primaryHref="/contact"
              primaryLabel={hub.primaryCta}
              secondaryHref="/packages"
              secondaryLabel={hub.secondaryCta}
            />
            <LandingAudience
              heading={hub.audienceHeading}
              forWho={hub.forWho}
              outcomesHeading={seo.ui.outcomesHeading}
              outcomes={hub.outcomes}
            />
            <LandingCatalog heading={hub.catalogHeading}>
              <HostingCatalog lang={lang} copy={copy} />
            </LandingCatalog>
            <LandingSupport
              heading={hub.supportHeading}
              body={hub.supportBody}
              ctaHref="/packages"
              ctaLabel={seo.hubs.packages.eyebrow}
            />
            <LandingClosingCta
              heading={hub.closingHeading}
              body={hub.closingBody}
              primaryHref="/contact"
              primaryLabel={hub.primaryCta}
              secondaryHref="/start"
              secondaryLabel={seo.ui.startCta}
            />
          </>
        )
      }}
    </StudioPageShell>
  )
}
