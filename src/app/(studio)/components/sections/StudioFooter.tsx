"use client"

import { ArrowUp } from "lucide-react"
import type { StudioCopy } from "../../data/studio-content"
import { StudioLogo } from "../StudioLogo"

export function StudioFooter({ copy }: { copy: StudioCopy }) {
  return (
    <footer className="border-t border-[#DFDDD5]">
      <div className="studio-container py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#DFDDD5]">
          <div className="md:col-span-6">
            <StudioLogo />
            <p className="mt-4 text-[14px] leading-[1.6] text-[#53514B] max-w-md">{copy.footer.tagline}</p>
            <p className="mt-3 text-[13px] text-[#6B6860]">
              {copy.contact.addressLine}, {copy.contact.city} {copy.contact.postalCode}
            </p>
          </div>
          <div className="md:col-span-3">
            <div className="text-[11px] studio-mono uppercase tracking-[0.14em] text-[#7D7A72] mb-3.5">
              {copy.footer.navigationHeading}
            </div>
            <ul className="space-y-2 text-[13.5px] text-[#53514B]">
              <li>
                <a href="#services" className="hover:text-[#121211]">
                  {copy.nav.services}
                </a>
              </li>
              <li>
                <a href="#demos" className="hover:text-[#121211]">
                  {copy.nav.demos}
                </a>
              </li>
              <li>
                <a href="#work" className="hover:text-[#121211]">
                  {copy.nav.work}
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-[#121211]">
                  {copy.nav.pricing}
                </a>
              </li>
            </ul>
          </div>
          <div className="md:col-span-3">
            <div className="text-[11px] studio-mono uppercase tracking-[0.14em] text-[#7D7A72] mb-3.5">
              {copy.footer.connectHeading}
            </div>
            <ul className="space-y-2 text-[13.5px] text-[#53514B]">
              <li>
                <a href={`mailto:${copy.contact.email}`} className="hover:text-[#121211]">
                  {copy.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${copy.contact.phoneLandline.replace(/\s/g, "")}`}
                  className="hover:text-[#121211]"
                >
                  {copy.contact.phoneLandline}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                  className="hover:text-[#121211]"
                >
                  {copy.contact.phoneMobile}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row justify-between gap-4 text-[12px] studio-mono text-[#7D7A72]">
          <p>
            © {new Date().getFullYear()} {copy.footer.rights}
          </p>
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-[#121211]">
            {copy.footer.backToTop}
            <ArrowUp className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}
