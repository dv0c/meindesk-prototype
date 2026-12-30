"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, useRef } from "react"
import { Search, ArrowLeft, ArrowRight } from "lucide-react"
import { topics, formats, stories, storyUrl, type Story } from "./stories"
import c from "./editorial.module.css"

function Card({
  item,
  en,
  compact = false,
  lead = false,
  cover,
}: {
  item: Story
  en: boolean
  compact?: boolean
  lead?: boolean
  cover?: string
}) {
  const Title = lead ? "h2" : "h3"
  return (
    <Link className={compact ? c.compact : c.card} href={storyUrl(item.slug, en)}>
      <figure>
        <Image
          src={"/studio/" + (cover ?? item.image)}
          alt=""
          priority={lead}
          fill
          sizes="(max-width:760px) 90vw, 35vw"
        />
      </figure>
      <div>
        <small>
          {item.topic} · {formats[item.format][en ? 0 : 1]}
        </small>
        <Title>{item[en ? "en" : "el"][0]}</Title>
      </div>
    </Link>
  )
}
export function Library({ en, resources = false }: { en: boolean; resources?: boolean }) {
  const [query, search] = useState("")
  const [topic, filter] = useState("")
  const [type, format] = useState("")
  const slider = useRef<HTMLDivElement>(null)
  const lang = en ? "en" : "el"
  const intro = stories[resources ? 3 : 0]
  const all = stories.filter(
    (item) =>
      (!topic || item.topic === topic) &&
      (!type || String(item.format) === type) &&
      item[lang].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  )
  const field = (
    <label>
      <Search size={18} />
      <input
        aria-label={en ? "Search articles" : "Αναζήτηση άρθρων"}
        type="search"
        value={query}
        placeholder={en ? "Search articles" : "Αναζήτηση άρθρων"}
        onChange={(event) => search(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") document.getElementById("browse")?.scrollIntoView()
        }}
      />
    </label>
  )
  return (
    <div className={c.wrap}>
      <header>
        {!resources && <p>Prototype Blog</p>}
        <h1>
          {resources
            ? en
              ? "Resources"
              : "Πόροι"
            : en
              ? "Stories, ideas and advice"
              : "Ιστορίες, ιδέες και συμβουλές"}
        </h1>
        <p>
          {resources
            ? en
              ? "Practical guides and exercises for your next website."
              : "Οδηγοί και ασκήσεις για το επόμενο site σας."
            : en
              ? "A closer look at designing and publishing for the web."
              : "Από τον σχεδιασμό μιας σελίδας μέχρι τη δημοσίευση."}
        </p>
        {resources && (
          <div>
            <Link href={"/resources/documentation" + (en ? "?lang=en" : "")}>
              {en ? "Documentation" : "Τεκμηρίωση"} ↗
            </Link>
            <Link href={"/resources/api-reference" + (en ? "?lang=en" : "")}>API ↗</Link>
            <Link href={"/support/help-center" + (en ? "?lang=en" : "")}>
              {en ? "Help center" : "Κέντρο βοήθειας"} ↗
            </Link>
          </div>
        )}
        {!resources && (
          <div>
            {topics.map((t) => (
              <a href="#browse" onClick={() => filter(t)} key={t}>
                {t}
              </a>
            ))}
            {field}
          </div>
        )}
      </header>
      <section className={resources ? c.resources : c.featured}>
        <div>
          <Card lead item={intro} en={en} cover={resources ? "photos/start.webp" : "photos/office-0.webp"} />
          <p>{intro[lang][1]}</p>
          <Link href={storyUrl(intro.slug, en)}>{en ? "Read more" : "Διαβάστε περισσότερα"} ↗</Link>
        </div>
        <div>
          {!resources && <h2>{en ? "Featured articles" : "Επιλεγμένα άρθρα"}</h2>}
          {stories
            .filter((s) => s !== intro)
            .slice(0, 4)
            .map((s) => (
              <Link className={c.row} key={s.slug} href={storyUrl(s.slug, en)}>
                <small>{s.topic}</small>
                <h3>{s[lang][0]}</h3>
              </Link>
            ))}
        </div>
      </section>
      {!resources && (
        <>
          <Link className={c.banner} href={en ? "/prototype/brand?lang=en" : "/prototype/brand"}>
            <b>Brand & Creative</b> {en ? "Design with your team" : "Σχεδιασμός για ομάδες"} ↗
          </Link>
          <section className={c.featured}>
            <div>
              {stories
                .slice(4)
                .filter((item) => item.slug !== "release")
                .map((s, i) => (
                  <Card
                    key={s.slug}
                    item={s}
                    en={en}
                    compact
                    cover={["photos/editorial-9.webp", "photos/type.webp", "prototype-theme.webp"][i]}
                  />
                ))}
            </div>
            <div>
              <h2>{en ? "Editor's pick" : "Η επιλογή της σύνταξης"}</h2>
              <Card item={stories[5]} en={en} cover="photos/editorial-4.webp" />
              <p>{stories[5][lang][1]}</p>
            </div>
          </section>
          <div className={c.panel}>
            <h2>{en ? "Try a layout of your own" : "Δοκιμάστε τη δική σας διάταξη"}</h2>
            <p>
              {en
                ? "Experiment on the canvas without an account. Demo edits stay in this browser."
                : "Ανοίξτε τον καμβά χωρίς εγγραφή. Οι αλλαγές μένουν στον browser σας."}
            </p>
            <Link href="/prototype/try/builder" prefetch={false}>
              {en ? "Open the builder" : "Άνοιγμα builder"} ↗
            </Link>
          </div>
        </>
      )}
      <section className={c.browse} id="browse">
        <div>
          {!resources && <h2>{en ? "Browse all" : "Όλα τα άρθρα"}</h2>}
          {resources && (
            <select
              value={type}
              aria-label={en ? "Format" : "Τύπος"}
              onChange={(e) => format(e.target.value)}
            >
              <option value="">{en ? "Content type" : "Τύπος υλικού"}</option>
              {formats.map((f, i) => (
                <option key={i} value={i}>
                  {f[en ? 0 : 1]}
                </option>
              ))}
            </select>
          )}
          <select aria-label={en ? "Topic" : "Θέμα"} value={topic} onChange={(e) => filter(e.target.value)}>
            <option value="">{en ? "All topics" : "Όλα τα θέματα"}</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {(query || topic || type) && (
            <button
              onClick={() => {
                search("")
                filter("")
                format("")
              }}
            >
              {en ? "Reset" : "Καθαρισμός"} ×
            </button>
          )}
          {field}
          <span role="status">
            {all.length} / {stories.length}
          </span>
        </div>
        <section className={c.grid}>
          {all.map((s) => (
            <Card key={s.slug} item={s} en={en} />
          ))}
          {!all.length && <p>{en ? "No articles found." : "Δεν βρέθηκαν άρθρα."}</p>}
        </section>
      </section>
      {!resources && (
        <section className={c.rail}>
          <div>
            <h2>{en ? "Guides & exercises" : "Οδηγοί και ασκήσεις"}</h2>
            {[-1, 1].map((n) => (
              <button
                key={n}
                aria-label={n === 1 ? (en ? "Next" : "Επόμενο") : en ? "Previous" : "Προηγούμενο"}
                onClick={() =>
                  slider.current?.scrollBy({
                    left: n * 360,
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                  })
                }
              >
                {n === 1 ? <ArrowRight /> : <ArrowLeft />}
              </button>
            ))}
          </div>
          <div ref={slider}>
            {stories.map((s) => (
              <Link key={s.slug} href={storyUrl(s.slug, en)}>
                <small>{s.topic}</small>
                <h3>{s[lang][0]}</h3>
                <span>{formats[s.format][en ? 0 : 1]} ↗</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
