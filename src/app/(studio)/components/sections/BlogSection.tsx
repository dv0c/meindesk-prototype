"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioLang } from "../../data/studio-content"
import type { StudioArticleListItem } from "../../lib/studio-articles"

export function BlogSection({
  lang,
  articles,
}: {
  lang: StudioLang
  articles: StudioArticleListItem[]
}) {
  const isEl = lang === "el"
  if (!articles.length) return null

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

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <li key={article.slug}>
              <Link
                href={`/articles/${article.slug}`}
                className="group flex h-full flex-col overflow-hidden border border-[#DFDDD5] bg-[#F6F5F1] transition-colors hover:border-[#EA580C]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE8E1]">
                  {article.coverImage &&
                  /^https?:\/\//i.test(article.coverImage) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={article.coverImage}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <Image
                      src={article.coverImage || "/studio/hero-bg.jpg"}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  {article.categories[0] ? (
                    <span className="studio-mono text-[10px] uppercase tracking-[0.14em] text-[#7D7A72]">
                      {article.categories[0]}
                    </span>
                  ) : null}
                  <h3 className="mt-3 text-[16px] font-semibold tracking-tight text-[#121211] group-hover:text-[#EA580C]">
                    {article.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-[1.65] text-[#6B6860]">
                    {article.brief}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EA580C]">
                    {isEl ? "Διαβάστε" : "Read"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
