"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Copy, Check } from "lucide-react"
import s from "./landing.module.css"

const examples = [
  [
    "katalyma",
    "Hospitality",
    "Διαμονή",
    "Make the room the first thing guests see.",
    "Δείξτε στους επισκέπτες τον χώρο όπου θα μείνουν.",
  ],
  [
    "pilates",
    "Wellness",
    "Ευεξία",
    "Show the studio and introduce each class.",
    "Παρουσιάστε το στούντιο και τα μαθήματά σας.",
  ],
  [
    "taverna",
    "Dining",
    "Εστίαση",
    "Give diners a taste of the menu.",
    "Δώστε μια πρώτη γεύση από το μενού σας.",
  ],
  [
    "kommotirio",
    "Beauty",
    "Ομορφιά",
    "Put your latest work in the spotlight.",
    "Βάλτε τις τελευταίες δουλειές σας στο προσκήνιο.",
  ],
  [
    "choros-gamou",
    "Events",
    "Εκδηλώσεις",
    "Show couples around your venue.",
    "Ξεναγήστε τα ζευγάρια στον χώρο σας.",
  ],
  [
    "odontiatreio",
    "Healthcare",
    "Υγεία",
    "Help visitors find the care they need.",
    "Παρουσιάστε τις υπηρεσίες του ιατρείου σας.",
  ],
]
export function Examples({ en }: { en: boolean }) {
  const row = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState("start")
  const runway = useRef<HTMLElement>(null)
  useEffect(() => {
    const rail = row.current!
    const section = runway.current!
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let distance = 0
    let frame = 0
    function update() {
      frame = 0
      if (!distance) return
      const x = Math.max(0, Math.min(distance, 68 - section.getBoundingClientRect().top))
      rail.scrollLeft = x
      section.style.setProperty("--progress", String(x / distance))
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function measure() {
      const panel = rail.parentElement!
      distance =
        motion.matches || panel.offsetHeight + 68 > innerHeight ? 0 : rail.scrollWidth - rail.clientWidth
      section.style.height = distance ? panel.offsetHeight + distance + "px" : ""
      section.toggleAttribute("data-pin", distance > 0)
      schedule()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(rail.parentElement!)
    addEventListener("resize", measure)
    addEventListener("scroll", schedule, { passive: true })
    motion.addEventListener("change", measure)
    measure()
    return () => {
      observer.disconnect()
      removeEventListener("resize", measure)
      removeEventListener("scroll", schedule)
      motion.removeEventListener("change", measure)
      cancelAnimationFrame(frame)
    }
  }, [])
  function move(dir: number) {
    const el = row.current!
    const section = runway.current!
    const left = Math.max(
      0,
      Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + dir * (el.children[0].clientWidth + 22)),
    )
    if (section.hasAttribute("data-pin")) {
      window.scrollTo({
        top: window.scrollY + section.getBoundingClientRect().top - 68 + left,
        behavior: "smooth",
      })
    } else
      el.scrollTo({
        left,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      })
  }
  return (
    <section ref={runway} className={s.runway} id="examples">
      <div className={s.examples}>
        {" "}
        <header>
          <h2>{en ? "A website for every business" : "Ένα site για κάθε επιχείρηση"}</h2>
          <button
            disabled={edge === "start"}
            aria-label={en ? "Previous" : "Προηγούμενο"}
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button disabled={edge === "end"} aria-label={en ? "Next" : "Επόμενο"} onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </header>
        <div
          ref={row}
          onScroll={({ currentTarget: el }) =>
            setEdge(
              el.scrollLeft < 2 ? "start" : el.scrollWidth - el.scrollLeft - el.clientWidth < 2 ? "end" : "",
            )
          }
        >
          {examples.map(([slug, name, el, copy, translation]) => (
            <a
              key={slug}
              onFocus={(event) => {
                if (event.target.matches(":focus-visible") && runway.current?.hasAttribute("data-pin")) {
                  const rail = row.current!
                  const left = Math.min(
                    rail.scrollWidth - rail.clientWidth,
                    event.currentTarget.offsetLeft - (rail.children[0] as HTMLElement).offsetLeft,
                  )
                  window.scrollTo(0, window.scrollY + runway.current.getBoundingClientRect().top - 68 + left)
                }
              }}
              href={"/prototype/showcase-sites/" + slug + (en ? "?lang=en" : "")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src={"/prototype/photos/" + slug + ".webp"}
                fill
                sizes="(max-width:800px) 78vw, (min-width: 1772px) 620px, 35vw"
                alt=""
              />
              <b>Meindesk Studio</b>
              <h3>{en ? name : el}</h3>
              <p>{en ? copy : translation}</p>
              <span>
                {en ? "View demo" : "Δείτε το παράδειγμα"} <ArrowUpRight size={17} />
              </span>
            </a>
          ))}
        </div>
        <p>
          {en ? "Have a project in mind?" : "Έχετε κάποιο project στο μυαλό σας;"}{" "}
          <a href={en ? "/prototype?lang=en#contact" : "/prototype#contact"}>
            {en ? "Talk to us" : "Μιλήστε μαζί μας"} ↗
          </a>
        </p>
      </div>
    </section>
  )
}

export function Inquiry({ en }: { en: boolean }) {
  const [state, setState] = useState("idle")
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setState("sending")
    try {
      const result = await fetch("/api/studio/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          message: "Prototype — " + data.message,
          source: "contact",
          interest: "contact",
          preferredContact: "email",
        }),
      })
      setState(result.ok ? "done" : "error")
    } catch {
      setState("error")
    }
  }
  return (
    <section className={s.inquiry} id="contact">
      <h2>{en ? "Put your website to work" : "Δώστε ζωή στο επόμενο site σας"}</h2>
      <p>
        {en
          ? "Tell the Meindesk team what you want to build. We’ll get in touch by email."
          : "Περιγράψτε στην ομάδα της Meindesk τι θέλετε να δημιουργήσετε. Θα σας απαντήσουμε με email."}
      </p>
      <div>
        {state === "done" ? (
          <p role="status">
            {en ? "Thank you. Your message has been received." : "Ευχαριστούμε. Λάβαμε το μήνυμά σας."}
          </p>
        ) : (
          <form onSubmit={send}>
            <label>
              {en ? "Work email" : "Email"}
              <input name="email" placeholder="you@company.com" type="email" autoComplete="email" required />
            </label>
            <label>
              {en ? "Full name" : "Ονοματεπώνυμο"}
              <input
                name="name"
                placeholder={en ? "Your name" : "Το όνομά σας"}
                autoComplete="name"
                required
                minLength={2}
              />
            </label>
            <label>
              {en ? "Phone" : "Τηλέφωνο"}
              <input name="phone" placeholder="+30" type="tel" autoComplete="tel" required minLength={8} />
            </label>
            <label>
              {en ? "Company" : "Εταιρεία"}
              <input
                name="company"
                placeholder={en ? "Company name" : "Επωνυμία"}
                autoComplete="organization"
              />
            </label>
            <label>
              {en ? "Project" : "Τύπος project"}
              <select name="message">
                <option>Website</option>
                <option>Blog / CMS</option>
                <option>Redesign</option>
              </select>
            </label>
            <label>
              {en ? "Timeline" : "Χρονοδιάγραμμα"}
              <select name="timeline">
                {(en
                  ? ["Flexible", "Within a month", "1–3 months"]
                  : ["Ευέλικτο", "Μέσα στον μήνα", "1–3 μήνες"]
                ).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <input name="website" type="hidden" />
            <label className={s.consent}>
              <input type="checkbox" required />
              <span>
                {en ? "I accept the" : "Αποδέχομαι τους"} <Link href="/terms">{en ? "terms" : "όρους"}</Link>{" "}
                {en ? "and the" : "και την"}{" "}
                <Link href="/privacy">{en ? "privacy policy" : "πολιτική απορρήτου"}</Link>.
              </span>
            </label>
            <button className={s.primary} disabled={state === "sending"}>
              {state === "sending" ? "…" : en ? "Contact sales" : "Αποστολή"}
            </button>
            {state === "error" && (
              <p role="alert">
                {en
                  ? "Could not send. Check your details and retry."
                  : "Η αποστολή απέτυχε. Ελέγξτε τα στοιχεία σας και δοκιμάστε ξανά."}
              </p>
            )}
          </form>
        )}
        <div className={s.monitor}>
          <Image src="/prototype/photos/office-6.webp" alt="" width={1536} height={1024} sizes="(max-width: 800px) 108vw, (min-width: 1600px) 1024px, 64vw" />
        </div>
      </div>
    </section>
  )
}

