/**
 * Muse Meta / AI ingest for MEINDESK Studio SEO blog.
 *
 * POST /api/studio/articles
 * Headers:
 *   Authorization: Bearer <STUDIO_ARTICLES_SECRET>
 *   (or x-studio-articles-secret: <STUDIO_ARTICLES_SECRET>)
 *
 * JSON body example:
 * {
 *   "title": "Website design in Amaliada",
 *   "brief": "How a clean site brings local customers.",
 *   "bodyHtml": "<p>…</p>",
 *   "categories": ["SEO", "Web Design"],
 *   "coverImage": "https://example.com/cover.jpg",
 *   "slug": "website-design-amaliada",
 *   "locale": "en",
 *   "status": "published"
 * }
 *
 * locale: "el" | "en" (default "el"). Write the full article in that language.
 *
 * Upserts by slug. Returns { ok, slug, url }. Unauthorized → 404.
 */
import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sanitizeArticleHtml } from "@/lib/security/sanitize-article-html"
import { verifyStudioArticlesSecret } from "@/lib/security/studio-articles-secret"
import { slugifyTitle } from "@/lib/slugify-title"

export const runtime = "nodejs"

const MAX_TITLE = 180
const MAX_BRIEF = 500
const MAX_BODY = 100_000
const MAX_SLUG = 120
const MAX_CATEGORIES = 8
const MAX_CATEGORY_LEN = 48
const MAX_COVER = 500

type ArticlePayload = {
  title?: unknown
  brief?: unknown
  bodyHtml?: unknown
  body?: unknown
  categories?: unknown
  coverImage?: unknown
  image?: unknown
  slug?: unknown
  status?: unknown
  locale?: unknown
  lang?: unknown
  language?: unknown
}

function resolveLocale(value: unknown): "el" | "en" {
  const raw =
    typeof value === "string" ? value.trim().toLowerCase() : ""
  if (raw === "en" || raw === "english" || raw.startsWith("en-")) return "en"
  return "el"
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLen)
}

function sanitizeCategories(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .map((v) => sanitizeText(v, MAX_CATEGORY_LEN))
    .filter(Boolean)
    .slice(0, MAX_CATEGORIES)
}

function sanitizeCoverUrl(value: unknown): string | null {
  const raw = sanitizeText(value, MAX_COVER)
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== "https:" && url.protocol !== "http:") return null
    return url.toString()
  } catch {
    return null
  }
}

function sanitizeSlug(value: unknown, fallbackTitle: string): string {
  const fromPayload = sanitizeText(value, MAX_SLUG)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  if (fromPayload.length >= 2) return fromPayload.slice(0, MAX_SLUG)
  const fromTitle = slugifyTitle(fallbackTitle).slice(0, MAX_SLUG)
  return fromTitle || `article-${Date.now().toString(36)}`
}

function resolveStatus(value: unknown): "draft" | "published" {
  return value === "draft" ? "draft" : "published"
}

function notFound() {
  return NextResponse.json({ error: "Not found" }, { status: 404 })
}

export async function POST(req: NextRequest) {
  if (!verifyStudioArticlesSecret(req)) return notFound()

  let payload: ArticlePayload
  try {
    payload = (await req.json()) as ArticlePayload
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const title = sanitizeText(payload.title, MAX_TITLE)
  const brief = sanitizeText(payload.brief, MAX_BRIEF)
  const rawBody =
    typeof payload.bodyHtml === "string"
      ? payload.bodyHtml
      : typeof payload.body === "string"
        ? payload.body
        : ""
  if (rawBody.length > MAX_BODY) {
    return NextResponse.json(
      { error: `bodyHtml exceeds ${MAX_BODY} characters` },
      { status: 400 }
    )
  }
  const bodyHtml = sanitizeArticleHtml(rawBody)
  const categories = sanitizeCategories(payload.categories)
  const coverImage =
    sanitizeCoverUrl(payload.coverImage) || sanitizeCoverUrl(payload.image)
  const status = resolveStatus(payload.status)
  const locale = resolveLocale(
    payload.locale ?? payload.lang ?? payload.language
  )

  if (!title || title.length < 3) {
    return NextResponse.json({ error: "title required" }, { status: 400 })
  }
  if (!brief || brief.length < 10) {
    return NextResponse.json({ error: "brief required" }, { status: 400 })
  }
  if (!bodyHtml || bodyHtml.replace(/<[^>]+>/g, "").trim().length < 40) {
    return NextResponse.json(
      { error: "bodyHtml required (meaningful content)" },
      { status: 400 }
    )
  }

  const slug = sanitizeSlug(payload.slug, title)
  const publishedAt = status === "published" ? new Date() : undefined

  try {
    const existing = await db.studioArticle.findUnique({ where: { slug } })

    const article = existing
      ? await db.studioArticle.update({
          where: { slug },
          data: {
            title,
            brief,
            bodyHtml,
            coverImage,
            categories,
            locale,
            status,
            ...(status === "published" && existing.status !== "published"
              ? { publishedAt: new Date() }
              : {}),
          },
        })
      : await db.studioArticle.create({
          data: {
            slug,
            title,
            brief,
            bodyHtml,
            coverImage,
            categories,
            locale,
            status,
            publishedAt: publishedAt ?? new Date(),
          },
        })

    return NextResponse.json({
      ok: true,
      slug: article.slug,
      url: `https://meindesk.gr/articles/${article.slug}`,
      status: article.status,
      locale: article.locale,
      updated: Boolean(existing),
    })
  } catch (error) {
    console.error("[studio/articles] upsert failed", error)
    const message =
      process.env.NODE_ENV !== "production" && error instanceof Error
        ? error.message
        : "Failed to save article"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifyStudioArticlesSecret(req)) return notFound()

  let raw: unknown = new URL(req.url).searchParams.get("slug")
  try {
    const body = (await req.json()) as { slug?: unknown }
    if (body.slug != null) raw = body.slug
  } catch {
    /* query param only */
  }

  const slug = sanitizeText(raw, MAX_SLUG)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")

  if (!slug || slug.length < 2) {
    return NextResponse.json({ error: "slug required" }, { status: 400 })
  }

  try {
    const existing = await db.studioArticle.findUnique({ where: { slug } })
    if (!existing) {
      return NextResponse.json({ ok: true, deleted: false, slug })
    }
    await db.studioArticle.delete({ where: { slug } })
    return NextResponse.json({ ok: true, deleted: true, slug })
  } catch (error) {
    console.error("[studio/articles] delete failed", error)
    return NextResponse.json({ error: "Failed to delete article" }, { status: 500 })
  }
}

export async function GET() {
  return notFound()
}
