import { db } from "@/lib/db"

export type StudioArticleListItem = {
  slug: string
  title: string
  brief: string
  coverImage: string | null
  categories: string[]
  publishedAt: Date
}

export async function listPublishedStudioArticles(
  take = 100
): Promise<StudioArticleListItem[]> {
  try {
    return await db.studioArticle.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      take,
      select: {
        slug: true,
        title: true,
        brief: true,
        coverImage: true,
        categories: true,
        publishedAt: true,
      },
    })
  } catch {
    return []
  }
}

export async function getPublishedStudioArticle(slug: string) {
  try {
    return await db.studioArticle.findFirst({
      where: { slug, status: "published" },
    })
  } catch {
    return null
  }
}
