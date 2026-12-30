import { topicVisual } from "./topicVisual"
import Image from "next/image"
import Link from "next/link"
import { Layers, PanelTop, Settings2, ArrowUpRight } from "lucide-react"
import { Chapters } from "./Chapters"
import { Ask, Examples, Inquiry } from "./Sections"
import { solutions, topics, topicUrl, sectionUrl } from "./topics"
import s from "./product.module.css"
import landing from "./landing.module.css"

type Entry = (typeof topics)[number]
const groups = [
  ["Site builder", "Κατασκευή site", "design", "motion", "layouts", "responsive"],
  ["Content management", "Περιεχόμενο", "cms", "content", "media", "themes"],
  ["Optimization", "Βελτιστοποίηση", "analytics", "optimize", "seo", "campaigns"],
  ["Team workspace", "Συνεργασία", "team", "security", "publish", "libraries"],
  ["Ecosystem & APIs", "Εφαρμογές και API", "api", "widgets", "apps", "developers"],
]

const combinations: Record<string, string[]> = {
  design: ["layouts", "responsive", "motion"],
  content: ["media", "cms", "seo"],
  motion: ["design", "responsive", "widgets"],
  team: ["security", "content", "publish"],
  layouts: ["design", "themes", "forms"],
  cms: ["content", "themes", "api"],
  hosting: ["publish", "security", "analytics"],
  localize: ["content", "type", "seo"],
  security: ["team", "publish", "api"],
  libraries: ["themes", "type", "widgets"],
  analytics: ["campaigns", "forms", "optimize"],
  optimize: ["analytics", "forms", "responsive"],
  seo: ["content", "aeo", "analytics"],
  aeo: ["seo", "content", "cms"],
  campaigns: ["layouts", "forms", "analytics"],
  apps: ["widgets", "themes", "api"],
  figma: ["media", "libraries", "responsive"],
  cloud: ["api", "security", "developers"],
  developers: ["api", "widgets", "cms"],
  agents: ["ai", "team", "analytics"],
  agencies: ["libraries", "team", "publish"],
  freelancers: ["portfolio", "design", "cms"],
  performance: ["campaigns", "analytics", "optimize"],
  experience: ["themes", "responsive", "motion"],
  technical: ["api", "seo", "analytics"],
  engineering: ["team", "security", "developers"],
  partners: ["agencies", "business", "portfolio"],
  alliances: ["team", "localize", "security"],
  referrals: ["partners", "business", "agencies"],
  store: ["media", "layouts", "analytics"],
  ai: ["agents", "content", "design"],
  forms: ["layouts", "campaigns", "analytics"],
}

