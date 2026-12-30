import { metadataFor } from "@/app/prototype/seo"
import Image from "next/image"
import Link from "next/link"
import { MarketingHeader, MarketingFooter } from "../Marketing"
import { Inquiry } from "../Sections"
import { sectionUrl, topicUrl, topics } from "../topics"
import landing from "../landing.module.css"
import s from "../product.module.css"

export const generateMetadata = metadataFor("/prototype/solutions")
const groups = [
  ["Marketing", "Marketing", ["performance", "experience", "technical", "aeo"], "photos/tech-5.webp"],
  ["Design", "Σχεδιασμός", ["agencies", "freelancers", "portfolio", "business"], "photos/office-1.webp"],
  ["Development", "Ανάπτυξη", ["developers", "engineering", "api", "widgets"], "photos/tech-0.webp"],
  ["Publishing", "Εκδόσεις", ["publishers", "blog", "localize", "content"], "photos/office-3.webp"],
  ["Partnerships", "Συνεργασίες", ["partners", "alliances", "referrals"], "photos/tech-3.webp"],
] as const
export default async function Solutions({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const en = (await searchParams).lang === "en"
  return (
    <main className={landing.page} lang={en ? "en" : "el"}>
      <MarketingHeader en={en} path="/prototype/solutions" />
      <div className={s.product}>
        <section className={s.hero}>
          <small>{en ? "Solutions" : "Λύσεις"}</small>
          <div>
            <h1>{en ? "One site, many hands" : "Ένα site, πολλές ομάδες"}</h1>
            <p>
              {en
                ? "Find the right starting point for your team, from the first brand concept to the next campaign."
                : "Βρείτε τα εργαλεία που χρειάζεται η ομάδα σας, από τον σχεδιασμό της ταυτότητάς σας μέχρι την επόμενη καμπάνια."}
            </p>
            <Link className={landing.primary} href={sectionUrl("brand", en)}>
              {en ? "Brand & creative teams" : "Για δημιουργικές ομάδες"} ↗
            </Link>
          </div>
        </section>
        <div className={s.jump}>
          {groups.map(([name, el]) => (
            <a key={name} href={"#" + name}>
              {en ? name : el}
            </a>
          ))}
        </div>
        {groups.map(([name, el, items, picture], index) => (
          <article className={s.panel} key={name} id={name}>
            <div>
              <h2>{en ? name : el}</h2>
              <p>{topics.find((t) => t[0] === items[0])?.[en ? 6 : 7]}</p>
              {items.map((id) => (
                <section key={id}>
                  <Link href={topicUrl(id, en)} style={{ paddingTop: 20 }}>
                    {topics.find((t) => t[0] === id)?.[en ? 2 : 3]} ↗
                  </Link>
                </section>
              ))}
            </div>
            <Link className={s.preview} href={topicUrl(items[0], en)}>
              <Image priority={index === 0} quality={65} sizes="(max-width: 800px) 90vw, 48vw" src={"/studio/" + picture} width={1200} height={750} alt={en ? name : el} />
            </Link>
          </article>
        ))}
      </div>
      <Inquiry en={en} />
      <MarketingFooter en={en} path="/prototype/solutions" />
    </main>
  )
}
