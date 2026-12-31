"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, MousePointer2 } from "lucide-react"
import styles from "./landing.module.css"

type Feature = { title: string; href: string; image: string; action: string; body: string }

export function Showcase({ en, features }: { en: boolean; features: Feature[] }) {
  const [active, setActive] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = rail.current!
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-paused", !entry.isIntersecting)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const cards = [
    [0, en ? "Design on a visual canvas" : "Σχεδιασμός σε καμβά", features[0].image],
    [1, en ? "Publish without code" : "Δημοσίευση χωρίς κώδικα", "/prototype/photos/office-8.webp"],
    [2, en ? "Style every story" : "Ένα θέμα για κάθε άρθρο", "/prototype/photos/editorial-10.webp"],
    [0, en ? "One site, every screen" : "Ένα site για κάθε οθόνη", "/prototype/photos/tech-8.webp"],
    [1, en ? "Edit your stories" : "Επεξεργασία άρθρων", features[1].image],
    [2, en ? "Make it your own" : "Δώστε το δικό σας στιλ", "/prototype/photos/office-1.webp"],
  ] as const
  const current = features[active]
  return (
    <>
      <div ref={rail} className={styles.rail}>
        <div className={styles.track}>
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={!!copy}>
              {cards.map(([tool, title, src], index) => {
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
                      <Image
                        src={src}
                        width={480}
                        height={300}
                        sizes="(max-width: 1228px) 215px, (max-width: 1943px) 17.5vw, 340px"
                        quality={65}
                        priority={!copy && index < 2}
                        fetchPriority={copy || index > 1 ? "low" : index === 0 ? "high" : "auto"}
                        alt=""
                      />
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
