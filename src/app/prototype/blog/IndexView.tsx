import Link from "next/link"
import { MarketingFooter, MarketingHeader } from "../Marketing"
import s from "../landing.module.css"
import c from "./editorial.module.css"
import { Library } from "./Library"

export type Props = { searchParams: Promise<{ lang?: string }> }
export function End({ en }: { en: boolean }) {
  return (
    <section className={c.end}>
      <div>
        <h2>{en ? "Get started for free" : "Ξεκινήστε δωρεάν"}</h2>
        <Link href="/signup">{en ? "Create account" : "Εγγραφή"}</Link>
        <Link href="/prototype/try/builder" prefetch={false}>
          {en ? "Try the demo" : "Δοκιμή"}
        </Link>
      </div>
      <p>
        {en
          ? "Design your first page and write its story in the same workspace."
          : "Σχεδιάστε την πρώτη σας σελίδα και γράψτε το πρώτο άρθρο στο ίδιο περιβάλλον."}
      </p>
    </section>
  )
}
export function Index({ en, resources = false }: { en: boolean; resources?: boolean }) {
  const path = resources ? "/prototype/resources" : "/prototype/blog"
  return (
    <main className={s.page} lang={en ? "en" : "el"}>
      <MarketingHeader en={en} path={path} />
      <Library en={en} resources={resources} />
      <End en={en} />
      <MarketingFooter en={en} path={path} />
    </main>
  )
}