const lookup = (slug: string) => topics.find((t) => t[0] === slug)!
export function Product({ entry, en }: { entry: Entry; en: boolean }) {
  const [slug, tool] = entry
  const visual = topicVisual(slug)
  const platform = slug === "platform"
  const solution = solutions.includes(slug)
  const project = [
    "security",
    "team",
    "publish",
    "analytics",
    "forms",
    "store",
    "ai",
    "agents",
    "apps",
    "hosting",
    "libraries",
    "developers",
  ].includes(slug)
  const sales = ["alliances", "partners", "referrals", "cloud", "engineering", "agencies"].includes(slug)
  const href =
    slug === "security"
      ? "/dashboard/account?tab=Security"
      : slug === "apps"
        ? "/dashboard/marketplace"
        : project
          ? "/dashboard"
          : slug === "api"
            ? "/resources/api-reference" + (en ? "?lang=en" : "")
            : sales
              ? "#contact"
              : "/prototype/try/" + (slug === "widgets" ? "widgets" : tool)
  const label =
    slug === "apps"
      ? en
        ? "Open Marketplace"
        : "Άνοιγμα Marketplace"
      : project
        ? "Dashboard"
        : slug === "api"
          ? "API Reference"
          : sales
            ? en
              ? "Contact sales"
              : "Επικοινωνία"
            : en
              ? "Try for free"
              : "Δωρεάν δοκιμή"
  const featured = (
    combinations[slug] ??
    (tool === "articles"
      ? ["content", "seo", "themes"]
      : tool === "theme"
        ? ["type", "design", "cms"]
        : ["design", "responsive", "publish"])
  ).map(lookup)
  const chapters = platform
    ? groups.map(([english, greek, ...items]) => ({ title: en ? english : greek, id: items[0], items }))
    : featured.map((f, i) => ({
        title: f[en ? 4 : 5],
        id: f[0],
        items: Array.from(new Set([f[0], ...(combinations[f[0]] ?? groups[i].slice(2))]))
          .filter((id) => id !== slug)
          .slice(0, 3),
      }))
  return (
    <div className={s.product}>
      <section className={s.hero}>
        <Link href={topicUrl("platform", en)}>{entry[en ? 2 : 3]}</Link>
        <div>
          <h1>{entry[en ? 4 : 5]}</h1>
          <p>{entry[en ? 6 : 7]}</p>
          <Link href={href} prefetch={false} className={landing.primary}>
            {label}
          </Link>
        </div>
      </section>
      {!platform && (
        <>
          {slug !== "design" && (
            <Link
              href={href}
              prefetch={false}
              className={s.stage}
              data-portrait={visual.portrait}
              data-screen={visual.screen}
            >
              <Image
                priority
                fetchPriority="high"
                quality={65}
                src={visual.src}
                width={visual.width}
                height={visual.height}
                alt={entry[en ? 2 : 3]}
                sizes={visual.portrait ? "min(74vw, 33svh)" : visual.screen ? "74vw" : "(min-width:1600px) 1440px, 90vw"}
              />
              {solution && !visual.screen && (
                <Image src={topicVisual(featured[0][0]).src} width={720} height={450} sizes="22vw" alt="" />
              )}
            </Link>
          )}
          {!solution && (
            <section className={s.teasers}>
              {featured.map((f, index) => (
                <Link key={f[0]} href={"#" + f[0]} data-screen={topicVisual(f[0]).screen}>
                  <Image
                    priority={(slug === "design" || slug === "analytics") && index === 0}
                    quality={65}
                    src={topicVisual(f[0]).src}
                    width={720}
                    height={450}
                    sizes="(max-width: 486px) 78vw, (max-width: 850px) 380px, 30vw"
                    alt=""
                  />
                  <b>{f[en ? 4 : 5]}</b>
                  <span>↓</span>
                </Link>
              ))}
            </section>
          )}{" "}
          {solution && (
            <section className={s.benefits}>
              <h2>{en ? "How Prototype supports your team" : "Πώς δουλεύει η ομάδα σας με το Prototype"}</h2>
              <div>
                {featured.map((t, i) => {
                  const Icon = [PanelTop, Layers, Settings2][i]
                  return (
                    <Link key={t[0]} href={topicUrl(t[0], en)}>
                      <Icon />
                      <h3>{t[en ? 4 : 5]}</h3>
                      <p>{t[en ? 6 : 7]}</p>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
          {["design", "motion", "themes", "portfolio"].includes(slug) && (
            <section className={s.showroom}>
              <small>Meindesk Studio</small>
              <h2>{en ? "Design in action" : "Σχεδιασμός στην πράξη"}</h2>
              <div>
                {["greece-tours", "sophia-platanisioti", "lifesquare", "efindly"].map((item) => (
                  <a
                    key={item}
                    href={"/studio/work/" + item + "-full.jpg"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image src={"/studio/work/" + item + ".jpg"} width={960} height={540} alt={item} />
                  </a>
                ))}
              </div>
            </section>
          )}
        </>
      )}
      <Chapters en={en} chapters={chapters} links={platform} />
      {(platform || ["business", "store", "agencies", "design"].includes(slug)) && <Examples en={en} />}
      {slug === "ai" && <Ask en={en} />}
      <section className={s.catalog}>
        <h2>{en ? "Explore the platform" : "Γνωρίστε την πλατφόρμα"}</h2>
        <div>
          {groups.map(([title, el, ...items]) => (
            <section key={title}>
              <h3>{en ? title : el}</h3>
              {items.map((id) => (
                <Link key={id} href={topicUrl(id, en)} prefetch={false}>
                  {lookup(id)[en ? 2 : 3]} <ArrowUpRight size={14} />
                </Link>
              ))}
            </section>
          ))}
        </div>
      </section>
      <section className={s.questions}>
        <h2>{en ? "Frequently asked questions" : "Συχνές ερωτήσεις"}</h2>
        <div>
          {[
            [en ? "Where should I start?" : "Από πού να ξεκινήσω;", entry[en ? 6 : 7]],
            [
              en ? "Can I explore without signing up?" : "Υπάρχει δοκιμή χωρίς εγγραφή;",
              en
                ? "The builder, article editor and theme editor have local demos. Changes stay in your browser. Open a workspace to manage a live project."
                : "Ο builder και οι editors άρθρων και θεμάτων έχουν demo χωρίς εγγραφή. Οι αλλαγές μένουν στον browser σας. Για διαχείριση ενός ενεργού έργου χρειάζεστε λογαριασμό.",
            ],
            [en ? "How can I plan the next step?" : "Πώς οργανώνω το επόμενο βήμα;", featured[0][en ? 6 : 7]],
          ].map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      {sales || slug === "forms" ? (
        <Inquiry en={en} />
      ) : (
        <section className={s.end}>
          <h2>{en ? "Start building" : "Ξεκινήστε σήμερα"}</h2>
          <Link href="/signup" className={landing.primary}>
            {en ? "Create account" : "Εγγραφή"}
          </Link>
          <Link href={sectionUrl("resources", en)}>{en ? "Browse resources" : "Δείτε τους οδηγούς"} ↗</Link>
        </section>
      )}
    </div>
  )
}
