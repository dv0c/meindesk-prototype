import "server-only"

import { db } from "@/lib/db"
import {
  normalizeStudioArticleLocale,
  type StudioArticleListItem,
} from "./studio-articles-shared"

export type {
  StudioArticleLocale,
  StudioArticleListItem,
} from "./studio-articles-shared"
export {
  normalizeStudioArticleLocale,
  pickArticlesForLocale,
} from "./studio-articles-shared"

export async function listPublishedStudioArticles(
  take = 100
): Promise<StudioArticleListItem[]> {
  try {
    const rows = await db.studioArticle.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      take,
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
