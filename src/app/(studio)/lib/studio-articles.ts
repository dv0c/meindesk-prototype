import "server-only"

import { db } from "@/lib/db"
import {
  normalizeStudioArticleLocale,
  studioArticlePairedSlug,
  type StudioArticleLocale,
  type StudioArticleListItem,
} from "./studio-articles-shared"

export type {
  StudioArticleLocale,
  StudioArticleListItem,
} from "./studio-articles-shared"
export {
  normalizeStudioArticleLocale,
  pickArticlesForLocale,
  studioArticlePairKey,
  studioArticlePairedSlug,
} from "./studio-articles-shared"

export async function listPublishedStudioArticles(
  take?: number
): Promise<StudioArticleListItem[]> {
  try {
    const rows = await db.studioArticle.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      ...(typeof take === "number" && take > 0 ? { take } : {}),
      select: {
        slug: true,
        title: true,
        brief: true,
        coverImage: true,
        categories: true,
        locale: true,
        publishedAt: true,
      },
    })
    return rows.map((row) => ({
      ...row,
      locale: normalizeStudioArticleLocale(row.locale),
    }))
  } catch {
    return []
  }
}

export async function getPublishedStudioArticle(slug: string) {
  try {
    const row = await db.studioArticle.findFirst({
      where: { slug, status: "published" },
    })
    if (!row) return null
    return { ...row, locale: normalizeStudioArticleLocale(row.locale) }
  } catch {
    return null
  }
}

/** Published slug for the other language of this article, if it exists. */
export async function getPublishedAlternateSlug(
  slug: string,
  locale: StudioArticleLocale
): Promise<string | null> {
  const target: StudioArticleLocale = locale === "en" ? "el" : "en"
  const candidate = studioArticlePairedSlug(slug, target)
  if (!candidate || candidate === slug) return null
  try {
    const row = await db.studioArticle.findFirst({
      where: { slug: candidate, status: "published" },
      select: { slug: true },
    })
    return row?.slug ?? null
  } catch {
    return null
  }
}
