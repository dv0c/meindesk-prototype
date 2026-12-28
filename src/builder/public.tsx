import { AnalyticsTracker } from "@/components/AnalyticsTracker"
import { createAnalyticsIngestToken } from "@/lib/security/analytics-ingest-token"
import { cookies } from "next/headers"
import { arm, servingTests, studies } from "@/lib/analytics/experiments"
import { articleExcerpt } from "./blog"
import { cache } from "react"
import { notFound, redirect } from "next/navigation"
import { published } from "./repository"
import { layerPairs, pathOf, safeURL } from "./model"
import { Sheet } from "./view"
import { db } from "@/lib/db"
type Route = {
  params: Promise<{
    tenantId: string
    slug?: string
    rest?: string[]
    collectionSlug?: string
    itemSlug?: string
  }>
}
const resolve = cache(async (siteId: string, path: string) => {
  if (!/^[a-f0-9]{24}$/i.test(siteId)) notFound()
  const site = await db.site.findUnique({
    where: { id: siteId },
    select: { title: true, status: true, url: true, settings: true, description: true },
  })
  if (!site || site.status !== "active") notFound()
  const docs = await published(siteId)
  if (!docs) return { site }
  for (const d of Object.values(docs)) {
    delete d.data.file
    delete d.data.originalStatus
  }
  const page = Object.values(docs).find((x) => pathOf(x, docs) === path)
  if (!page) {
    const line = docs.site.data.redirects
      ?.split("\n")
      .map((l) => l.trim().split(/\s+/))
      .find(([from]) => from === path)
    if (
      line &&
      line[1] !== path &&
      safeURL(line[1]) &&
      Object.values(docs).some((d) => pathOf(d, docs) === line[1])
    )
      redirect(line[1])
    notFound()
  }
  return { site, docs, page }
})
async function read({ params }: Route) {
  const { tenantId, slug, rest, collectionSlug, itemSlug } = await params
  return {
    siteId: tenantId,
    ...(await resolve(
      tenantId,
      "/" +
        (collectionSlug ? ["c", collectionSlug, itemSlug] : [slug, ...(rest || [])])
          .filter(Boolean)
          .join("/"),
    )),
  }
}
export async function generateMetadata(route: Route) {
  const { page, site } = await read(route)
  if (!page) return { title: site.title, robots: "noindex" }
  const appearance = (
    site.settings as {
      appearance?: { indexable?: boolean; favicon?: string; social?: string }
    } | null
  )?.appearance
  const title = page.data.seo || page.title + " · " + site.title,
    description =
      page.data.description ||
      (page.kind === "article" ? articleExcerpt(page) : page.data.excerpt) ||
      site.description ||
      "",
    image = safeURL(page.data.social || page.data.cover || appearance?.social)
  return {
    title,
    description,
    ...(safeURL(site.url)?.startsWith("http") && URL.canParse(site.url)
      ? { metadataBase: new URL(site.url) }
      : {}),
    ...(safeURL(appearance?.favicon) ? { icons: { icon: appearance?.favicon } } : {}),
    ...(appearance?.indexable === false || page.data.noindex === "yes"
      ? { robots: "noindex" }
      : {}),
    openGraph: {
      title,
      description,
      images: image ? [image] : [],
      ...(page.kind === "article"
        ? {
            type: "article" as const,
            section: page.data.category,
            authors: page.data.author ? [page.data.author] : [],
          }
        : {}),
    },
    twitter: { title, description, images: image ? [image] : [] },
  }
}
export default async function PublicPage(route: Route) {
  const { siteId, page, docs, site } = await read(route)
  if (!docs || !page)
    return (
      <main style={{ padding: "10%" }}>
        <h1>{site.title}</h1>
        <p>This website has not been published yet.</p>
      </main>
    )
  const path = pathOf(page, docs)
  const tests = servingTests(studies(site.settings), path)
  let displayed: typeof page & { activeB?: string[] } = page
  let exposure
  if (tests.length) {
    const visitor = (await cookies()).get("_md_vid")?.value
    const seed = visitor || "v_" + crypto.randomUUID()
    const pairs = new Map(layerPairs(page).map(({ b }) => ["layer:" + b.id, b.id]))
    const activeB: string[] = []
    const experiments: Record<string, string> = {}
    for (const test of tests) {
      const target = test.steps[1]
      const layer = pairs.get(target)
      const alternate =
        target.startsWith("/") &&
        Object.values(docs).find((d) => d.kind === "page" && pathOf(d, docs) === target)
      if (!layer && !alternate) continue
      const variant = test.winner ?? arm(test, seed)
      if (!test.winner) experiments[test.id] = variant
      if (variant === "B") {
        if (layer) activeB.push(layer)
        else if (alternate) displayed = alternate
      }
    }
    if (activeB.length) displayed = { ...page, activeB }
    const [testId] = Object.keys(experiments)
    if (testId)
      exposure = {
        testId,
        variant: experiments[testId],
        experiments,
        seed: visitor ? undefined : seed,
      }
  }
  return (
    <>
      <Sheet siteId={siteId} docs={docs} page={displayed} />
      <AnalyticsTracker
        siteId={siteId}
        pagePath={path}
        exposure={exposure}
        ingestToken={createAnalyticsIngestToken(siteId)}
      />
    </>
  )
}
