/**
 * Translate all Greek StudioArticle posts to English (locale: en)
 * and upsert with slug `${greekSlug}-en`.
 *
 * Usage: npx tsx scripts/translate-studio-articles-en.ts
 * Force re-translate: FORCE=1 npx tsx scripts/translate-studio-articles-en.ts
 */
import { prismaClient as db } from "../src/lib/prisma-client"
import { sanitizeArticleHtml } from "../src/lib/security/sanitize-article-html"

type SourceArticle = {
  id: string
  slug: string
  title: string
  brief: string
  bodyHtml: string
  categories: string[]
  coverImage: string | null
  locale: string
  publishedAt: Date
}

const CONCURRENCY = 1
const SKIP_EXISTING = process.env.FORCE !== "1"
/** Keep under URL length limits for the free gtx endpoint. */
const MAX_CHUNK = 900

function enSlug(greekSlug: string) {
  const base = greekSlug.replace(/-en$/i, "")
  return `${base}-en`.slice(0, 120)
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms))
}

function chunkPlain(text: string, max = MAX_CHUNK): string[] {
  if (text.length <= max) return [text]
  const chunks: string[] = []
  let remaining = text
  while (remaining.length > max) {
    let cut = remaining.lastIndexOf(" ", max)
    if (cut < max * 0.4) cut = remaining.lastIndexOf(">", max)
    if (cut < max * 0.4) cut = max
    chunks.push(remaining.slice(0, cut))
    remaining = remaining.slice(cut)
  }
  if (remaining) chunks.push(remaining)
  return chunks
}

async function translateOnce(text: string, attempt = 1): Promise<string> {
  if (!text.trim()) return text
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=el&tl=en&dt=t&q=" +
    encodeURIComponent(text)
  const res = await fetch(url)
  if (!res.ok) {
    if (attempt < 5) {
      await sleep(1000 * attempt)
      return translateOnce(text, attempt + 1)
    }
    throw new Error(`translate HTTP ${res.status}`)
  }
  const json = (await res.json()) as unknown
  if (!Array.isArray(json) || !Array.isArray(json[0])) {
    throw new Error("Unexpected translate payload")
  }
  return (json[0] as Array<[string]>).map((row) => row[0] || "").join("")
}

async function translateText(text: string): Promise<string> {
  const pieces = chunkPlain(text)
  const out: string[] = []
  for (const piece of pieces) {
    out.push(await translateOnce(piece))
    await sleep(80)
  }
  return out.join("")
}

/** Split HTML into chunks on block boundaries when too long. */
function chunkHtml(html: string): string[] {
  if (html.length <= MAX_CHUNK) return [html]
  const parts = html.split(
    /(?=<h[2-4]\b)|(?=<p\b)|(?=<ul\b)|(?=<ol\b)|(?=<li\b)|(?=<table\b)|(?=<tr\b)|(?=<blockquote\b)|(?=<div\b)/i
  )
  const chunks: string[] = []
  let buf = ""
  for (const part of parts) {
    if (!part) continue
    if (part.length > MAX_CHUNK) {
      if (buf) {
        chunks.push(buf)
        buf = ""
      }
      chunks.push(...chunkPlain(part))
      continue
    }
    if (buf.length + part.length > MAX_CHUNK && buf) {
      chunks.push(buf)
      buf = part
    } else {
      buf += part
    }
  }
  if (buf) chunks.push(buf)
  return chunks.length ? chunks : [html]
}

async function translateHtml(html: string): Promise<string> {
  const chunks = chunkHtml(html)
  const out: string[] = []
  for (const chunk of chunks) {
    out.push(await translateText(chunk))
    await sleep(100)
  }
  return sanitizeArticleHtml(out.join(""))
}

async function mapPool<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let i = 0
  async function worker() {
    while (i < items.length) {
      const idx = i++
      out[idx] = await fn(items[idx], idx)
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker())
  )
  return out
}

async function main() {
  const all = await db.studioArticle.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "asc" },
  })

  const greek = all.filter((a) => (a.locale || "el") !== "en") as SourceArticle[]
  const existingEn = new Set(
    all.filter((a) => a.locale === "en").map((a) => a.slug)
  )

  console.log(`Greek sources: ${greek.length}`)
  console.log(`Existing EN: ${existingEn.size}`)

  let ok = 0
  let skipped = 0
  let failed = 0

  await mapPool(greek, CONCURRENCY, async (article, index) => {
    const slug = enSlug(article.slug)
    if (SKIP_EXISTING && existingEn.has(slug)) {
      skipped++
      console.log(`[${index + 1}/${greek.length}] skip ${slug}`)
      return
    }

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        // Sequential to avoid gtx rate limits / 400s
        const title = await translateText(article.title)
        const brief = await translateText(article.brief)
        const cats: string[] = []
        for (const c of article.categories) {
          cats.push(await translateText(c))
        }
        const bodyHtml = await translateHtml(article.bodyHtml)

        if (bodyHtml.replace(/<[^>]+>/g, "").trim().length < 40) {
          throw new Error("Translated body too short")
        }

        const categories = cats
          .map((c) => c.trim().slice(0, 48))
          .filter(Boolean)
          .slice(0, 8)

        const data = {
          title: title.trim().slice(0, 180),
          brief: brief.trim().slice(0, 500),
          bodyHtml,
          categories: categories.length ? categories : article.categories,
          coverImage: article.coverImage,
          locale: "en" as const,
          status: "published" as const,
        }

        const existing = await db.studioArticle.findUnique({ where: { slug } })
        if (existing) {
          await db.studioArticle.update({ where: { slug }, data })
        } else {
          await db.studioArticle.create({
            data: {
              slug,
              ...data,
              publishedAt: article.publishedAt || new Date(),
            },
          })
        }

        if ((article.locale || "el") !== "el") {
          await db.studioArticle.update({
            where: { id: article.id },
            data: { locale: "el" },
          })
        }

        ok++
        console.log(`[${index + 1}/${greek.length}] ok ${slug}`)
        await sleep(200)
        return
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        console.warn(
          `[${index + 1}/${greek.length}] attempt ${attempt} fail ${slug}: ${msg}`
        )
        if (attempt < 3) await sleep(1200 * attempt)
        else failed++
      }
    }
  })

  // Backfill Greek locale on sources
  for (const article of greek) {
    if ((article.locale || "el") !== "el") {
      await db.studioArticle.update({
        where: { id: article.id },
        data: { locale: "el" },
      })
    }
  }

  // Any docs without locale → el (except already en)
  const noLocale = await db.studioArticle.findMany({
    select: { id: true, locale: true },
  })
  for (const row of noLocale) {
    if (row.locale !== "el" && row.locale !== "en") {
      await db.studioArticle.update({
        where: { id: row.id },
        data: { locale: "el" },
      })
    }
  }

  console.log(JSON.stringify({ ok, skipped, failed, totalGreek: greek.length }))
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
