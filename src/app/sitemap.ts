import { MetadataRoute } from "next"
import { db } from "@/lib/db"
import {
  DEMO_SLUGS,
  PACKAGE_SLUGS,
  SERVICE_SLUGS,
  WORK_SLUGS,
} from "@/app/(studio)/data/studio-seo-pages"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://meindesk.gr"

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
    "/privacy",
    "/cookies",
    "/terms",
  ]

  const studioLeaves = [
    ...SERVICE_SLUGS.map((slug) => `/services/${slug}`),
    ...PACKAGE_SLUGS.map((slug) => `/packages/${slug}`),
    ...DEMO_SLUGS.map((slug) => `/demos/${slug}`),
    ...WORK_SLUGS.map((slug) => `/work/${slug}`),
  ]

  const studioRoutes = [...studioHubs, ...studioLeaves]

  const studioEntries: MetadataRoute.Sitemap = studioRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority:
      route === ""
        ? 1
        : route.startsWith("/services/") || route.startsWith("/packages/")
          ? 0.85
          : route.startsWith("/demos/") || route.startsWith("/work/")
            ? 0.8
            : 0.75,
  }))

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
    "/resources/documentation",
    "/resources/api-reference",
    "/support/help-center",
    "/support/community",
  ]

  const legacyEntries: MetadataRoute.Sitemap = legacyRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.5,
  }))

  let tenantEntries: MetadataRoute.Sitemap = []
  try {
    const sites = await db.site.findMany({
      where: { status: "active" },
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

  return [...studioEntries, ...legacyEntries, ...tenantEntries]
}
