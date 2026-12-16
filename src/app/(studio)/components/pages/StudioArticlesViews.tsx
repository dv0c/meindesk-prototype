"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  useDeferredValue,
  useState,
  useTransition,
  ViewTransition,
  type FormEvent,
} from "react"
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react"
import {
  normalizeStudioArticleLocale,
  pickArticlesForLocale,
  studioArticlePairKey,
  type StudioArticleListItem,
} from "../../lib/studio-articles-shared"
import { STUDIO_BLOG_COPY } from "../../data/studio-blog-copy"
import type { StudioLang } from "../../data/studio-content"
import { StudioPageShell } from "../StudioPageShell"
import { StudioArticleReadingProgress } from "../StudioArticleReadingProgress"
import { sanitizeArticleHtml } from "@/lib/security/sanitize-article-html"

const PAGE_SIZE = 9

function formatDate(date: Date | string, lang: StudioLang) {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString(lang === "en" ? "en-GB" : "el-GR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function formatDateShort(date: Date | string, lang: StudioLang) {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString(lang === "en" ? "en-GB" : "el-GR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

function estimateReadingMinutes(htmlOrBrief: string) {
  const text = htmlOrBrief.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  const words = text ? text.split(" ").length : 0
  return Math.max(1, Math.ceil(words / 190))
}

export function ArticlesHubView({
  articles,
}: {
  articles: StudioArticleListItem[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()
  const [categoryQuery, setCategoryQuery] = useState("")

  const q = searchParams.get("q")?.trim() || ""
  const category = searchParams.get("category")?.trim() || ""
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1)
  const deferredQ = useDeferredValue(q)

  return (
    <StudioPageShell>
      {({ lang }) => {
        const t = STUDIO_BLOG_COPY[lang]
        const localized = pickArticlesForLocale(articles, lang)
        const showingFallback =
          lang === "en" &&
          articles.length > 0 &&
          !articles.some((a) => a.locale === "en")

        const categories = (() => {
          const counts = new Map<string, number>()
          for (const article of localized) {
            for (const raw of article.categories) {
              const cat = raw.trim()
              if (!cat) continue
              counts.set(cat, (counts.get(cat) || 0) + 1)
            }
          }
          return Array.from(counts.entries())
            .map(([name, count]) => ({ name, count }))
            .sort(
              (a, b) =>
                b.count - a.count ||
                a.name.localeCompare(b.name, lang === "en" ? "en" : "el")
            )
        })()

        const categoryNeedle = normalize(categoryQuery)
        const visibleCategories = categoryNeedle
          ? categories.filter((cat) => normalize(cat.name).includes(categoryNeedle))
          : categories

        const filtered = (() => {
          const needle = normalize(deferredQ)
          return localized.filter((article) => {
            if (category && !article.categories.some((c) => c === category)) {
              return false
            }
            if (!needle) return true
            const hay = normalize(
              [
                article.title,
                article.brief,
                article.categories.join(" "),
                article.slug,
              ].join(" ")
            )
            return hay.includes(needle)
          })
        })()

        const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
        const safePage = Math.min(page, totalPages)
        const pageItems = filtered.slice(
          (safePage - 1) * PAGE_SIZE,
          safePage * PAGE_SIZE
        )
        const featured =
          safePage === 1 && !q && !category && pageItems.length > 0
            ? pageItems[0]
            : null
        const gridItems = featured ? pageItems.slice(1) : pageItems
        const hasFilters = Boolean(q || category)

        function updateParams(next: {
          q?: string
          category?: string
          page?: number
        }) {
          const params = new URLSearchParams(searchParams.toString())
          const nextQ = next.q !== undefined ? next.q : q
          const nextCategory =
            next.category !== undefined ? next.category : category
          const nextPage = next.page !== undefined ? next.page : 1

          if (nextQ.trim()) params.set("q", nextQ.trim())
          else params.delete("q")

          if (nextCategory) params.set("category", nextCategory)
          else params.delete("category")

          if (nextPage > 1) params.set("page", String(nextPage))
          else params.delete("page")

          const qs = params.toString()
          startTransition(() => {
            router.replace(qs ? `${pathname}?${qs}` : pathname, {
              scroll: false,
            })
          })
        }

        function onSearchSubmit(e: FormEvent<HTMLFormElement>) {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          updateParams({ q: String(form.get("q") || ""), page: 1 })
        }

        return (
          <div className="studio-blog">
            <header className="border-b border-[#DFDDD5] bg-[#F6F5F1]">
              <div className="studio-container pt-28 pb-12 sm:pt-32 sm:pb-14">
                <nav className="studio-mono text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
                  <Link href="/" className="hover:text-[#EA580C]">
                    {t.home}
                  </Link>
                  <span className="mx-2 text-[#C6C3B8]">/</span>
                  <span className="text-[#121211]">{t.articles}</span>
                </nav>
                <p className="mt-6 studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
                  {t.eyebrow}
                </p>
                <h1 className="mt-3 max-w-3xl studio-display text-[clamp(2.4rem,6vw,4.25rem)] leading-[0.92] tracking-[-0.02em] text-[#121211]">
                  {t.heading}
                </h1>
                <p className="mt-4 max-w-2xl text-[16px] leading-[1.7] text-[#6B6860]">
                  {t.support}
                </p>
              </div>
            </header>

            <section className="border-b border-[#DFDDD5] bg-white">
              <div className="studio-container py-12 sm:py-16">
                {articles.length === 0 ? (
                  <p className="max-w-xl text-[15px] leading-[1.7] text-[#6B6860]">
                    {t.emptyBefore}
                    <Link
                      href="/services"
                      className="text-[#EA580C] hover:underline"
                    >
                      {t.emptyLink}
                    </Link>
                    {t.emptyAfter}
                  </p>
                ) : (
                  <div
                    className={`grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8 ${
                      pending ? "opacity-70 transition-opacity" : ""
                    }`}
                  >
                    <div className="lg:col-span-8 xl:col-span-9">
                      {showingFallback && t.enFallbackNote ? (
                        <p className="mb-6 border border-[#DFDDD5] bg-[#F6F5F1] px-3 py-2 text-[12.5px] text-[#6B6860]">
                          {t.enFallbackNote}
                        </p>
                      ) : null}

                      {featured ? (
                        <FeaturedArticleCard
                          article={featured}
                          lang={lang}
                          readLabel={t.readFeatured}
                          minLabel={t.minRead(
                            estimateReadingMinutes(featured.brief)
                          )}
                        />
                      ) : null}

                      {hasFilters ? (
                        <div
                          className={`mb-6 flex flex-wrap items-center gap-3 ${
                            featured ? "mt-10" : ""
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 bg-[#121211] px-3 py-1.5 text-[12px] font-medium text-white">
                            {category ? (
                              <span className="text-[#EA580C]">{category}</span>
                            ) : null}
                            {q ? (
                              <>
                                {category ? (
                                  <span className="text-white/35">·</span>
                                ) : null}
                                <span className="text-[#EA580C]">«{q}»</span>
                              </>
                            ) : null}
                            <button
                              type="button"
                              onClick={() =>
                                updateParams({ q: "", category: "", page: 1 })
                              }
                              className="rounded-full p-0.5 hover:bg-white/10"
                              aria-label={t.clear}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                          <p className="studio-mono text-[12px] text-[#7D7A72]">
                            {filtered.length}{" "}
                            {filtered.length === 1
                              ? t.resultsOne
                              : t.resultsMany}
                          </p>
                        </div>
                      ) : null}

                      {pageItems.length === 0 ? (
                        <p
                          className={`max-w-xl text-[15px] leading-[1.7] text-[#6B6860] ${
                            featured || hasFilters ? "" : ""
                          }`}
                        >
                          {t.noResults}
                        </p>
                      ) : (
                        <>
                          {gridItems.length > 0 ? (
                            <ul
                              className={`grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 ${
                                featured || hasFilters ? "mt-10" : ""
                              }`}
                            >
                              {gridItems.map((article) => (
                                <li key={article.slug}>
                                  <ArticleCard
                                    article={article}
                                    lang={lang}
                                    readLabel={t.read}
                                    minLabel={t.minRead(
                                      estimateReadingMinutes(article.brief)
                                    )}
                                  />
                                </li>
                              ))}
                            </ul>
                          ) : null}

                          {totalPages > 1 ? (
                            <nav
                              className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEAE3] pt-8"
                              aria-label={t.pagination}
                            >
                              <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() =>
                                  updateParams({ page: safePage - 1 })
                                }
                                className="inline-flex items-center gap-2 border border-[#DFDDD5] px-4 py-2.5 text-[13px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                {t.prev}
                              </button>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {Array.from(
                                  { length: totalPages },
                                  (_, i) => i + 1
                                ).map((n) => (
                                  <button
                                    key={n}
                                    type="button"
                                    onClick={() => updateParams({ page: n })}
                                    aria-current={
                                      n === safePage ? "page" : undefined
                                    }
                                    className={`min-w-9 px-2.5 py-2 text-[13px] font-medium transition-colors ${
                                      n === safePage
                                        ? "bg-[#121211] text-white"
                                        : "border border-[#DFDDD5] text-[#53514B] hover:border-[#EA580C] hover:text-[#EA580C]"
                                    }`}
                                  >
                                    {n}
                                  </button>
                                ))}
                              </div>

                              <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() =>
                                  updateParams({ page: safePage + 1 })
                                }
                                className="inline-flex items-center gap-2 border border-[#DFDDD5] px-4 py-2.5 text-[13px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {t.next}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </nav>
                          ) : null}
                        </>
                      )}
                    </div>

                    <aside className="lg:col-span-4 xl:col-span-3">
                      <div className="space-y-4 lg:sticky lg:top-28">
                        <form
                          onSubmit={onSearchSubmit}
                          className="border border-[#DFDDD5] bg-[#F6F5F1] p-3"
                          role="search"
                        >
                          <label className="relative block">
                            <span className="sr-only">{t.searchLabel}</span>
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A097]" />
                            <input
                              key={q}
                              name="q"
                              type="search"
                              defaultValue={q}
                              placeholder={t.searchPlaceholder}
                              className="w-full border border-[#DFDDD5] bg-white py-2 pl-8 pr-2 text-[13px] text-[#121211] outline-none transition-colors placeholder:text-[#A3A097] focus:border-[#EA580C]"
                            />
                          </label>
                          <button
                            type="submit"
                            className="mt-2 w-full bg-[#121211] px-3 py-2 text-[12px] font-medium text-white transition-colors hover:bg-[#EA580C]"
                          >
                            {t.searchSubmit}
                          </button>
                        </form>

                        {categories.length > 0 ? (
                          <div className="border border-[#DFDDD5] bg-[#F6F5F1] p-3">
                            <div className="flex items-center justify-between gap-2">
                              <p className="studio-mono text-[10px] uppercase tracking-[0.14em] text-[#7D7A72]">
                                {t.categories}
                              </p>
                              <span className="studio-mono text-[10px] text-[#A3A097]">
                                {categories.length}
                              </span>
                            </div>

                            {categories.length > 8 ? (
                              <label className="relative mt-2 block">
                                <span className="sr-only">
                                  {t.filterCategories}
                                </span>
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A097]" />
                                <input
                                  type="search"
                                  value={categoryQuery}
                                  onChange={(e) =>
                                    setCategoryQuery(e.target.value)
                                  }
                                  placeholder={t.filterCategories}
                                  className="w-full border border-[#DFDDD5] bg-white py-1.5 pl-8 pr-2 text-[12px] text-[#121211] outline-none placeholder:text-[#A3A097] focus:border-[#EA580C]"
                                />
                              </label>
                            ) : null}

                            <ul className="mt-2 max-h-[min(42vh,280px)] space-y-0.5 overflow-y-auto overscroll-contain pr-0.5">
                              <li>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateParams({ category: "", page: 1 })
                                  }
                                  className={`flex w-full items-center justify-between px-2 py-1.5 text-left text-[12.5px] transition-colors ${
                                    !category
                                      ? "bg-[#121211] font-medium text-white"
                                      : "text-[#53514B] hover:bg-white hover:text-[#EA580C]"
                                  }`}
                                >
                                  <span>{t.allCategories}</span>
                                  <span className="studio-mono text-[10px] opacity-70">
                                    {localized.length}
                                  </span>
                                </button>
                              </li>
                              {visibleCategories.length === 0 ? (
                                <li className="px-2 py-2 text-[12px] text-[#7D7A72]">
                                  {t.noCategoryMatch}
                                </li>
                              ) : (
                                visibleCategories.map((cat) => (
                                  <li key={cat.name}>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateParams({
                                          category:
                                            category === cat.name
                                              ? ""
                                              : cat.name,
                                          page: 1,
                                        })
                                      }
                                      title={cat.name}
                                      className={`flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-[12.5px] transition-colors ${
                                        category === cat.name
                                          ? "bg-[#121211] font-medium text-white"
                                          : "text-[#53514B] hover:bg-white hover:text-[#EA580C]"
                                      }`}
                                    >
                                      <span className="min-w-0 truncate">
                                        {cat.name}
                                      </span>
                                      <span className="studio-mono shrink-0 text-[10px] opacity-70">
                                        {cat.count}
                                      </span>
                                    </button>
                                  </li>
                                ))
                              )}
                            </ul>

                            {hasFilters ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setCategoryQuery("")
                                  updateParams({
                                    q: "",
                                    category: "",
                                    page: 1,
                                  })
                                }}
                                className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#6B6860] hover:text-[#EA580C]"
                              >
                                <X className="h-3 w-3" />
                                {t.clear}
                              </button>
                            ) : null}
                          </div>
                        ) : null}

                        <div className="border border-[#DFDDD5] bg-[#0c0b0a] p-4 text-[#F6F5F1]">
                          <p className="studio-mono text-[10px] uppercase tracking-[0.14em] text-[#EA580C]">
                            {t.ctaEyebrow}
                          </p>
                          <h2 className="mt-2 text-[1.05rem] font-semibold leading-snug tracking-tight">
                            {t.ctaHeading}
                          </h2>
                          <p className="mt-2 text-[12.5px] leading-[1.55] text-[#C6C3B8]">
                            {t.ctaSupport}
                          </p>
                          <Link
                            href="/start"
                            className="mt-3 inline-flex items-center gap-1.5 bg-[#EA580C] px-3 py-2 text-[12px] font-medium text-white transition-colors hover:bg-[#C2410C]"
                          >
                            {t.ctaButton}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </aside>
                  </div>
                )}
              </div>
            </section>
          </div>
        )
      }}
    </StudioPageShell>
  )
}

export function ArticleDetailView({
  article,
  related = [],
  alternateSlug = null,
}: {
  article: {
    slug: string
    title: string
    brief: string
    bodyHtml: string
    coverImage: string | null
    categories: string[]
    publishedAt: Date | string
    locale?: string
  }
  related?: StudioArticleListItem[]
  /** Published slug for the other language (`foo` ↔ `foo-en`). */
  alternateSlug?: string | null
}) {
  const router = useRouter()
  const articleLocale = normalizeStudioArticleLocale(article.locale)
  const pairKey = studioArticlePairKey(article.slug)
  const safeHtml = sanitizeArticleHtml(article.bodyHtml)
  const readingMins = estimateReadingMinutes(
    `${article.brief} ${article.bodyHtml}`
  )

  return (
    <StudioPageShell
      initialLang={articleLocale}
      onLangChange={(next) => {
        if (next === articleLocale) return
        if (alternateSlug) {
          router.push(`/articles/${alternateSlug}`)
        }
      }}
    >
      {({ lang }) => {
        const t = STUDIO_BLOG_COPY[lang]
        const relatedForLang = pickArticlesForLocale(related, lang).slice(0, 3)

        return (
          <>
            <StudioArticleReadingProgress />
            <article className="studio-blog border-b border-[#DFDDD5] bg-white">
              <div className="studio-container max-w-3xl pt-28 pb-6 sm:pt-32">
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-[#6B6860] transition-colors hover:text-[#EA580C]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t.backAll}
                </Link>

                <div className="mt-8 flex flex-wrap gap-2">
                  {article.categories.map((cat) => (
                    <Link
                      key={cat}
                      href={`/articles?category=${encodeURIComponent(cat)}`}
                      className="border border-[#EA580C]/40 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#EA580C] transition-colors hover:bg-[#EA580C] hover:text-white"
                    >
                      #{cat}
                    </Link>
                  ))}
                </div>

                <ViewTransition
                  name={`article-title-${pairKey}`}
                  share="morph"
                  default="none"
                >
                  <h1 className="mt-5 text-[clamp(1.85rem,4.5vw,3.15rem)] font-bold leading-[1.12] tracking-tight text-[#121211]">
                    {article.title}
                  </h1>
                </ViewTransition>

                {article.brief ? (
                  <p className="mt-4 text-[17px] leading-[1.65] text-[#6B6860]">
                    {article.brief}
                  </p>
                ) : null}

                <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#ECEAE3] pb-6 text-[13px] text-[#7D7A72]">
                  <time dateTime={new Date(article.publishedAt).toISOString()}>
                    {formatDate(article.publishedAt, lang)}
                  </time>
                  <span className="h-1 w-1 rounded-full bg-[#C6C3B8]" />
                  <span>{t.minReadLong(readingMins)}</span>
                  <span className="h-1 w-1 rounded-full bg-[#C6C3B8]" />
                  <span>MEINDESK Studio</span>
                </div>
              </div>

              <div className="studio-container max-w-4xl">
                <ViewTransition
                  name={`article-cover-${pairKey}`}
                  share="morph"
                  default="none"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#EAE8E1]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.coverImage || "/studio/hero-bg.jpg"}
                      alt={article.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </ViewTransition>
              </div>

              <div className="studio-container max-w-3xl py-10 sm:py-12">
                <div
                  className="studio-article-prose"
                  dangerouslySetInnerHTML={{ __html: safeHtml }}
                />

                <div className="mt-14 border-t border-[#ECEAE3] pt-8">
                  <Link
                    href="/articles"
                    className="inline-flex items-center gap-2 text-[14px] font-medium text-[#121211] hover:text-[#EA580C]"
                  >
                    {t.backList}
                  </Link>
                </div>
              </div>
            </article>

            {relatedForLang.length > 0 ? (
              <section className="border-b border-[#DFDDD5] bg-[#F6F5F1]">
                <div className="studio-container py-14 sm:py-16">
                  <h2 className="text-[1.5rem] font-semibold tracking-tight text-[#121211]">
                    {t.related}
                  </h2>
                  <ul className="mt-8 grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {relatedForLang.map((item) => (
                      <li key={item.slug}>
                        <ArticleCard
                          article={item}
                          lang={lang}
                          readLabel={t.read}
                          minLabel={t.minRead(
                            estimateReadingMinutes(item.brief)
                          )}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}

            <section className="border-b-0 bg-[#0c0b0a] text-[#F6F5F1]">
              <div className="studio-container py-16 sm:py-20">
                <div className="max-w-2xl">
                  <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em]">
                    {t.ctaHeading}
                  </h2>
                  <p className="mt-4 text-[15px] leading-[1.7] text-[#C6C3B8]">
                    {t.ctaSupport}
                  </p>
                  <Link
                    href="/start"
                    className="mt-8 inline-flex items-center gap-2 bg-[#EA580C] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#C2410C]"
                  >
                    {t.ctaButtonLong}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </section>
          </>
        )
      }}
    </StudioPageShell>
  )
}

function FeaturedArticleCard({
  article,
  lang,
  readLabel,
  minLabel,
}: {
  article: StudioArticleListItem
  lang: StudioLang
  readLabel: string
  minLabel: string
}) {
  const pairKey = studioArticlePairKey(article.slug)
  return (
    <article className="group">
      <Link
        href={`/articles/${article.slug}`}
        className="relative mb-5 block aspect-[16/9] overflow-hidden bg-[#EAE8E1] sm:aspect-[21/9]"
      >
        {article.categories[0] ? (
          <span className="absolute top-4 left-4 z-10 inline-block border border-white/10 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {article.categories[0]}
          </span>
        ) : null}
        <ViewTransition
          name={`article-cover-${pairKey}`}
          share="morph"
          default="none"
        >
          <div className="relative h-full w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage || "/studio/hero-bg.jpg"}
              alt=""
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
        </ViewTransition>
      </Link>

      <div className="flex items-center gap-2 text-[12px] font-medium text-[#7D7A72]">
        <time dateTime={new Date(article.publishedAt).toISOString()}>
          {formatDateShort(article.publishedAt, lang)}
        </time>
        <span className="h-1 w-1 rounded-full bg-[#C6C3B8]" />
        <span>{minLabel}</span>
      </div>

      <Link href={`/articles/${article.slug}`} className="mt-3 block">
        <ViewTransition
          name={`article-title-${pairKey}`}
          share="morph"
          default="none"
        >
          <h2 className="text-[clamp(1.45rem,3vw,2.1rem)] font-bold leading-snug tracking-tight text-[#121211] transition-colors group-hover:text-[#53514B]">
            {article.title}
          </h2>
        </ViewTransition>
      </Link>
      <p className="mt-3 max-w-3xl text-[15px] leading-[1.7] text-[#6B6860]">
        {article.brief}
      </p>
      <Link
        href={`/articles/${article.slug}`}
        className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#EA580C]"
      >
        {readLabel}
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </article>
  )
}

function ArticleCard({
  article,
  lang,
  readLabel,
  minLabel,
}: {
  article: StudioArticleListItem
  lang: StudioLang
  readLabel: string
  minLabel: string
}) {
  const pairKey = studioArticlePairKey(article.slug)
  return (
    <article className="group flex h-full flex-col bg-transparent">
      <Link
        href={`/articles/${article.slug}`}
        className="relative mb-5 block aspect-[4/3] overflow-hidden bg-[#EAE8E1]"
      >
        {article.categories[0] ? (
          <span className="absolute top-4 left-4 z-10 inline-block border border-white/10 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {article.categories[0]}
          </span>
        ) : null}
        <ViewTransition
          name={`article-cover-${pairKey}`}
          share="morph"
          default="none"
        >
          <div className="relative h-full w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage || "/studio/hero-bg.jpg"}
              alt=""
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </ViewTransition>
      </Link>

      <div className="flex grow flex-col">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#7D7A72]">
          <time dateTime={new Date(article.publishedAt).toISOString()}>
            {formatDateShort(article.publishedAt, lang)}
          </time>
          <span className="h-1 w-1 rounded-full bg-[#C6C3B8]" />
          <span>{minLabel}</span>
        </div>

        <Link href={`/articles/${article.slug}`} className="transition-colors">
          <ViewTransition
            name={`article-title-${pairKey}`}
            share="morph"
            default="none"
          >
            <h2 className="line-clamp-2 text-[1.15rem] font-bold leading-snug tracking-tight text-[#121211] transition-colors group-hover:text-[#53514B]">
              {article.title}
            </h2>
          </ViewTransition>
        </Link>

        <p className="mt-3 grow text-[14px] leading-relaxed text-[#6B6860] line-clamp-2">
          {article.brief}
        </p>

        <Link
          href={`/articles/${article.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#EA580C]"
        >
          {readLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
