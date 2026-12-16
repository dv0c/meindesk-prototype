"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useDeferredValue, useMemo, useTransition, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react"
import type { StudioArticleListItem } from "../../lib/studio-articles"
import { STUDIO_SEO } from "../../data/studio-seo-pages"
import { StudioPageShell } from "../StudioPageShell"
import { LandingBand, LandingHero } from "./StudioLandingSections"
import { sanitizeArticleHtml } from "@/lib/security/sanitize-article-html"

const PAGE_SIZE = 9

function formatDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("el-GR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

export function ArticlesHubView({
  articles,
}: {
  articles: StudioArticleListItem[]
}) {
  const ui = STUDIO_SEO.el.ui
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  const q = searchParams.get("q")?.trim() || ""
  const category = searchParams.get("category")?.trim() || ""
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1)
  const deferredQ = useDeferredValue(q)

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const article of articles) {
      for (const raw of article.categories) {
        const cat = raw.trim()
        if (!cat) continue
        counts.set(cat, (counts.get(cat) || 0) + 1)
      }
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "el"))
  }, [articles])

  const popularCategories = categories.slice(0, 6)

  const filtered = useMemo(() => {
    const needle = normalize(deferredQ)
    return articles.filter((article) => {
      if (category && !article.categories.some((c) => c === category)) {
        return false
      }
      if (!needle) return true
      const hay = normalize(
        [article.title, article.brief, article.categories.join(" "), article.slug].join(
          " "
        )
      )
      return hay.includes(needle)
    })
  }, [articles, category, deferredQ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  function updateParams(next: {
    q?: string
    category?: string
    page?: number
  }) {
    const params = new URLSearchParams(searchParams.toString())
    const nextQ = next.q !== undefined ? next.q : q
    const nextCategory = next.category !== undefined ? next.category : category
    const nextPage = next.page !== undefined ? next.page : 1

    if (nextQ.trim()) params.set("q", nextQ.trim())
    else params.delete("q")

    if (nextCategory) params.set("category", nextCategory)
    else params.delete("category")

    if (nextPage > 1) params.set("page", String(nextPage))
    else params.delete("page")

    const qs = params.toString()
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    })
  }

  function onSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    updateParams({ q: String(form.get("q") || ""), page: 1 })
  }

  const hasFilters = Boolean(q || category)

  return (
    <StudioPageShell>
      {() => (
        <>
          <LandingHero
            ui={ui}
            eyebrow="BLOG · SEO"
            heading="Άρθρα & οδηγοί"
            support="Πρακτικά άρθρα για ιστοσελίδες, τοπικό SEO, e-shop και ψηφιακή παρουσία επιχειρήσεων στην Ελλάδα."
            primaryHref="/start"
            primaryLabel="Ξεκινήστε brief"
            secondaryHref="/kataskevi-istoselidas"
            secondaryLabel="Περιοχές"
            current="Άρθρα"
          />

          <LandingBand className="border-b border-[#DFDDD5] bg-white">
            {articles.length === 0 ? (
              <p className="max-w-xl text-[15px] leading-[1.7] text-[#6B6860]">
                Σύντομα θα δημοσιεύσουμε τα πρώτα άρθρα. Εν τω μεταξύ δείτε τις{" "}
                <Link href="/services" className="text-[#EA580C] hover:underline">
                  υπηρεσίες
                </Link>{" "}
                ή ξεκινήστε ένα brief.
              </p>
            ) : (
              <div className={pending ? "opacity-70 transition-opacity" : undefined}>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-end">
                  <form
                    onSubmit={onSearchSubmit}
                    className="flex items-stretch gap-2 lg:col-span-6"
                    role="search"
                  >
                    <label className="relative min-w-0 flex-1">
                      <span className="sr-only">Αναζήτηση άρθρων</span>
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A097]" />
                      <input
                        key={q}
                        name="q"
                        type="search"
                        defaultValue={q}
                        placeholder="Αναζήτηση τίτλου, θέματος…"
                        className="w-full border border-[#DFDDD5] bg-[#F6F5F1] py-3 pl-10 pr-3 text-[14px] text-[#121211] outline-none transition-colors placeholder:text-[#A3A097] focus:border-[#EA580C]"
                      />
                    </label>
                    <button
                      type="submit"
                      className="shrink-0 bg-[#121211] px-4 py-3 text-[13px] font-medium text-white transition-colors hover:bg-[#EA580C]"
                    >
                      Αναζήτηση
                    </button>
                  </form>

                  {categories.length > 0 ? (
                    <label className="block lg:col-span-4">
                      <span className="mb-1.5 block studio-mono text-[11px] uppercase tracking-[0.12em] text-[#7D7A72]">
                        Κατηγορία
                      </span>
                      <select
                        value={category}
                        onChange={(e) =>
                          updateParams({ category: e.target.value, page: 1 })
                        }
                        className="w-full cursor-pointer appearance-none border border-[#DFDDD5] bg-[#F6F5F1] px-3 py-3 text-[14px] text-[#121211] outline-none transition-colors focus:border-[#EA580C]"
                      >
                        <option value="">Όλες οι κατηγορίες</option>
                        {categories.map((cat) => (
                          <option key={cat.name} value={cat.name}>
                            {cat.name} ({cat.count})
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}

                  <div className="flex items-center justify-between gap-3 lg:col-span-2 lg:justify-end lg:pb-3">
                    <p className="studio-mono text-[12px] text-[#7D7A72]">
                      {filtered.length}/{articles.length}
                    </p>
                    {hasFilters ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateParams({ q: "", category: "", page: 1 })
                        }
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6B6860] hover:text-[#EA580C]"
                      >
                        <X className="h-3.5 w-3.5" />
                        Καθαρισμός
                      </button>
                    ) : null}
                  </div>
                </div>

                {popularCategories.length > 0 ? (
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="studio-mono text-[11px] uppercase tracking-[0.12em] text-[#A3A097]">
                      Δημοφιλή
                    </span>
                    <FilterChip
                      active={!category}
                      onClick={() => updateParams({ category: "", page: 1 })}
                    >
                      Όλα
                    </FilterChip>
                    {popularCategories.map((cat) => (
                      <FilterChip
                        key={cat.name}
                        active={category === cat.name}
                        onClick={() =>
                          updateParams({
                            category: category === cat.name ? "" : cat.name,
                            page: 1,
                          })
                        }
                      >
                        {cat.name}
                      </FilterChip>
                    ))}
                  </div>
                ) : null}

                {pageItems.length === 0 ? (
                  <p className="mt-10 max-w-xl text-[15px] leading-[1.7] text-[#6B6860]">
                    Δεν βρέθηκαν άρθρα με αυτά τα κριτήρια. Δοκιμάστε άλλη
                    αναζήτηση ή καθαρίστε τα φίλτρα.
                  </p>
                ) : (
                  <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {pageItems.map((article) => (
                      <li key={article.slug}>
                        <ArticleCard
                          article={article}
                          onCategoryClick={(cat) =>
                            updateParams({ category: cat, page: 1 })
                          }
                        />
                      </li>
                    ))}
                  </ul>
                )}

                {totalPages > 1 ? (
                  <nav
                    className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEAE3] pt-8"
                    aria-label="Σελιδοποίηση άρθρων"
                  >
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => updateParams({ page: safePage - 1 })}
                      className="inline-flex items-center gap-2 border border-[#DFDDD5] px-4 py-2.5 text-[13px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Προηγούμενα
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => updateParams({ page: n })}
                            aria-current={n === safePage ? "page" : undefined}
                            className={`min-w-9 px-2.5 py-2 text-[13px] font-medium transition-colors ${
                              n === safePage
                                ? "bg-[#121211] text-white"
                                : "border border-[#DFDDD5] text-[#53514B] hover:border-[#EA580C] hover:text-[#EA580C]"
                            }`}
                          >
                            {n}
                          </button>
                        )
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => updateParams({ page: safePage + 1 })}
                      className="inline-flex items-center gap-2 border border-[#DFDDD5] px-4 py-2.5 text-[13px] font-medium text-[#121211] transition-colors hover:border-[#EA580C] hover:text-[#EA580C] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Επόμενα
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </nav>
                ) : null}
              </div>
            )}
          </LandingBand>
        </>
      )}
    </StudioPageShell>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-3 py-1.5 text-[12px] font-medium transition-colors ${
        active
          ? "border-[#121211] bg-[#121211] text-white"
          : "border-[#DFDDD5] bg-[#F6F5F1] text-[#53514B] hover:border-[#EA580C] hover:text-[#EA580C]"
      }`}
    >
      {children}
    </button>
  )
}

export function ArticleDetailView({
  article,
}: {
  article: {
    slug: string
    title: string
    brief: string
    bodyHtml: string
    coverImage: string | null
    categories: string[]
    publishedAt: Date | string
  }
}) {
  const ui = STUDIO_SEO.el.ui
  const safeHtml = sanitizeArticleHtml(article.bodyHtml)

  return (
    <StudioPageShell>
      {() => (
        <>
          <LandingHero
            ui={ui}
            eyebrow={
              article.categories[0]
                ? `ΑΡΘΡΟ · ${article.categories[0].toUpperCase()}`
                : "ΑΡΘΡΟ"
            }
            heading={article.title}
            support={article.brief}
            primaryHref="/start"
            primaryLabel="Ξεκινήστε brief"
            secondaryHref="/articles"
            secondaryLabel="Όλα τα άρθρα"
            hubHref="/articles"
            hubLabel="Άρθρα"
            current={article.title}
            tone="dark"
          />

          <LandingBand className="border-b border-[#DFDDD5] bg-white">
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#7D7A72]">
                <time dateTime={new Date(article.publishedAt).toISOString()}>
                  {formatDate(article.publishedAt)}
                </time>
                {article.categories.map((cat) => (
                  <Link
                    key={cat}
                    href={`/articles?category=${encodeURIComponent(cat)}`}
                    className="border border-[#DFDDD5] px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-[#6B6860] transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
                  >
                    {cat}
                  </Link>
                ))}
              </div>

              <div className="relative mt-8 aspect-[16/9] overflow-hidden border border-[#DFDDD5] bg-[#EAE8E1]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.coverImage || "/studio/hero-bg.jpg"}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <article
                className="studio-article-prose mt-10 text-[16px] leading-[1.8] text-[#53514B] [&_a]:text-[#EA580C] [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-[1.5rem] [&_h2]:font-semibold [&_h2]:text-[#121211] [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-[1.2rem] [&_h3]:font-semibold [&_h3]:text-[#121211] [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />

              <div className="mt-14 border-t border-[#ECEAE3] pt-8">
                <Link
                  href="/articles"
                  className="inline-flex items-center gap-2 text-[14px] font-medium text-[#121211] hover:text-[#EA580C]"
                >
                  ← Όλα τα άρθρα
                </Link>
              </div>
            </div>
          </LandingBand>

          <LandingBand className="border-b-0 bg-[#0c0b0a] text-[#F6F5F1]">
            <div className="max-w-2xl">
              <h2 className="studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em]">
                Θέλετε ιστοσελίδα με αποτέλεσμα;
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#C6C3B8]">
                Από brief μέχρι launch — σταθερή τιμή στο scope και τεχνικό SEO.
              </p>
              <Link
                href="/start"
                className="mt-8 inline-flex items-center gap-2 bg-[#EA580C] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#C2410C]"
              >
                Ξεκινήστε brief
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </LandingBand>
        </>
      )}
    </StudioPageShell>
  )
}

function ArticleCard({
  article,
  onCategoryClick,
}: {
  article: StudioArticleListItem
  onCategoryClick?: (category: string) => void
}) {
  return (
    <article className="group flex h-full flex-col border border-[#DFDDD5] bg-[#F6F5F1] transition-colors hover:border-[#EA580C]">
      <Link href={`/articles/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE8E1]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.coverImage || "/studio/hero-bg.jpg"}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          {article.categories.slice(0, 2).map((cat) =>
            onCategoryClick ? (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryClick(cat)}
                className="studio-mono text-[10px] uppercase tracking-[0.12em] text-[#7D7A72] hover:text-[#EA580C]"
              >
                {cat}
              </button>
            ) : (
              <span
                key={cat}
                className="studio-mono text-[10px] uppercase tracking-[0.12em] text-[#7D7A72]"
              >
                {cat}
              </span>
            )
          )}
        </div>
        <Link href={`/articles/${article.slug}`} className="mt-2 block flex-1">
          <h2 className="text-[17px] font-semibold tracking-tight text-[#121211] group-hover:text-[#EA580C]">
            {article.title}
          </h2>
          <p className="mt-2 text-[13.5px] leading-[1.65] text-[#6B6860]">
            {article.brief}
          </p>
          <time
            dateTime={new Date(article.publishedAt).toISOString()}
            className="mt-3 block studio-mono text-[11px] text-[#A3A097]"
          >
            {formatDate(article.publishedAt)}
          </time>
        </Link>
        <Link
          href={`/articles/${article.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EA580C]"
        >
          Διαβάστε
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
