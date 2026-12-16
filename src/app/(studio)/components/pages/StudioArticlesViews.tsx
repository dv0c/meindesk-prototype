"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioArticleListItem } from "../../lib/studio-articles"
import { STUDIO_SEO } from "../../data/studio-seo-pages"
import { StudioPageShell } from "../StudioPageShell"
import { LandingBand, LandingHero } from "./StudioLandingSections"
import { sanitizeArticleHtml } from "@/lib/security/sanitize-article-html"

function formatDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("el-GR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function ArticlesHubView({
  articles,
}: {
  articles: StudioArticleListItem[]
}) {
  const ui = STUDIO_SEO.el.ui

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
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <ArticleCard article={article} />
                  </li>
                ))}
              </ul>
            )}
          </LandingBand>
        </>
      )}
    </StudioPageShell>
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
                  <span
                    key={cat}
                    className="border border-[#DFDDD5] px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-[#6B6860]"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {article.coverImage ? (
                <div className="relative mt-8 aspect-[16/9] overflow-hidden border border-[#DFDDD5] bg-[#EAE8E1]">
                  {/* External AI covers — next/image needs remotePatterns; use img for arbitrary HTTPS */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}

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

function ArticleCard({ article }: { article: StudioArticleListItem }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex h-full flex-col border border-[#DFDDD5] bg-[#F6F5F1] transition-colors hover:border-[#EA580C]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE8E1]">
        {article.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImage}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-end bg-[radial-gradient(ellipse_at_20%_0%,rgba(234,88,12,0.18),transparent_50%)] p-5">
            <span className="studio-mono text-[11px] uppercase tracking-[0.16em] text-[#EA580C]">
              MEINDESK
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          {article.categories.slice(0, 2).map((cat) => (
            <span
              key={cat}
              className="studio-mono text-[10px] uppercase tracking-[0.12em] text-[#7D7A72]"
            >
              {cat}
            </span>
          ))}
        </div>
        <h2 className="mt-2 text-[17px] font-semibold tracking-tight text-[#121211] group-hover:text-[#EA580C]">
          {article.title}
        </h2>
        <p className="mt-2 flex-1 text-[13.5px] leading-[1.65] text-[#6B6860]">
          {article.brief}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EA580C]">
          Διαβάστε
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  )
}
