"use client"

import Image from "next/image"
import Link from "next/link"
import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Bookmark, MessageCircle, Sparkles } from "lucide-react"
import type { StudioCopy, StudioLang } from "../../data/studio-content"
import {
  pickArticlesForLocale,
  type StudioArticleListItem,
} from "../../lib/studio-articles-shared"
import { STUDIO_INTRO_KEY } from "../StudioIntro"
import { StudioViewTransition } from "../StudioViewTransition"

interface HeroSectionProps {
  copy: StudioCopy
  lang: StudioLang
  articles?: StudioArticleListItem[]
}

const HERO_MEDIA = [
  {
    src: "/studio/hero-pill-1.jpg",
    alt: "",
  },
  {
    src: "/studio/hero-pill-2.jpg",
    alt: "",
  },
] as const

const TRUST_ICONS = {
  bookmark: Bookmark,
  message: MessageCircle,
  sparkles: Sparkles,
} as const

function Laurel({ mirror = false }: { mirror?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/studio/laurel.png"
      alt=""
      aria-hidden
      draggable={false}
      className={`h-[28px] w-auto sm:h-[30px] shrink-0 object-contain ${
        mirror ? "-scale-x-100" : ""
      }`}
    />
  )
}

function InlineMedia({
  src,
  alt,
  href,
  previewSrc,
  title,
  slug,
  reduceMotion,
}: {
  src: string
  alt: string
  href: string
  previewSrc: string
  title: string
  slug?: string
  reduceMotion: boolean
}) {
  const wrapRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  function onMove(e: ReactMouseEvent<HTMLSpanElement>) {
    if (reduceMotion) return
    const el = wrapRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setOffset({ x: -nx * 56, y: -ny * 40 })
  }

  const cover = (
    <div className="h-full w-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={previewSrc} alt="" className="h-full w-full object-cover" />
    </div>
  )

  const label = (
    <span className="studio-hero-pill-preview-label">{title}</span>
  )

  return (
    <span
      ref={wrapRef}
      className="studio-hero-pill-wrap relative mx-[0.22em] inline-flex align-middle"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => {
        setActive(false)
        setOffset({ x: 0, y: 0 })
      }}
      onMouseMove={onMove}
    >
      <span
        aria-hidden
        className={`studio-hero-pill-preview ${active ? "is-active" : ""}`}
        style={
          active && !reduceMotion
            ? {
                transform: `translate(-50%, -50%) translate3d(${offset.x}px, ${offset.y}px, 0) scale(1)`,
              }
            : undefined
        }
      >
        {slug ? (
          <StudioViewTransition name={`article-cover-${slug}`}>
            {cover}
          </StudioViewTransition>
        ) : (
          cover
        )}
        {slug ? (
          <StudioViewTransition name={`article-title-${slug}`}>
            {label}
          </StudioViewTransition>
        ) : (
          label
        )}
      </span>

      <Link
        href={href}
        data-inline-media
        aria-label={alt || title || undefined}
        className="studio-hero-pill group/pill relative z-[2] inline-flex h-[0.78em] w-[1.55em] cursor-pointer overflow-hidden rounded-[999px] border border-white/25 bg-[#1a1917] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          draggable={false}
        />
        <span aria-hidden className="studio-hero-pill-shine" />
      </Link>
    </span>
  )
}

