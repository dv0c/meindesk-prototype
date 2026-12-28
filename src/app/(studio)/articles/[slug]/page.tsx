import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArticleDetailView } from "../../components/pages/StudioArticlesViews"
import {
  getPublishedAlternateSlug,
  getPublishedStudioArticle,
  listPublishedStudioArticles,
} from "../../lib/studio-articles"
import { STUDIO_HERO_OG, STUDIO_SITE_URL, studioPageMeta } from "../../lib/studio-seo-meta"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const revalidate = 60

export async function generateStaticParams() {
  // Older articles are generated on first request and keep the same ISR interval.
  const articles = await listPublishedStudioArticles(12)
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = await getPublishedStudioArticle(slug)
  if (!article) return {}
  return studioPageMeta({
    title: `${article.title} | MEINDESK Studio`,
    description: article.brief,
    path: `/articles/${article.slug}`,
    absoluteTitle: true,
    image: article.coverImage || undefined,
    imageAlt: article.title,
    keywords: [
      article.title,
      ...article.categories,
      "MEINDESK Studio",
      "web design",
      "SEO",
    ],
  })
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = await getPublishedStudioArticle(slug)
  if (!article) notFound()

  const [all, alternateSlug] = await Promise.all([
    listPublishedStudioArticles(80),
    getPublishedAlternateSlug(article.slug, article.locale),
  ])
  const others = all.filter(
    (a) => a.slug !== article.slug && a.locale === article.locale
  )
  const sameCategory = others.filter((a) =>
    a.categories.some((c) => article.categories.includes(c))
  )
  const related = (sameCategory.length > 0 ? sameCategory : others).slice(0, 3)

  const url = `${STUDIO_SITE_URL}/articles/${article.slug}`
  const inLanguage = article.locale === "en" ? "en-US" : "el-GR"
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: article.title,
        description: article.brief,
        image: article.coverImage || STUDIO_HERO_OG,
        datePublished: article.publishedAt.toISOString(),
        dateModified: article.updatedAt.toISOString(),
        author: {
          "@type": "Organization",
          name: "MEINDESK Studio",
          url: STUDIO_SITE_URL,
        },
        publisher: {
          "@type": "Organization",
          name: "MEINDESK Studio",
          url: STUDIO_SITE_URL,
          logo: {
            "@type": "ImageObject",
            url: `${STUDIO_SITE_URL}/studio/logo-light.svg`,
          },
        },
        mainEntityOfPage: url,
        articleSection: article.categories,
        inLanguage,
        url,
        ...(alternateSlug
          ? {
              workTranslation: {
                "@type": "Article",
                url: `${STUDIO_SITE_URL}/articles/${alternateSlug}`,
                inLanguage: article.locale === "en" ? "el-GR" : "en-US",
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Αρχική",
            item: `${STUDIO_SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Άρθρα",
            item: `${STUDIO_SITE_URL}/articles`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: url,
          },
        ],
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ArticleDetailView
        article={{
          slug: article.slug,
          title: article.title,
          brief: article.brief,
          bodyHtml: article.bodyHtml,
          coverImage: article.coverImage,
          categories: article.categories,
          publishedAt: article.publishedAt,
          locale: article.locale,
        }}
        related={related}
        alternateSlug={alternateSlug}
      />
    </>
  )
}
