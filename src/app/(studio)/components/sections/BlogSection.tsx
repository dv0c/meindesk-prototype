"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioLang } from "../../data/studio-content"
import {
  pickArticlesForLocale,
  type StudioArticleListItem,
} from "../../lib/studio-articles-shared"
import { StudioViewTransition } from "../StudioViewTransition"

export function BlogSection({
  lang,
  articles,
}: {
  lang: StudioLang
  articles: StudioArticleListItem[]
}) {
  const isEl = lang === "el"
  const ordered = pickArticlesForLocale(articles, lang)
  // Hero pills own VT names for the first two — avoid duplicate names on this page.
  const heroVtSlugs = new Set(ordered.slice(0, 2).map((a) => a.slug))
  const visible = ordered.slice(0, 3)
  if (!visible.length) return null

  return (
    <section className="border-b border-[#DFDDD5] bg-white">
      <div className="studio-container py-16 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
              {isEl ? "Άρθρα" : "Blog"}
            </p>
            <h2 className="mt-3 studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
              {isEl ? "Οδηγοί & insights" : "Guides & insights"}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#6B6860]">
              {isEl
                ? "Σύντομα άρθρα για ιστοσελίδες, SEO και ψηφιακή παρουσία."
                : "Short articles on websites, SEO, and digital presence."}
            </p>
          </div>
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#EA580C] hover:underline"
          >
            {isEl ? "Όλα τα άρθρα" : "All articles"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-x-7 gap-y-10 md:grid-cols-3">
          {visible.map((article) => {
            const useVt = !heroVtSlugs.has(article.slug)
            const cover = (
              <div className="relative h-full w-full overflow-hidden">
                {article.coverImage &&
                /^https?:\/\//i.test(article.coverImage) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={article.coverImage}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <Image
                    src={article.coverImage || "/studio/hero-bg.jpg"}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                )}
              </div>
            )
            const title = (
              <h3 className="line-clamp-2 text-[1.15rem] font-bold leading-snug tracking-tight text-[#121211] transition-colors group-hover:text-[#53514B]">
                {article.title}
              </h3>
            )

            return (
            <li key={article.slug}>
              <article className="group flex h-full flex-col">
                <Link
                  href={`/articles/${article.slug}`}
                  className="relative mb-5 block aspect-[4/3] overflow-hidden bg-[#EAE8E1]"
                >
                  {article.categories[0] ? (
                    <span className="absolute top-4 left-4 z-10 inline-block border border-white/10 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                      {article.categories[0]}
                    </span>
                  ) : null}
                  {useVt ? (
                    <StudioViewTransition name={`article-cover-${article.slug}`}>
                      {cover}
                    </StudioViewTransition>
                  ) : (
                    cover
                  )}
                </Link>
                <Link href={`/articles/${article.slug}`} className="block">
                  {useVt ? (
                    <StudioViewTransition name={`article-title-${article.slug}`}>
                      {title}
                    </StudioViewTransition>
                  ) : (
                    title
                  )}
                </Link>
                <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#6B6860] line-clamp-2">
                  {article.brief}
                </p>
                <Link
                  href={`/articles/${article.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#EA580C]"
                >
                  {isEl ? "Διαβάστε" : "Read"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