function shouldSelfAnimate() {
  if (typeof window === "undefined") return false
  try {
    if (sessionStorage.getItem(STUDIO_INTRO_KEY)) return true
  } catch {
    return true
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true
  return false
}

export function HeroSection({
  copy,
  lang,
  articles = [],
}: HeroSectionProps) {
  const reduce = useReducedMotion()
  const [selfAnimate, setSelfAnimate] = useState(false)
  const isEl = lang === "el"
  const pillArticles = pickArticlesForLocale(articles, lang).slice(0, 2)
  const articlesLabel = isEl ? "Άρθρα" : "Articles"
  const pillLinks = [
    pillArticles[0]
      ? {
          href: `/articles/${pillArticles[0].slug}`,
          slug: pillArticles[0].slug,
          alt: pillArticles[0].title,
          title: pillArticles[0].title,
          previewSrc: pillArticles[0].coverImage || HERO_MEDIA[0].src,
        }
      : {
          href: "/articles",
          slug: undefined as string | undefined,
          alt: articlesLabel,
          title: articlesLabel,
          previewSrc: HERO_MEDIA[0].src,
        },
    pillArticles[1]
      ? {
          href: `/articles/${pillArticles[1].slug}`,
          slug: pillArticles[1].slug,
          alt: pillArticles[1].title,
          title: pillArticles[1].title,
          previewSrc: pillArticles[1].coverImage || HERO_MEDIA[1].src,
        }
      : {
          href: "/articles",
          slug: undefined as string | undefined,
          alt: articlesLabel,
          title: articlesLabel,
          previewSrc: HERO_MEDIA[1].src,
        },
  ]

  useLayoutEffect(() => {
    setSelfAnimate(shouldSelfAnimate())
  }, [])

  const entrance = selfAnimate && !reduce
  const item = (delay: number) =>
    entrance
      ? {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.7,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        }
      : {}

  const mediaItem = (delay: number) =>
    entrance
      ? {
          initial: { opacity: 0, scale: 0.84 },
          animate: { opacity: 1, scale: 1 },
          transition: {
            duration: 0.65,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        }
      : {}

  return (
    <section
      data-home-hero
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#0c0b0a] text-[#F6F5F1]"
    >
      <div
        data-hero-media
        className="absolute inset-0 origin-center will-change-transform"
      >
        <Image
          src="/studio/hero-bg.jpg"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-center scale-105"
          sizes="100vw"
        />
      </div>

      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-[#0c0b0a]/50 via-[#0c0b0a]/30 to-[#0c0b0a]/78"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,rgba(12,11,10,0.5)_72%,rgba(12,11,10,0.82)_100%)]"
      />

      <div
        data-hero-shell
        className="relative studio-container flex min-h-[100svh] flex-col pt-[7.5rem] pb-11 sm:pt-36 sm:pb-14"
      >
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <motion.div
            data-intro-item="badge"
            className="inline-flex items-center gap-2 sm:gap-2.5 text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] text-white"
            {...item(0.05)}
          >
            <Laurel />
            <span className="pt-0.5">{copy.hero.badge}</span>
            <Laurel mirror />
          </motion.div>

          <motion.h1
            data-intro-item="title"
            className={`mt-6 sm:mt-7 text-balance font-semibold text-white ${
              isEl
                ? "max-w-[22ch] sm:max-w-[28ch] xl:max-w-[30ch] text-[1.7rem] sm:text-[2.35rem] xl:text-[2.75rem] leading-[1.22] tracking-[-0.028em]"
                : "max-w-[18ch] sm:max-w-[22ch] xl:max-w-[24ch] text-[2.15rem] sm:text-[3.15rem] xl:text-[3.85rem] leading-[1.14] tracking-[-0.038em]"
            }`}
            {...item(0.14)}
          >
            {copy.hero.titleStart}
            <motion.span className="inline" {...mediaItem(0.32)}>
              <InlineMedia
                src={HERO_MEDIA[0].src}
                alt={pillLinks[0].alt}
                href={pillLinks[0].href}
                previewSrc={pillLinks[0].previewSrc}
                title={pillLinks[0].title}
                slug={pillLinks[0].slug}
                reduceMotion={!!reduce}
              />
            </motion.span>
            {copy.hero.titleMid}
            {copy.hero.titleEnd}
            <motion.span className="inline" {...mediaItem(0.44)}>
              <InlineMedia
                src={HERO_MEDIA[1].src}
                alt={pillLinks[1].alt}
                href={pillLinks[1].href}
                previewSrc={pillLinks[1].previewSrc}
                title={pillLinks[1].title}
                slug={pillLinks[1].slug}
                reduceMotion={!!reduce}
              />
            </motion.span>
          </motion.h1>

          <motion.p
            data-intro-item="description"
            className="mt-5 sm:mt-6 max-w-[52ch] sm:max-w-[58ch] text-[15px] sm:text-base leading-[1.58] tracking-[-0.01em] text-[#E1DED6]"
            {...item(0.26)}
          >
            {copy.hero.description}
          </motion.p>

          <motion.div
            data-intro-item="ctas"
            className="mt-7 flex w-full max-w-xs flex-col sm:max-w-none sm:flex-row items-center justify-center gap-2.5"
            {...item(0.38)}
          >
            <Link
              href="/start"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-[#C2410C] hover:bg-[#9A3412] text-white px-6 text-[14px] font-medium tracking-[-0.01em] transition-colors"
            >
              {copy.hero.primaryCta}
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#demos"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] border border-white/30 bg-transparent hover:border-white/55 hover:bg-white/[0.04] px-6 text-[14px] font-medium tracking-[-0.01em] text-[#F6F5F1] transition-colors"
            >
              {copy.hero.secondaryCta}
            </a>
            <a
              href="#prototype"
              className="inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-medium text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
            >
              {isEl ? "Γνωρίστε το Prototype" : "Explore Prototype"}
              <ArrowRight aria-hidden className="size-4 rotate-90" />
            </a>
          </motion.div>
        </div>

        <motion.div
          data-intro-item="trust"
          className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-y-2 text-[12.5px] sm:text-[13.5px] text-[#C8C5BC]"
          {...item(0.5)}
        >
          {copy.hero.trust.map((itemTrust, i) => {
            const Icon = TRUST_ICONS[itemTrust.icon]
            return (
              <div key={itemTrust.label} className="flex items-center">
                {i > 0 ? (
                  <span
                    aria-hidden
                    className="hidden sm:block sm:mx-5 h-3.5 w-px bg-white/18"
                  />
                ) : null}
                <span className="inline-flex items-center gap-2">
                  <Icon className="h-[15px] w-[15px] text-white/55" strokeWidth={1.6} />
                  <span className="font-medium tracking-[-0.012em]">
                    {itemTrust.label}
                  </span>
                </span>
              </div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
