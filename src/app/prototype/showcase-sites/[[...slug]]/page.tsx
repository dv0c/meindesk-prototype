import { pageMetadata } from "../../seo"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { STUDIO_CONTENT } from "@/app/(studio)/data/studio-content"
import { MarketingHeader, MarketingFooter } from "../../Marketing"
import { sectionUrl } from "../../topics"
import landing from "../../landing.module.css"
import s from "./sites.module.css"

type Props = { params: Promise<{ slug?: string[] }>; searchParams: Promise<{ lang?: string; view?: string }> }
async function resolve(props: Props) {
  const { lang, view } = await props.searchParams
  const en = lang === "en"
  const slug = (await props.params).slug?.join("/")
  const data = STUDIO_CONTENT[en ? "en" : "el"]
  const items = [
    ...data.workSection.items.map((item) => ({ ...item, category: item.sector, kind: "work" })),
    ...data.demosSection.items.map((item) => ({
      ...item,
      category: item.categoryLabel,
      name: item.title,
      summary: item.tagline,
      deliverable: "",
      kind: "demo",
    })),
  ]
  const selected = items.find((item) => item.id === slug)
  if (slug && !selected) notFound()
  return { en, items, selected, view }
}
export async function generateMetadata(props: Props) {
  const { en, selected } = await resolve(props)
  return pageMetadata({
    path: "/prototype/showcase-sites" + (selected ? "/" + selected.id : ""),
    en,
    image: selected?.image ?? "/studio/work/greece-tours.jpg",
    title: selected
      ? selected.name + (en ? " | Website showcase" : " | Παρουσίαση ιστοσελίδας")
      : en
        ? "Studio showcase"
        : "Έργα του Studio",
    description:
      selected?.summary ??
      (en
        ? "Browse Meindesk Studio client projects and demo websites for local businesses."
        : "Δείτε έργα της Meindesk και δείγματα ιστοσελίδων για κάθε επαγγελματικό κλάδο."),
  })
}
export default async function Sites(props: Props) {
  const { en, items, selected, view } = await resolve(props)
  const path = "/prototype/showcase-sites" + (selected ? "/" + selected.id : "")
  const more = selected
    ? items.filter((i) => i.kind === selected.kind && i.id !== selected.id).slice(0, 3)
    : items.filter((item) => !["work", "demo"].includes(view ?? "") || item.kind === view)
  return (
    <main className={landing.page} lang={en ? "en" : "el"}>
      <MarketingHeader path={path} en={en} />
      <div className={s.wrapper}>
        <Link href={sectionUrl("showcase-sites", en)}>
          Meindesk Studio / {selected?.category ?? (en ? "Showcase" : "Συλλογή")}
        </Link>
        <h1>{selected?.name ?? (en ? "Explore the work" : "Εξερευνήστε τα έργα")}</h1>
        {selected ? (
          <>
            <p>{selected.summary}</p>
            <small>{selected.deliverable}</small>
            <div>
              <a className={landing.primary} href={selected.url} target="_blank" rel="noopener noreferrer">
                {en ? "Visit website" : "Δείτε το site"} ↗
              </a>
              <Link href={sectionUrl("explore/enterprise", en) + "#contact"}>
                {en ? "Discuss a project" : "Συζητήστε ένα έργο"} →
              </Link>
            </div>
            <details className={s.screen}>
              <summary>
                <span>{en ? "Full page preview" : "Προεπισκόπηση ολόκληρης σελίδας"}</span>
                <Image
                  src={selected.image}
                  alt={selected.name}
                  width={1440}
                  height={900}
                  sizes="(max-width: 760px) 86vw, 70vw"
                  priority
                  quality={65}
                />
              </summary>
              <a href={selected.imageFull}>
                <Image unoptimized src={selected.imageFull} alt={selected.name} width={1440} height={900} />
              </a>
            </details>
            <h2>{en ? "More from the studio" : "Περισσότερα έργα"}</h2>
          </>
        ) : (
          <div>
            {["all", "work", "demo"].map((kind, i) => (
              <Link
                key={kind}
                aria-current={(view ?? "all") === kind ? "page" : undefined}
                href={path + "?view=" + kind + (en ? "&lang=en" : "")}
              >
                {(en ? ["All", "Client work", "Templates"] : ["Όλα", "Έργα πελατών", "Πρότυπα"])[i]}
              </Link>
            ))}
          </div>
        )}
        <section>
          {!selected && <h2 className="sr-only">{en ? "Projects" : "Έργα"}</h2>}
          {more.map((item, index) => (
            <Link key={item.id} prefetch={false} href={sectionUrl("showcase-sites/" + item.id, en)}>
              <figure>
                <Image
                  quality={65}
                  priority={!selected && index === 0}
                  src={item.image}
                  alt={item.name}
                  width={960}
                  height={600}
                  sizes="(max-width:760px) 90vw, 30vw"
                />
              </figure>
              <small>{item.category}</small>
              <h3>{item.name} ↗</h3>
            </Link>
          ))}
        </section>
      </div>
      <MarketingFooter en={en} path={path} />
    </main>
  )
}
