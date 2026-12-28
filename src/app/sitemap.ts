import { origin, staticMarketingPaths, languages } from "./prototype/seo"
import { topics, topicUrl } from "./prototype/topics"
import { stories, storyUrl } from "./prototype/blog/stories"
import { STUDIO_CONTENT } from "@/app/(studio)/data/studio-content"
import { MetadataRoute } from "next"
import { db } from "@/lib/db"
import { LOCATION_SLUGS } from "@/app/(studio)/data/studio-locations"
import { DEMO_SLUGS, PACKAGE_SLUGS, SERVICE_SLUGS, WORK_SLUGS } from "@/app/(studio)/data/studio-seo-pages"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = origin
  const showcase = STUDIO_CONTENT.el
  const productPaths = [
    ...staticMarketingPaths,
    ...topics.map((t) => topicUrl(t[0], false)),
    ...stories.map((t) => storyUrl(t.slug, false)),
    "/prototype/showcase-sites",
    ...[...showcase.workSection.items, ...showcase.demosSection.items].map(
      (t) => "/prototype/showcase-sites/" + t.id,
    ),
  ]
  const productEntries: MetadataRoute.Sitemap = productPaths.flatMap((path) => {
    const variants = languages(path)
    return [variants.el, variants.en].map((url) => ({ url, alternates: { languages: variants } }))
  })

  const studioHubs = [
    "",
    "/start",
    "/contact",
    "/services",
    "/packages",
    "/process",
    "/work",
    "/demos",
    "/faq",
    "/hosting",
    "/kataskevi-istoselidas",
    "/articles",
    "/cookies",
    "/terms",
  ]

  const studioLeaves = [
    ...SERVICE_SLUGS.map((slug) => `/services/${slug}`),
    ...PACKAGE_SLUGS.map((slug) => `/packages/${slug}`),
    ...DEMO_SLUGS.map((slug) => `/demos/${slug}`),
    ...WORK_SLUGS.map((slug) => `/work/${slug}`),
    ...LOCATION_SLUGS.map((slug) => `/kataskevi-istoselidas/${slug}`),
  ]

  const studioRoutes = [...studioHubs, ...studioLeaves]

  const studioEntries: MetadataRoute.Sitemap = studioRoutes.map((route) => ({
    url: `${baseUrl}${route}`,

    changeFrequency: route === "" || route === "/articles" ? "weekly" : "monthly",
    priority:
      route === ""
        ? 1
        : route.startsWith("/kataskevi-istoselidas/")
          ? 0.92
          : route.startsWith("/services/") || route.startsWith("/packages/")
            ? 0.85
            : route.startsWith("/demos/") || route.startsWith("/work/")
              ? 0.8
              : route === "/kataskevi-istoselidas" || route === "/articles"
                ? 0.9
                : 0.75,
  }))

  let articleEntries: MetadataRoute.Sitemap = []
  try {
    const articles = await db.studioArticle.findMany({
      where: { status: "published" },
      select: { slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 500,
    })
    articleEntries = articles.map((article) => ({
      url: `${baseUrl}/articles/${article.slug}`,
      lastModified: article.updatedAt || article.publishedAt,
      changeFrequency: "weekly" as const,
      priority: 0.86,
    }))
  } catch {
    /* StudioArticle collection may be empty / unavailable at build */
  }

  // Legacy / product marketing routes (prototype)
  const legacyRoutes = [
    "/pricing",
    "/product/blog-builder",
    "/product/cms",
    "/product/rss",
    "/features/editor",
    "/features/seo",
    "/features/analytics",
    "/features/themes",
  ]

  const legacyEntries: MetadataRoute.Sitemap = legacyRoutes.map((route) => ({
    url: `${baseUrl}${route}`,

    changeFrequency: "monthly",
    priority: 0.5,
  }))

  // Test tenants removed 2026-12-24: they return 500 and must not be indexed.
  const EXCLUDED_TENANT_SUBDOMAINS = [
    "mokiklil",
    "prototype",
    "tofagitoy",
    "greece-athens-travel",
    "awdawd",
    "tests",
    "efindly-ab8qw",
    "sophia-platanisioti-0oodu",
  ]
  let tenantEntries: MetadataRoute.Sitemap = []
  try {
    const sites = await db.site.findMany({
      where: {
        status: "active",
        subdomain: { notIn: EXCLUDED_TENANT_SUBDOMAINS },
      },
      select: { subdomain: true, updatedAt: true },
    })
    tenantEntries = sites.map((site) => ({
      url: `https://${site.subdomain}.meindesk.gr`,
      lastModified: site.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }))
  } catch {
    /* db may be unavailable at build time */
  }

  return [...studioEntries, ...articleEntries, ...legacyEntries, ...productEntries, ...tenantEntries]
}
