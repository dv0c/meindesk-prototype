import { FooterMark } from "./FooterMark"
import Link from "next/link"
import { PrototypeLogo } from "@/builder/PrototypeLogo"
import { getAuthSession } from "@/lib/auth"
import { topics, topicUrl, solutions, sectionUrl } from "./topics"
import { Navigation } from "./Navigation"
import s from "./landing.module.css"

type Props = { en: boolean; path?: string }
export async function MarketingHeader({ en, path = "/prototype" }: Props) {
  const signedIn = Boolean(await getAuthSession())
  return <Navigation en={en} signedIn={signedIn} path={path} />
}

export function MarketingFooter({ en, path = "/prototype" }: Props) {
  const home = "/prototype" + (en ? "?lang=en" : "")
  const groups = [
    [
      [
        [en ? "Product" : "Προϊόν"],
        ...topics
          .filter((t) => ![...solutions, "start", "enterprise", "pricing"].includes(t[0]))
          .map((t) => [t[en ? 2 : 3], topicUrl(t[0], en)]),
      ],
    ],
    [
      [
        [en ? "Solutions" : "Λύσεις"],
        [en ? "All solutions" : "Όλες οι λύσεις", sectionUrl("solutions", en)],
        ...topics.filter((t) => solutions.includes(t[0])).map((t) => [t[en ? 2 : 3], topicUrl(t[0], en)]),
        ["Enterprise", topicUrl("enterprise", en)],
      ],
      [
        [en ? "Resources" : "Πόροι"],
        ["Source", sectionUrl("source", en)],
        ["Blog", sectionUrl("blog", en)],
        ["Brand", sectionUrl("brand", en)],
        ["Resources", sectionUrl("resources", en)],
        [en ? "Get started" : "Πρώτα βήματα", topicUrl("start", en)],
        ["Docs", "/resources/documentation"],
        ["API reference", "/resources/api-reference"],
        [en ? "Examples" : "Παραδείγματα", home + "#examples"],
        ["Meindesk Studio", sectionUrl("showcase-sites", en)],
      ],
    ],
    [
      [
        [en ? "Company" : "Εταιρεία"],
        ["Meindesk", "/"],
        [en ? "Pricing" : "Τιμές", topicUrl("pricing", en)],
        [en ? "Contact" : "Επικοινωνία", "/contact"],
        [en ? "Sales" : "Πωλήσεις", home + "#contact"],
      ],
      [
        [en ? "Legal" : "Νομικά"],
        [en ? "Terms" : "Όροι χρήσης", "/terms"],
        [en ? "Privacy" : "Απόρρητο", "/privacy"],
      ],
    ],
    [
      [
        [en ? "Workspace" : "Περιβάλλον"],
        ["Dashboard", "/dashboard"],
        ["Marketplace", "/dashboard/marketplace"],
        [en ? "Account" : "Λογαριασμός", "/dashboard/account"],
        [en ? "Sign up" : "Εγγραφή", "/signup"],
        [en ? "Log in" : "Σύνδεση", "/login"],
      ],
      [
        [en ? "Get help" : "Βοήθεια"],
        ["Help Center", "/support/help-center"],
        ["Community", "/support/community"],
        ["FAQ", home + "#faq"],
      ],
    ],
  ]
  return (
    <footer className={s.directory}>
      {groups.map((column, i) => (
        <div key={i}>
          {column.map(([heading, ...items]) => (
            <section key={heading[0]}>
              <h3>{heading[0]}</h3>
              {items.map(([label, href]) => (
                <Link
                  key={href}
                  href={
                    en && (href.startsWith("/resources/") || href.startsWith("/support/"))
                      ? href + "?lang=en"
                      : href
                  }
                  prefetch={false}
                >
                  {label}
                </Link>
              ))}
            </section>
          ))}
        </div>
      ))}
      <section className={s.assistants}>
        <Link href={home + "#ai"}>{en ? "Ask AI about us" : "Ρωτήστε το AI για εμάς"}</Link>
        <div>
          {["chatgpt.com", "claude.ai", "gemini.google.com", "perplexity.ai"].map((url, i) => (
            <a key={url} href={"https://" + url} target="_blank" rel="noopener noreferrer" aria-label={url}>
              {["◎", "✳", "✦", "◈"][i]}
            </a>
          ))}
        </div>
      </section>
      <FooterMark home={home} />
      <aside>
        <Link href={path + (en ? "" : "?lang=en")}>{en ? "Ελληνικά" : "English"} ⌄</Link>
        <Link href={home}>
          <PrototypeLogo />
        </Link>
        <span>© {new Date().getFullYear()} Meindesk</span>
      </aside>
    </footer>
  )
}
