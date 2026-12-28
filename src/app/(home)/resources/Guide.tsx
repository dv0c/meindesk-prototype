import type { ReactNode } from "react"
import Link from "next/link"
import { MarketingHeader, MarketingFooter } from "@/app/prototype/Marketing"
import s from "@/app/prototype/landing.module.css"
import c from "./guide.module.css"

export type GuideProps = { searchParams: Promise<{ lang?: string }> }
const links = [
  ["/resources/documentation", "Documentation", "Τεκμηρίωση"],
  ["/resources/documentation/subdomains", "Domains", "Domains"],
  ["/resources/api-reference", "API reference", "Οδηγός API"],
  ["/support/help-center", "Help center", "Βοήθεια"],
  ["/support/community", "Community", "Κοινότητα"],
] as const
type ShellProps = { en: boolean; path: (typeof links)[number][0]; intro: string; children: ReactNode }
export function Guide({ en, path, intro, children }: ShellProps) {
  const title = links.find((item) => item[0] === path)?.[en ? 1 : 2]
  const suffix = en ? "?lang=en" : ""
  return (
    <div className={s.page + " " + c.shell} lang={en ? "en" : "el"} data-lenis-prevent>
      <MarketingHeader en={en} path={path} />
      <div className={c.content}>
        <header>
          <Link href={"/prototype/resources" + suffix}>Prototype / {en ? "Resources" : "Πόροι"} ↗</Link>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>
        <nav aria-label={en ? "Resources" : "Πόροι"}>
          {links.map(([href, name, gr]) => (
            <Link aria-current={path === href ? "page" : undefined} key={href} href={href + suffix}>
              {en ? name : gr}
            </Link>
          ))}
        </nav>
        {children}
        <aside>
          <h2>{en ? "Ready to build?" : "Έτοιμοι να ξεκινήσετε;"}</h2>
          <Link className={s.primary} href="/signup">
            {en ? "Start building" : "Δημιουργία λογαριασμού"} ↗
          </Link>
        </aside>
      </div>
      <MarketingFooter en={en} path={path} />
    </div>
  )
}
