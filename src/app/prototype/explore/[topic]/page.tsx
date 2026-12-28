import { pageMetadata } from "../../seo"
import { topicVisual } from "../../topicVisual"
import { Pricing, Enterprise } from "../../Commercial"
import { Product } from "../../Product"
import { notFound } from "next/navigation"
import { MarketingHeader, MarketingFooter } from "../../Marketing"
import { topics, topicUrl } from "../../topics"
import s from "../../landing.module.css"

type Props = { params: Promise<{ topic: string }>; searchParams: Promise<{ lang?: string }> }
async function resolveTopic({ params, searchParams }: Props) {
  const { topic } = await params
  const entry = topics.find((item) => item[0] === topic)
  if (!entry) notFound()
  return { entry, en: (await searchParams).lang === "en" }
}
export async function generateMetadata(props: Props) {
  const { entry, en } = await resolveTopic(props)
  return pageMetadata({
    path: topicUrl(entry[0], false),
    en,
    title: entry[en ? 2 : 3] + " · " + entry[en ? 4 : 5],
    description: entry[en ? 6 : 7],
    image: topicVisual(entry[0]).src,
  })
}
export default async function Topic(props: Props) {
  const { entry, en } = await resolveTopic(props)

  const slug = entry[0]
  return (
    <main className={s.page} lang={en ? "en" : "el"}>
      <MarketingHeader en={en} path={topicUrl(slug, false)} />
      {slug === "pricing" ? (
        <Pricing en={en} />
      ) : slug === "enterprise" ? (
        <Enterprise en={en} />
      ) : (
        <Product entry={entry} en={en} />
      )}
      <MarketingFooter en={en} path={topicUrl(slug, false)} />
    </main>
  )
}
