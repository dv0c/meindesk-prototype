import { pageMetadata, origin } from "../../seo"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { MarketingHeader, MarketingFooter } from "../../Marketing"
import { End, type Props } from "../IndexView"
import { stories, storyUrl } from "../stories"
import s from "../../landing.module.css"
import c from "../editorial.module.css"

type ArticleProps = Props & { params: Promise<{ slug: string }> }
async function resolveStory({ params, searchParams }: ArticleProps) {
  const { slug } = await params
  const entry = stories.find((item) => item.slug === slug)
  if (!entry) notFound()
  const en = (await searchParams).lang === "en"
  return { entry, en, copy: entry[en ? "en" : "el"] }
}
export async function generateMetadata(props: ArticleProps) {
  const { entry, en, copy } = await resolveStory(props)
  return pageMetadata({
    path: storyUrl(entry.slug, false),
    en,
    title: copy[0],
    description: copy[1],
    article: true,
    image: "/studio/" + entry.image,
  })
}
export default async function Article(props: ArticleProps) {
  const { entry, en, copy } = await resolveStory(props)
  const path = storyUrl(entry.slug, false)
  const next = stories[(stories.indexOf(entry) + 1) % stories.length]
  return (
    <main className={s.page} lang={en ? "en" : "el"}>
      <MarketingHeader en={en} path={path} />
      <article className={c.article}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: copy[0],
              description: copy[1],
              image: origin + "/studio/" + entry.image,
              mainEntityOfPage: origin + storyUrl(entry.slug, en),
              inLanguage: en ? "en" : "el",
              publisher: { "@type": "Organization", name: "Meindesk", url: origin },
            }).replace(/</g, "\u003c"),
          }}
        />
        <Link href={"/prototype/blog" + (en ? "?lang=en" : "")}>← Blog</Link> / {entry.topic}
        <h1>{copy[0]}</h1>
        <p>{copy[1]}</p>
        <Image src={"/studio/" + entry.image} width={960} height={540} priority quality={65} sizes="(max-width: 960px) 90vw, 840px" alt="" />
        <p>{copy[2]}</p>
        <p>{copy[3]}</p>
        <h2>{en ? "Try it" : "Στην πράξη"}</h2>
        <p>{copy[4]}</p>
        <Link href={"/prototype/try/" + entry.tool} prefetch={false}>
          {en ? "Open demo" : "Άνοιγμα demo"} ↗
        </Link>
        <Link className={c.banner} href={storyUrl(next.slug, en)}>
          {en ? "Next" : "Συνέχεια"} → {next[en ? "en" : "el"][0]}
        </Link>
      </article>
      <End en={en} />
      <MarketingFooter en={en} path={path} />
    </main>
  )
}