export function Ask({ en }: { en: boolean }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const text = en
    ? "Evaluate Prototype by Meindesk for a small editorial team. Compare its visual builder, CMS and theme editor with our needs. List what to verify in the demo."
    : "Αξιολόγησε το Prototype της Meindesk για μια μικρή συντακτική ομάδα. Εξήγησε τι προσφέρουν ο visual builder, το CMS και ο theme editor και τι να ελέγξουμε στο demo."
  return (
    <section className={s.ask} id="ai">
      <h2>{en ? "Ask AI about us" : "Ρωτήστε το AI για εμάς"}</h2>
      <p>
        {en
          ? "Use this prompt to see how Prototype might fit your team’s workflow."
          : "Χρησιμοποιήστε αυτή την ερώτηση για να δείτε αν το Prototype ταιριάζει στην ομάδα σας."}
      </p>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {en ? "Pick your assistant" : "Επιλέξτε βοηθό"} <ArrowRight size={16} />
      </button>
      <section className={s.collapse} data-expanded={open} inert={!open}>
        <div>
          <p>{text}</p>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text + " " + location.origin + "/prototype")
                setCopied(true)
              } catch {
                window.prompt(en ? "Copy" : "Αντιγραφή", text)
              }
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {en ? "Copy" : "Αντιγραφή"}
          </button>
          {["chatgpt.com", "claude.ai", "gemini.google.com"].map((url, i) => (
            <a key={url} target="_blank" rel="noopener noreferrer" href={"https://" + url}>
              {["ChatGPT", "Claude", "Gemini"][i]} ↗
            </a>
          ))}
        </div>
      </section>
    </section>
  )
}
