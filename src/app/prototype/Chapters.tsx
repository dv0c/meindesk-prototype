"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { ArrowRight, Plus } from "lucide-react"
import { topics, topicUrl } from "./topics"
import s from "./product.module.css"
import { topicVisual } from "./topicVisual"
import landing from "./landing.module.css"

export type Chapter = { title: string; id: string; items: string[] }

export function Chapters({ chapters, en, links }: { chapters: Chapter[]; en: boolean; links: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (!links) return
    const blocks = container.current!.querySelectorAll("article")
    const observer = new IntersectionObserver(
      (entries) => {
        for (const target of entries)
          if (target.isIntersecting) setActive(Number((target.target as HTMLElement).dataset.index))
      },
      { rootMargin: "-25% 0px -55%" },
    )
    blocks.forEach((block) => observer.observe(block))
    return () => observer.disconnect()
  }, [links])
  return (
    <div ref={container}>
      {links && (
        <div className={s.jump}>
          {chapters.map(({ title, id }, i) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === i ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault()
                document.getElementById(id)?.scrollIntoView({
                  behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                })
                history.replaceState(null, "", "#" + id)
              }}
            >
              {title}
            </a>
          ))}
        </div>
      )}
      {chapters.map((chapter, i) => (
        <Panel key={chapter.id} chapter={chapter} index={i} en={en} />
      ))}
    </div>
  )
}

function Panel({ chapter, index, en }: { chapter: Chapter; index: number; en: boolean }) {
  const [selected, setSelected] = useState(0)
  const entries = chapter.items.map((slug) => topics.find((t) => t[0] === slug)!)
  const current = entries[selected]
  return (
    <article className={s.panel} id={chapter.id} data-index={index}>
      <div>
        <h2>{chapter.title}</h2>
        <p>{current[en ? 6 : 7]}</p>
        {entries.map((item, i) => (
          <section key={item[0]}>
            <button aria-expanded={selected === i} onClick={() => setSelected(i)}>
              {item[en ? 2 : 3]} <Plus size={18} />
            </button>
            <div className={landing.collapse} data-expanded={selected === i} inert={selected !== i}>
              <div>
                <Link href={topicUrl(item[0], en)}>
                  {item[en ? 4 : 5]} <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>
      <Link
        key={current[0]}
        href={topicUrl(current[0], en)}
        className={s.preview}
        data-screen={topicVisual(current[0]).screen}
        data-portrait={topicVisual(current[0]).portrait}
      >
        <Image
          src={topicVisual(current[0]).src}
          alt={current[en ? 2 : 3]}
          width={1440}
          height={900}
          sizes="(max-width:800px) 90vw, 46vw"
        />
        <span>{current[en ? 2 : 3]} ↗</span>
      </Link>
    </article>
  )
}
