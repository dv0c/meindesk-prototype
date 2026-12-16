"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Mail, MapPin, Phone } from "lucide-react"
import {
  STUDIO_CONTENT,
  type StudioLang,
} from "../data/studio-content"
import { STUDIO_INTRO_KEY } from "./StudioIntro"
import { StudioSiteHeader } from "./StudioSiteHeader"
import { StudioFooter } from "./sections/StudioFooter"
import { StudioCookieBanner } from "./StudioCookieBanner"

export function StudioContactPage() {
  const [lang, setLang] = useState<StudioLang>("el")
  const copy = STUDIO_CONTENT[lang]
  const page = copy.contactPage
  const contact = copy.contact

  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    try {
      sessionStorage.setItem(STUDIO_INTRO_KEY, "1")
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang === "el" ? "el" : "en"
  }, [lang])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!consent) {
      setError(
        lang === "el"
          ? "Απαιτείται αποδοχή πολιτικής απορρήτου και όρων."
          : "Please accept the privacy policy and terms."
      )
      return
    }

    if (!name.trim() || name.trim().length < 2) {
      setError(lang === "el" ? "Συμπληρώστε το όνομά σας." : "Please enter your name.")
      return
    }

    if (!phone.trim() || phone.trim().length < 8) {
      setError(lang === "el" ? "Συμπληρώστε έγκυρο τηλέφωνο." : "Please enter a valid phone number.")
      return
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(lang === "el" ? "Συμπληρώστε έγκυρο email." : "Please enter a valid email.")
      return
    }

    const fallbackMessage =
      lang === "el"
        ? "Σύντομη φόρμα επικοινωνίας από τον ιστότοπο."
        : "Short contact form from the website."
    const bodyMessage = message.trim().length >= 8 ? message.trim() : fallbackMessage

    setSubmitting(true)
    try {
      const res = await fetch("/api/studio/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          message: bodyMessage,
          interest: "contact",
          preferredContact: "email",
          website,
          source: "contact",
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || page.errorGeneric)
        return
      }
      setDone(true)
    } catch {
      setError(page.errorGeneric)
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    "mt-2 w-full border border-[#DFDDD5] bg-[#F6F5F1]/70 px-4 py-3.5 text-[15px] text-[#121211] outline-none transition-[border-color,background-color] focus:border-[#121211] focus:bg-white"

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F6F5F1]">
      <StudioSiteHeader copy={copy} lang={lang} onLangChange={setLang} />
      <main className="relative flex-1 overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_0%,rgba(234,88,12,0.12),transparent_42%),radial-gradient(ellipse_at_90%_20%,rgba(18,18,17,0.06),transparent_40%)]"
        />

        <div className="relative studio-container">
          <Link
            href="/"
            className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#7D7A72] transition-colors hover:text-[#EA580C]"
          >
            ← {copy.legalPages.backHome}
          </Link>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                {page.eyebrow}
              </p>
              <h1 className="mt-4 studio-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] tracking-[-0.02em] text-[#121211]">
                {page.heading}
              </h1>
              <p className="mt-5 max-w-md text-[16px] leading-[1.7] text-[#53514B]">{page.intro}</p>

              <ul className="mt-10 space-y-5 border-t border-[#DFDDD5] pt-8">
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="group flex items-start gap-3 text-[#121211] transition-colors hover:text-[#EA580C]"
                  >
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#DFDDD5] bg-white text-[#53514B] transition-colors group-hover:border-[#EA580C] group-hover:text-[#EA580C]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="studio-mono block text-[10.5px] uppercase tracking-[0.14em] text-[#7D7A72]">
                        Email
                      </span>
                      <span className="mt-1 block text-[15px] font-medium">{contact.email}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${contact.phoneMobile.replace(/\s/g, "")}`}
                    className="group flex items-start gap-3 text-[#121211] transition-colors hover:text-[#EA580C]"
                  >
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#DFDDD5] bg-white text-[#53514B] transition-colors group-hover:border-[#EA580C] group-hover:text-[#EA580C]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="studio-mono block text-[10.5px] uppercase tracking-[0.14em] text-[#7D7A72]">
                        {copy.contactSection.mobileLabel}
                      </span>
                      <span className="mt-1 block text-[15px] font-medium">{contact.phoneMobile}</span>
                      <span className="mt-0.5 block text-[13px] text-[#7D7A72]">
                        {contact.phoneLandline}
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={contact.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-3 text-[#121211] transition-colors hover:text-[#EA580C]"
                  >
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#DFDDD5] bg-white text-[#53514B] transition-colors group-hover:border-[#EA580C] group-hover:text-[#EA580C]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="studio-mono block text-[10.5px] uppercase tracking-[0.14em] text-[#7D7A72]">
                        {copy.contactSection.addressLabel}
                      </span>
                      <span className="mt-1 block text-[15px] font-medium">
                        {contact.addressLine}, {contact.city} {contact.postalCode}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-[#7D7A72]">
                        {contact.workingHours}
                      </span>
                    </span>
                  </a>
                </li>
              </ul>

              <p className="mt-8 text-[13.5px] leading-[1.55] text-[#7D7A72]">
                {contact.responseTime}
              </p>
            </div>

            <div className="lg:col-span-7">
              {done ? (
                <div className="border border-[#DFDDD5] bg-white p-8 sm:p-10">
                  <p className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#EA580C]">
                    OK
                  </p>
                  <h2 className="mt-3 text-[28px] font-semibold tracking-tight text-[#121211]">
                    {page.successTitle}
                  </h2>
                  <p className="mt-3 max-w-md text-[15px] leading-[1.65] text-[#53514B]">
                    {page.successBody}
                  </p>
                  <Link
                    href="/"
                    className="mt-8 inline-flex items-center gap-2 bg-[#121211] px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-[#EA580C]"
                  >
                    {copy.wizard.homeLabel}
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="border border-[#DFDDD5] bg-white p-6 sm:p-8 lg:p-10"
                  noValidate
                >
                  <div className="hidden" aria-hidden>
                    <label htmlFor="studio-contact-website">Website</label>
                    <input
                      id="studio-contact-website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="studio-contact-name"
                        className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]"
                      >
                        {page.nameLabel}
                      </label>
                      <input
                        id="studio-contact-name"
                        name="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="studio-contact-phone"
                        className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]"
                      >
                        {page.phoneLabel}
                      </label>
                      <input
                        id="studio-contact-phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="studio-contact-email"
                        className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]"
                      >
                        {page.emailLabel}
                      </label>
                      <input
                        id="studio-contact-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="studio-contact-message"
                        className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]"
                      >
                        {page.messageLabel}
                      </label>
                      <textarea
                        id="studio-contact-message"
                        name="message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={page.messagePlaceholder}
                        className={`${inputClass} resize-y`}
                      />
                    </div>
                  </div>

                  <label className="mt-6 flex items-start gap-3 text-[13.5px] leading-[1.55] text-[#53514B]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#EA580C]"
                      required
                    />
                    <span>
                      {page.consentPrefix}{" "}
                      <Link href="/privacy" className="underline underline-offset-2 hover:text-[#EA580C]">
                        {page.consentPrivacy}
                      </Link>{" "}
                      {page.consentAnd}{" "}
                      <Link href="/terms" className="underline underline-offset-2 hover:text-[#EA580C]">
                        {page.consentTerms}
                      </Link>
                      .
                    </span>
                  </label>

                  {error ? (
                    <p className="mt-4 text-[13.5px] text-[#C2410C]" role="alert">
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-8 inline-flex w-full items-center justify-center bg-[#121211] px-5 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#EA580C] disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? page.submittingLabel : page.submitLabel}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <StudioFooter copy={copy} />
      <StudioCookieBanner copy={copy} />
    </div>
  )
}
