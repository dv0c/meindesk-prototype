"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowUpRight, ChevronDown, MousePointer2, Pause, Play } from "lucide-react"
import styles from "./landing.module.css"

type Feature = { title: string; href: string; image: string; action: string; body: string }

export function Showcase({ en, features }: { en: boolean; features: Feature[] }) {
  const [team, setTeam] = useState(0)
  const [paused, setPaused] = useState(false)
  const [active, setActive] = useState(0)
  const teams = en
    ? ["marketing teams", "designers", "publishers"]
    : ["το marketing", "οι designers", "οι συντάκτες"]
  const cards = [
    [0, en ? "Design on a visual canvas" : "Σχεδιασμός σε καμβά", features[0].image],
    [1, en ? "Publish without code" : "Δημοσίευση χωρίς κώδικα", "/studio/photos/office-8.webp"],
    [2, en ? "Style every story" : "Ένα θέμα για κάθε άρθρο", "/studio/photos/editorial-10.webp"],
    [0, en ? "One site, every screen" : "Ένα site για κάθε οθόνη", "/studio/photos/tech-8.webp"],
    [1, en ? "Edit your stories" : "Επεξεργασία άρθρων", features[1].image],
    [2, en ? "Make it your own" : "Δώστε το δικό σας στιλ", "/studio/photos/office-1.webp"],
  ] as const
  const offsets = [0, 3, 1]
  const current = features[active]
  return (
    <>
      <div className={styles.controls}>
        {en ? "What" : "Τι αγαπούν"}
        <label>
          <select
            aria-label={en ? "Team" : "Ομάδα"}
            value={team}
            onChange={(event) => setTeam(Number(event.target.value))}
          >
            {teams.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
        {en ? "love about Prototype" : "στο Prototype"}
        <button
          onClick={() => setPaused(!paused)}
          aria-label={paused ? (en ? "Play" : "Συνέχεια") : en ? "Pause" : "Παύση"}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <div className={styles.rail} data-paused={paused}>
        <div className={styles.track} key={team}>
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={!!copy}>
              {cards.map((_, i) => {
                const index = (i + offsets[team]) % cards.length
                const [tool, title, src] = cards[index]
                return (
                  <button
                    key={index}
                    data-style={index}
                    tabIndex={copy ? -1 : 0}
                    onClick={() => {
                      setActive(tool)
                      document.getElementById("platform")?.scrollIntoView({
                        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                          ? "instant"
                          : "smooth",
                      })
                    }}
                  >
                    <span>
                      <Image src={src} width={480} height={300} sizes="300px" alt="" unoptimized />
                      {index === 1 && (
                        <b>
                          <MousePointer2 size={16} fill="white" /> CMS
                        </b>
                      )}
                      {index === 2 && <b>Aa</b>}
                    </span>
                    {title}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.strip}>
        {[
          "Visual Builder",
          "CMS",
          "Theme Builder",
          "Responsive Preview",
          "Typography",
          "Media",
          "Layouts",
          "Canvas",
          "Articles",
          "Templates",
          "Colors",
          "Preview",
        ].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <section className={styles.platform} id="platform">
        <p>{en ? "Introducing" : "Γνωρίστε το"}</p>
        <h2>Prototype</h2>
        <p>by Meindesk</p>
        <div className={styles.tabs}>
          {["Builder", "CMS", "Theme"].map((name, i) => (
            <button key={name} aria-pressed={i === active} onClick={() => setActive(i)}>
              {name}
            </button>
          ))}
        </div>
        <Link href={current.href} prefetch={false} key={active}>
          <Image src={current.image} alt={current.title} width={1440} height={900} sizes="85vw" />
          <strong>
            {current.action} <ArrowUpRight size={18} />
          </strong>
        </Link>
      </section>
    </>
  )
}
