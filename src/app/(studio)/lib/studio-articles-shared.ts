export type StudioArticleLocale = "el" | "en"

export type StudioArticleListItem = {
  slug: string
  title: string
  brief: string
  coverImage: string | null
  categories: string[]
  locale: StudioArticleLocale
  publishedAt: Date
}

export function normalizeStudioArticleLocale(
  value: string | null | undefined
): StudioArticleLocale {
  return value === "en" ? "en" : "el"
}

/** Shared key for EL/EN pairs (`foo` ↔ `foo-en`). */
export function studioArticlePairKey(slug: string): string {
  return slug.replace(/-en$/i, "")
}

/**
 * Expected slug for the other language of a pair.
 * Convention: English posts use `${greekSlug}-en`.
 */
export function studioArticlePairedSlug(
  slug: string,
  targetLocale: StudioArticleLocale
): string {
  const base = studioArticlePairKey(slug)
  return targetLocale === "en" ? `${base}-en` : base
}

/**
 * Prefer articles in `locale`. If none exist for English, fall back to Greek/all
 * so the EN UI is never empty while EN content is still being published.
 */
export function pickArticlesForLocale<T extends { locale?: string | null }>(
  articles: T[],
  locale: StudioArticleLocale
): T[] {
  const preferred = articles.filter(
    (a) => normalizeStudioArticleLocale(a.locale) === locale
  )
  if (preferred.length > 0) return preferred
  if (locale === "en") return articles
  return articles.filter(
    (a) => normalizeStudioArticleLocale(a.locale) === "el"
  )
}
