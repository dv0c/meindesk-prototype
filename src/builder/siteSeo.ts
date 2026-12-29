import { walk, pathOf, type Doc, type Library } from "./model"
import { articleExcerpt } from "./blog"

export function imageUrl(value?: string) {
  if (!value || typeof value !== "string" || /[\s\\]/.test(value)) return ""
  if (/^\/(?!\/)/.test(value)) return value
  if (!value.startsWith("https://") || !URL.canParse(value)) return ""
  const url = new URL(value)
  return url.username || url.password ? "" : url.href
}
export function appearance(settings: unknown) {
  const a = settings as { appearance?: Record<string, unknown>; favicon?: string } | null
  const data = a?.appearance
  return {
    favicon: imageUrl(typeof data?.favicon === "string" ? data.favicon : a?.favicon),
    social: imageUrl(typeof data?.social === "string" ? data.social : ""),
    apple: imageUrl(typeof data?.apple === "string" ? data.apple : ""),
    indexable: data?.indexable !== false,
    titleFormat: typeof data?.titleFormat === "string" ? data.titleFormat : "",
    verification:
      typeof data?.verification === "string" && /^[\w-]{1,200}$/.test(data.verification)
        ? data.verification
        : "",
  }
}
export function allowIndex(page: Doc) {
  if (page.data.noindex === "yes") return false
  if (page.data.noindex === "no") return true
  return !(
    page.kind === "page" &&
    /^(cart|checkout)$/.test(page.slug) &&
    walk(page.nodes).some((b) => b.type === "Cart")
  )
}
export function canonicalPath(page: Doc, docs: Library) {
  const path = page.data.canonical
  return path && path.startsWith("/") && Object.values(docs).some((d) => pathOf(d, docs) === path)
    ? path
    : pathOf(page, docs)
}
export function indexablePaths(docs: Library) {
  return [
    ...new Set(
      Object.values(docs).flatMap((d) => {
        const path = pathOf(d, docs)
        if (
          !path ||
          path.startsWith("//") ||
          !allowIndex(d) ||
          d.data.sitemap === "no" ||
          (d.data.canonical && canonicalPath(d, docs) !== path) ||
          (d.kind === "item" && !docs[d.data.collection])
        )
          return []
        return [path]
      }),
    ),
  ].sort()
}
export function sitemapXml(origin: string, docs: Library | null, enabled: boolean) {
  const paths = docs && enabled ? indexablePaths(docs) : []
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths
      .map(
        (path) => "<url><loc>" + new URL(origin + path).href.replaceAll("&", "&amp;") + "</loc></url>",
      )
      .join("\n") +
    "\n</urlset>"
  )
}
export function robotsText(origin: string, enabled: boolean) {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin/",
    "Disallow: /dashboard/",
    "Disallow: /api/",
    "Allow: /api/studio/*/images/",
    enabled ? "Sitemap: " + origin + "/sitemap.xml" : "",
    "",
  ].join("\n")
}
export function pageSeo(
  site: { title: string; description: string | null; settings: unknown },
  page: Doc,
  docs: Library,
  origin: string,
) {
  const a = appearance(site.settings),
    data = page.data
  const url = origin + canonicalPath(page, docs)
  const title =
    data.seo ||
    data.seoTitle ||
    (a.titleFormat || "{page} · {site}").replace(/\{(page|site)\}/g, (_, k) =>
      k === "site" ? site.title : page.title,
    )
  const description =
    data.description ||
    (page.kind === "article" ? articleExcerpt(page) : data.excerpt) ||
    site.description ||
    ""
  const image = imageUrl(data.social) || imageUrl(data.cover) || a.social
  const images = image ? [new URL(image, origin).href] : []
  const social = {
    title: data.socialTitle || title,
    description: data.socialDescription || description,
    images,
  }
  const icon = a.favicon || "/favicon.ico"
  return {
    metadataBase: new URL(origin),
    keywords: [],
    authors: [{ name: data.author || site.title }],
    applicationName: site.title,
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    icons: { icon, shortcut: icon, apple: a.apple || icon },
    verification: a.verification ? { google: a.verification } : {},
    robots: {
      index: a.indexable && allowIndex(page),
      follow: data.nofollow !== "yes",
      "max-image-preview": "large" as const,
    },
    openGraph: {
      ...social,
      url,
      siteName: site.title,
      ...(page.kind === "article"
        ? { type: "article" as const, section: data.category, authors: data.author ? [data.author] : [] }
        : { type: "website" as const }),
    },
    twitter: {
      ...social,
      card: images.length ? ("summary_large_image" as const) : ("summary" as const),
    },
  }
}

export function searchReport(site: Parameters<typeof pageSeo>[0], docs: Library, origin: string) {
  const included = new Set(appearance(site.settings).indexable ? indexablePaths(docs) : [])
  const titles = new Map<string, number>()
  const rows = Object.values(docs).flatMap((page) => {
    const path = pathOf(page, docs)
    if (!path) return []
    const meta = pageSeo(site, page, docs, origin)
    const title = meta.title.absolute.trim()
    if (meta.robots.index) titles.set(title, (titles.get(title) || 0) + 1)
    const notes: string[] = []
    if (!meta.robots.index) notes.push("Noindex")
    else if (meta.alternates.canonical !== origin + path)
      notes.push("Canonical → " + canonicalPath(page, docs))
    else {
      if (!included.has(path)) notes.push("Excluded from sitemap")
      if (!meta.description.trim()) notes.push("Missing description")
      else if (!page.data.description && !page.data.excerpt && meta.description === site.description)
        notes.push("Uses site description")
      if (!meta.openGraph.images.length) notes.push("No sharing image")
    }
    return [{ path, title, notes, index: meta.robots.index }]
  })
  for (const row of rows)
    if (row.index && (titles.get(row.title) || 0) > 1) row.notes.push("Duplicate title")
  return { total: rows.length, included: included.size, rows: rows.filter((r) => r.notes.length) }
}

export function structuredData(page: Doc, docs: Library, seo: ReturnType<typeof pageSeo>) {
  const price = Number(page.data.price)
  const currency = docs.site?.data.currency || "EUR"
  return {
    "@context": "https://schema.org",
    "@type":
      page.kind === "article" ? "Article" : page.kind === "collection" ? "CollectionPage" : "WebPage",
    name: seo.title.absolute,
    url: seo.alternates.canonical,
    description: seo.description,
    image: seo.openGraph.images,
    isPartOf: { "@type": "WebSite", name: seo.openGraph.siteName, url: seo.metadataBase.href },
    ...(page.kind === "article"
      ? {
          headline: page.title,
          author: page.data.author ? { "@type": "Person", name: page.data.author } : undefined,
        }
      : {}),
    ...(page.kind === "product" && Number.isSafeInteger(price) && price > 0
      ? {
          mainEntity: {
            "@type": "Product",
            name: page.title,
            description: seo.description,
            image: seo.openGraph.images,
            offers: {
              "@type": "Offer",
              url: seo.alternates.canonical,
              price: (price / 100).toFixed(2),
              priceCurrency: /^[A-Z]{3}$/.test(currency) ? currency : "EUR",
            },
          },
        }
      : {}),
  }
}
