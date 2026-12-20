"use client"

import Link from "next/link"
import { ArrowRight, Check, MapPin, Phone } from "lucide-react"
import { STUDIO_CONTENT } from "../../data/studio-content"
import {
  buildLocationHubCopy,
  buildLocationPageCopy,
} from "../../data/studio-location-content"
import {
  getLocationsByGroup,
  getNearbyLocations,
  getStudioLocation,
  locationPath,
  type StudioLocation,
} from "../../data/studio-locations"
import { STUDIO_SEO } from "../../data/studio-seo-pages"
import { StudioPageShell } from "../StudioPageShell"
import { LandingBand, LandingHero } from "./StudioLandingSections"

function LocationShell({ children }: { children: React.ReactNode }) {
  return <StudioPageShell>{() => children}</StudioPageShell>
}

export function LocationHubView() {
  const hub = buildLocationHubCopy()
  const groups = getLocationsByGroup()
  const ui = STUDIO_SEO.el.ui

  return (
    <LocationShell>
      <LandingHero
        ui={ui}
        eyebrow={hub.eyebrow}
        heading={hub.heading}
        support={hub.support}
        primaryHref="/start"
        primaryLabel="Ξεκινήστε brief"
        secondaryHref="/services"
        secondaryLabel="Υπηρεσίες"
        current="Κατασκευή ιστοσελίδας"
      />

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <div className="max-w-3xl space-y-4">
          {hub.introParagraphs.map((p) => (
            <p key={p.slice(0, 48)} className="text-[15px] leading-[1.75] text-[#53514B]">
              {p}
            </p>
          ))}
        </div>
      </LandingBand>

      {groups.map(({ group, label, locations }) => (
        <LandingBand key={group} id={group}>
          <div className="max-w-3xl">
            <h2 className="studio-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[1] tracking-[-0.02em] text-[#121211]">
              Κατασκευή ιστοσελίδας — {label.el}
            </h2>
            <p className="mt-3 text-[15px] text-[#6B6860]">
              {locations.length} περιοχές με σελίδες κατασκευής ιστοσελίδας.
            </p>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {locations.map((loc) => (
              <li key={loc.slug}>
                <Link
                  href={locationPath(loc.slug)}
                  title={`Κατασκευή ιστοσελίδας ${loc.locative}`}
                  className="group flex items-center justify-between gap-3 border border-[#DFDDD5] bg-white px-4 py-3.5 transition-colors hover:border-[#EA580C]"
                >
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold text-[#121211] group-hover:text-[#EA580C]">
                      Κατασκευή ιστοσελίδας {loc.locative}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-[#7D7A72]">
                      {loc.prefecture} · Web design {loc.nameEn}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C6C3B8] transition-colors group-hover:text-[#EA580C]" />
                </Link>
              </li>
            ))}
          </ul>
        </LandingBand>
      ))}

      <LandingBand className="border-b border-[#DFDDD5] bg-[#0c0b0a] text-[#F6F5F1]">
        <div className="max-w-2xl">
          <h2 className="studio-display text-[clamp(2rem,5vw,3rem)] leading-[0.95] tracking-[-0.02em]">
            Δεν βλέπετε την περιοχή σας;
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#C6C3B8]">
            Εξυπηρετούμε όλη την Ελλάδα με κατασκευή ιστοσελίδας, e-shop και SEO.
            Ξεκινήστε brief και σημειώστε πόλη ή περιοχή — απαντάμε εντός μίας εργάσιμης.
          </p>
          <Link
            href="/start"
            className="mt-8 inline-flex items-center gap-2 bg-[#EA580C] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#C2410C]"
          >
            Ξεκινήστε brief
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </LandingBand>
    </LocationShell>
  )
}

export function LocationLandingView({ slug }: { slug: string }) {
  const location = getStudioLocation(slug)
  if (!location) return null

  const copy = buildLocationPageCopy(location)
  const canonicalSlug = location.slug
  const nearby = getNearbyLocations(slug, 12)
  const ui = STUDIO_SEO.el.ui
  const contact = STUDIO_CONTENT.el.contact

  return (
    <LocationShell>
      <LandingHero
        ui={ui}
        eyebrow={copy.eyebrow}
        heading={copy.heading}
        support={copy.support}
        primaryHref={`/start?location=${canonicalSlug}`}
        primaryLabel={copy.primaryCta}
        secondaryHref="/packages"
        secondaryLabel={copy.secondaryCta}
        hubHref="/kataskevi-istoselidas"
        hubLabel="Περιοχές"
        current={location.name}
        tone="dark"
      />

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <article className="max-w-3xl space-y-4">
          {copy.introParagraphs.map((p) => (
            <p key={p.slice(0, 56)} className="text-[15px] leading-[1.75] text-[#53514B]">
              {p}
            </p>
          ))}
        </article>
      </LandingBand>

      <LandingBand>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {copy.stats.map((stat) => (
            <div
              key={stat.label}
              className="border border-[#DFDDD5] bg-white px-5 py-6"
            >
              <div className="studio-display text-[2.5rem] leading-none tracking-[-0.03em] text-[#EA580C]">
                {stat.value}
              </div>
              <div className="mt-2 text-[13px] text-[#6B6860]">{stat.label}</div>
            </div>
          ))}
        </div>
      </LandingBand>

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
              {copy.whyTitle}
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#53514B]">{copy.whyBody}</p>
          </div>
          <ul className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {copy.whyPoints.map((point) => (
              <li key={point.title} className="border border-[#ECEAE3] bg-[#F6F5F1] p-5">
                <h3 className="text-[15px] font-semibold text-[#121211]">{point.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#6B6860]">{point.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </LandingBand>

      <LandingBand>
        <div className="max-w-3xl">
          <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
            {copy.audiencesTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#53514B]">{copy.audiencesIntro}</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {copy.audiences.map((item) => (
            <li key={item.title} className="border border-[#DFDDD5] bg-white p-5">
              <h3 className="text-[15px] font-semibold text-[#121211]">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-[#6B6860]">{item.body}</p>
            </li>
          ))}
        </ul>
      </LandingBand>

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <div className="max-w-3xl">
          <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
            {copy.servicesTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#53514B]">{copy.servicesIntro}</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {copy.services.map((service) => (
            <li key={service.title}>
              <Link
                href={service.href}
                className="group flex h-full flex-col border border-[#DFDDD5] bg-[#F6F5F1] p-6 transition-colors hover:border-[#EA580C]"
              >
                <h3 className="text-[16px] font-semibold text-[#121211] group-hover:text-[#EA580C]">
                  {service.title}
                </h3>
                <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#6B6860]">
                  {service.body}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EA580C]">
                  Μάθετε περισσότερα
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </LandingBand>

      <LandingBand className="border-b border-[#DFDDD5] bg-[#0c0b0a] text-[#F6F5F1]">
        <div className="max-w-3xl">
          <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em]">
            {copy.processTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#C6C3B8]">{copy.processIntro}</p>
        </div>
        <ol className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.process.map((step) => (
            <li key={step.title} className="border border-white/10 bg-white/5 p-5">
              <h3 className="text-[14px] font-semibold text-[#F6F5F1]">{step.title}</h3>
              <p className="mt-2 text-[13px] leading-[1.6] text-[#A3A097]">{step.body}</p>
            </li>
          ))}
        </ol>
      </LandingBand>

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
              {copy.localTitle}
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#53514B]">{copy.localBody}</p>
          </div>
          <ul className="lg:col-span-7 space-y-3">
            {copy.localPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 border-b border-[#ECEAE3] pb-3 text-[14px] text-[#121211]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </LandingBand>

      <LandingBand>
        <div className="max-w-3xl">
          <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
            {copy.intentsTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#53514B]">{copy.intentsIntro}</p>
        </div>
        <ul className="mt-8 flex flex-wrap gap-2">
          {copy.intents.map((intent) => (
            <li
              key={intent}
              className="border border-[#DFDDD5] bg-white px-3 py-1.5 text-[12.5px] text-[#53514B]"
            >
              {intent}
            </li>
          ))}
        </ul>
      </LandingBand>

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <div className="max-w-3xl">
          <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
            {copy.packagesTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#53514B]">{copy.packagesIntro}</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {copy.packages.map((pkg) => (
            <li
              key={pkg.title}
              className="flex flex-col border border-[#DFDDD5] bg-[#F6F5F1] p-6"
            >
              <h3 className="text-[16px] font-semibold text-[#121211]">{pkg.title}</h3>
              <div className="mt-2 studio-mono text-[13px] text-[#EA580C]">{pkg.price}</div>
              <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#6B6860]">
                {pkg.body}
              </p>
              <Link
                href={pkg.href}
                className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#121211] hover:text-[#EA580C]"
              >
                Λεπτομέρειες
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </LandingBand>

      <LandingBand>
        <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
          {copy.faqTitle}
        </h2>
        <ul className="mt-10 divide-y divide-[#ECEAE3] border-y border-[#ECEAE3]">
          {copy.faqs.map((faq) => (
            <li key={faq.q} className="py-6">
              <h3 className="text-[15px] font-semibold text-[#121211]">{faq.q}</h3>
              <p className="mt-2 max-w-3xl text-[14px] leading-[1.7] text-[#6B6860]">{faq.a}</p>
            </li>
          ))}
        </ul>
      </LandingBand>

      <LandingBand className="border-b border-[#DFDDD5] bg-white">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="studio-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
              {copy.nearbyTitle}
            </h2>
            <p className="mt-2 text-[14px] text-[#6B6860]">
              Σχετικές σελίδες κατασκευής ιστοσελίδας κοντά σε {location.name}.
            </p>
          </div>
          <Link
            href="/kataskevi-istoselidas"
            className="text-[13px] font-medium text-[#EA580C] hover:underline"
          >
            Όλες οι περιοχές
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {nearby.map((loc) => (
            <NearbyCard key={loc.slug} location={loc} />
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#6B6860]">
          <Link href="/services" className="hover:text-[#EA580C]">
            Υπηρεσίες
          </Link>
          <Link href="/packages" className="hover:text-[#EA580C]">
            Πακέτα
          </Link>
          <Link href="/process" className="hover:text-[#EA580C]">
            Διαδικασία
          </Link>
          <Link href="/work" className="hover:text-[#EA580C]">
            Έργα
          </Link>
          <Link href="/faq" className="hover:text-[#EA580C]">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-[#EA580C]">
            Επικοινωνία
          </Link>
          <Link href="/hosting" className="hover:text-[#EA580C]">
            Hosting
          </Link>
        </div>
      </LandingBand>

      <LandingBand className="border-b-0 bg-[#0c0b0a] text-[#F6F5F1]">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="studio-display text-[clamp(2rem,5vw,3.25rem)] leading-[0.95] tracking-[-0.02em]">
              {copy.closingTitle}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[#C6C3B8]">
              {copy.closingBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/start?location=${canonicalSlug}`}
                className="inline-flex items-center gap-2 bg-[#EA580C] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#C2410C]"
              >
                {copy.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`tel:${contact.phoneMobile.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 border border-white/20 px-5 py-3.5 text-[14px] font-medium text-[#F6F5F1] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
              >
                <Phone className="h-4 w-4" />
                {contact.phoneMobile}
              </a>
            </div>
          </div>
          <address className="lg:col-span-5 not-italic border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-2 text-[12px] studio-mono uppercase tracking-[0.14em] text-[#A3A097]">
              <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
              Εξυπηρέτηση · έδρα
            </div>
            <p className="mt-3 text-[15px] font-semibold text-[#F6F5F1]">
              Κατασκευή ιστοσελίδας {location.locative}
            </p>
            <p className="mt-1 text-[13px] text-[#A3A097]">
              Κάλυψη: {location.name}, {location.prefecture}, Ελλάδα
            </p>
            <p className="mt-4 text-[13px] leading-[1.6] text-[#C6C3B8]">
              Έδρα: MEINDESK Studio · 25ης Μαρτίου 24, Αμαλιάδα 272 00, Ηλεία
            </p>
            <p className="mt-2 text-[13px] text-[#C6C3B8]">
              <a href={`mailto:${contact.email}`} className="hover:text-[#EA580C]">
                {contact.email}
              </a>
              {" · "}
              <a
                href={`tel:${contact.phoneLandline.replace(/\s/g, "")}`}
                className="hover:text-[#EA580C]"
              >
                {contact.phoneLandline}
              </a>
            </p>
          </address>
        </div>
      </LandingBand>
    </LocationShell>
  )
}

function NearbyCard({ location }: { location: StudioLocation }) {
  return (
    <li>
      <Link
        href={locationPath(location.slug)}
        title={`Κατασκευή ιστοσελίδας ${location.locative}`}
        className="group flex items-center justify-between gap-3 border border-[#DFDDD5] bg-white px-4 py-3.5 transition-colors hover:border-[#EA580C]"
      >
        <span>
          <span className="block text-[14px] font-semibold text-[#121211] group-hover:text-[#EA580C]">
            Κατασκευή ιστοσελίδας {location.locative}
          </span>
          <span className="text-[12px] text-[#7D7A72]">{location.prefecture}</span>
        </span>
        <ArrowRight className="h-4 w-4 text-[#C6C3B8] group-hover:text-[#EA580C]" />
      </Link>
    </li>
  )
}
