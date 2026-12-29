"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Menu, X, Sun, Moon, Monitor } from "lucide-react"
import { PrototypeLogo } from "@/builder/PrototypeLogo"
import { topics, topicUrl, sectionUrl } from "./topics"
import s from "./landing.module.css"

const sections: Record<string, string> = {
  source: "Source",
  solutions: "Solutions",
  brand: "Brand",
  resources: "Resources",
  blog: "Blog",
  "showcase-sites": "Showcase",
}
const guides: Record<string, [string, string]> = {
  "/resources/documentation": ["Documentation", "Τεκμηρίωση"],
  "/resources/api-reference": ["API reference", "Οδηγός API"],
  "/support/help-center": ["Help center", "Βοήθεια"],
  "/support/community": ["Community", "Κοινότητα"],
}
const panels = [
  [
    ["Build", "Δημιουργία", "design", "content", "motion", "team", "layouts"],
    ["Manage", "Διαχείριση", "cms", "hosting", "localize", "security", "libraries"],
    ["Convert", "Μετατροπές", "analytics", "optimize", "seo", "aeo", "campaigns"],
    ["Extend", "Επέκταση", "apps", "widgets", "figma", "cloud", "developers", "agents"],
  ],
  [
    ["Marketing", "Marketing", "/brand", "performance", "experience", "technical"],
    ["Engineering", "Ανάπτυξη", "engineering", "developers", "api"],
    ["Partners", "Συνεργασίες", "agencies", "freelancers", "alliances", "partners", "referrals"],
    ["Industries", "Κλάδοι", "business", "publishers", "portfolio", "store"],
  ],
  [
    ["Explore", "Ανακαλύψτε", "/resources", "/blog", "/source", "/brand", "/showcase-sites"],
    ["Learn", "Εκμάθηση", "start", "platform", "design", "motion"],
    ["Support", "Υποστήριξη", ...Object.keys(guides)],
    ["Publishing", "Δημοσίευση", "publish", "seo", "content"],
  ],
]
export function Navigation({ en, path, signedIn }: { en: boolean; path: string; signedIn: boolean }) {
  useEffect(()=>{const html=document.documentElement;const previous=html.lang;html.lang=en?"en":"el";return ()=>{html.lang=previous}},[en])
  const [open, setOpen] = useState(-1)
  const [panel, setPanel] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [mobile, setMobile] = useState(false)
  const [role, setRole] = useState(0)
  const [mode, setMode] = useState(1)
  const nav = useRef<HTMLElement>(null)
  function show(index: number) {
    clearTimeout(timer.current)
    if (index >= 0) setPanel(index)
    setOpen(index)
  }
  function queue(index: number, delay = 145) {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => show(index), delay)
  }
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      clearTimeout(timer.current)
      const active = nav.current?.querySelector<HTMLButtonElement>("button[aria-expanded=true]")
      if (nav.current?.contains(document.activeElement)) active?.focus()
      setOpen(-1)
      setMobile(false)
    }
    function outside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) {
        clearTimeout(timer.current)
        setOpen(-1)
        setMobile(false)
      }
    }
    document.addEventListener("keydown", dismiss)
    document.addEventListener("pointerdown", outside)
    return () => {
      clearTimeout(timer.current)
      document.removeEventListener("keydown", dismiss)
      document.removeEventListener("pointerdown", outside)
    }
  }, [])
  const home = "/prototype" + (en ? "?lang=en" : "")
  const url = (slug: string) => topicUrl(slug, en)
  const close = () => {
    show(-1)
    setMobile(false)
  }
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: light)")
    const main = nav.current?.closest("main")
    const apply = (value: number) => {
      main?.classList.toggle(s.light, value === 0 || (value === 2 && media.matches))
    }
    const change = () => {
      const value = Number(localStorage.getItem("prototype-theme") ?? 1)
      setMode(value)
      apply(value)
    }
    change()
    media.addEventListener("change", change)
    return () => media.removeEventListener("change", change)
  }, [])
  const trigger = (index: number, name: string) => (
    <button
      className={s.extra}
      aria-expanded={open === index}
      onMouseEnter={() => queue(index, open < 0 ? 110 : 170)}
      onClick={() => show(index)}
      aria-controls="prototype-menu"
    >
      {name}
    </button>
  )
  function chooseMode(i: number) {
    setMode(i)
    nav.current
      ?.closest("main")
      ?.classList.toggle(s.light, i === 0 || (i === 2 && matchMedia("(prefers-color-scheme: light)").matches))
    localStorage.setItem("prototype-theme", String(i))
  }
  const roles = en
    ? ["Marketer", "Designer", "Publisher", "Developer"]
    : ["Marketing", "Designer", "Εκδότης", "Developer"]
  const featured = ["platform", "design", "cms", "api"][role]
  return (
    <nav
      className={s.nav}
      ref={nav}
      onMouseLeave={() => queue(-1)}
      onMouseOver={(e) => {
        if ((e.target as Element).closest("nav > a")) queue(-1)
      }}

      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) close()
      }}
    >
      <Link href={home} className={s.logo}>
        <PrototypeLogo />
      </Link>
      {trigger(0, en ? "Platform" : "Πλατφόρμα")}
      <Link className={s.extra} href={sectionUrl("source", en)}>
        Source
      </Link>
      {trigger(1, en ? "Solutions" : "Λύσεις")}
      {trigger(2, en ? "Resources" : "Πόροι")}
      <Link className={s.extra} href={url("enterprise")}>
        Enterprise
      </Link>
      <Link className={s.extra} href={url("pricing")}>
        {en ? "Pricing" : "Τιμές"}
      </Link>
      <Link className={s.sales + " ml-auto"} href={home + "#contact"}>
        {en ? "Contact sales" : "Επικοινωνία"}
      </Link>
      {!signedIn && (
        <Link className={s.extra} href="/signup">
          {en ? "Sign up" : "Εγγραφή"}
        </Link>
      )}
      <Link className={s.primary} href={signedIn ? "/dashboard" : "/login"} prefetch={false}>
        {signedIn ? en ? "Dashboard" : "Τα έργα μου" : en ? "Sign in" : "Είσοδος"}
      </Link>
      <button
        className={s.mobile}
        aria-label={en ? "Menu" : "Μενού"}
        aria-expanded={mobile}
        onClick={() => setMobile(!mobile)}
      >
        {mobile ? <X /> : <Menu />}
      </button>
      {mobile && (
        <div className={s.mobileList}>
          <label>
            {en ? "Appearance" : "Εμφάνιση"}
            <select value={mode} onChange={(event) => chooseMode(Number(event.target.value))}>
              {(en ? ["Light", "Dark", "System"] : ["Φωτεινό", "Σκούρο", "Σύστημα"]).map((label, i) => (
                <option key={label} value={i}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <Link href={path + (en ? "" : "?lang=en")}>{en ? "ΕΛ" : "EN"}</Link>
          <Link href={signedIn ? "/dashboard" : "/login"}>
            {signedIn ? "Dashboard" : en ? "Log in" : "Σύνδεση"}
          </Link>
          {!signedIn && <Link href="/signup">{en ? "Sign up" : "Εγγραφή"}</Link>}
          <Link href={home + "#contact"}>{en ? "Contact sales" : "Επικοινωνία"}</Link>
          {Object.entries(sections).map(([id, name]) => (
            <Link key={id} href={sectionUrl(id, en)}>
              {name}
            </Link>
          ))}
          {Object.entries(guides).map(([route, labels]) => (
            <Link key={route} href={route + (en ? "?lang=en" : "")}>
              {labels[en ? 0 : 1]}
            </Link>
          ))}
          {topics.map((t) => (
            <Link key={t[0]} href={url(t[0])}>
              {t[en ? 2 : 3]}
            </Link>
          ))}
        </div>
      )}
      <div
        className={s.mega}
        id="prototype-menu"
        inert={open < 0}
        data-open={open >= 0}
        onMouseEnter={() => clearTimeout(timer.current)}
      >
        {panels[panel].map(([title, el, ...items]) => (
          <section key={title}>
            <h3>{en ? title : el}</h3>
            {items.map((slug) => (
              <Link
                key={slug}
                href={
                  guides[slug]
                    ? slug + (en ? "?lang=en" : "")
                    : slug.startsWith("/")
                      ? sectionUrl(slug.slice(1), en)
                      : url(slug)
                }
                prefetch={false}
              >
                {guides[slug]
                  ? guides[slug][en ? 0 : 1]
                  : slug.startsWith("/")
                    ? sections[slug.slice(1)]
                    : topics.find((t) => t[0] === slug)?.[en ? 2 : 3]}
              </Link>
            ))}
          </section>
        ))}
        <Link
          className={s.promo}
          href={
            panel === 1
              ? sectionUrl("solutions", en)
              : panel === 2
                ? sectionUrl("resources", en)
                : url(featured)
          }
        >
          {panel === 1
            ? en
              ? "All solutions"
              : "Όλες οι λύσεις"
            : panel === 2
              ? en
                ? "All resources"
                : "Όλοι οι πόροι"
              : topics.find((t) => t[0] === featured)?.[en ? 2 : 3]}
          <small>{en ? "Explore Prototype for your team" : "Γνωρίστε το Prototype για την ομάδα σας"}</small>
        </Link>
        <Link className={s.promo} href={url("ai")}>
          Prototype AI
          <small>{en ? "Meet your workspace assistant" : "Γνωρίστε τον βοηθό του Prototype"}</small>
        </Link>
        <aside>
          <label>
            {en ? "I'm a" : "Ρόλος"}{" "}
            <select value={role} onChange={(e) => setRole(Number(e.target.value))}>
              {roles.map((name, i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <Link href={path + (en ? "" : "?lang=en")}>{en ? "ΕΛ" : "EN"}</Link>
          <span>{en ? "Appearance" : "Εμφάνιση"}</span>
          {[Sun, Moon, Monitor].map((Icon, i) => (
            <button
              key={i}
              aria-label={(en ? ["Light", "Dark", "System"] : ["Φωτεινό", "Σκούρο", "Σύστημα"])[i]}
              aria-pressed={i === mode}
              onClick={() => chooseMode(i)}
            >
              <Icon size={16} />
            </button>
          ))}
        </aside>
      </div>
    </nav>
  )
}
