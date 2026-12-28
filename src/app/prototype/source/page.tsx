import { metadataFor } from "@/app/prototype/seo"
import Image from "next/image"
import Link from "next/link"
import { Layers, Type, Zap, MousePointer2, ShieldCheck, Globe, PanelLeft, BookOpen } from "lucide-react"
import { MarketingHeader, MarketingFooter } from "../Marketing"
import s from "../landing.module.css"
import c from "./source.module.css"
import { Walkthrough, Roles, Inquiry, Index, Views, Stories } from "./Interactions"

type Props = { searchParams: Promise<{ lang?: string }> }
export const generateMetadata = metadataFor("/prototype/source")
export default async function Source({ searchParams }: Props) {
  const en = (await searchParams).lang === "en"
  const t = (a: string, b: string) => (en ? a : b)
  const chapters = [
    {
      id: "build",
      title: t("Build directly on the canvas", "Σχεδιάστε πάνω στον καμβά"),
      lead: t(
        "Start with a visitor’s first impression. Refine the layout, edit the headline and test your work at different sizes.",
        "Ξεκινήστε από την πρώτη εικόνα που βλέπει ο επισκέπτης. Αλλάξτε τη διάταξη, το κείμενο και τις αναλογίες της σελίδας.",
      ),
      art: "editor",
      rows: [
        [
          Layers,
          t("Put the page together", "Δώστε δομή στη σελίδα"),
          t(
            "Arrange sections in reading order. Place the main message first and give visitors a clear next step.",
            "Τοποθετήστε τις ενότητες με τη σειρά που θα διαβαστούν. Προβάλετε πρώτα το βασικό μήνυμα.",
          ),
        ],
        [
          Type,
          t("Edit the details", "Επιμεληθείτε τις λεπτομέρειες"),
          t(
            "Select text on the canvas and tune its size, weight and spacing in the design panel.",
            "Επιλέξτε το κείμενο στον καμβά και ρυθμίστε μέγεθος, βάρος και αποστάσεις.",
          ),
        ],
        [
          MousePointer2,
          t("Check the mobile layout", "Έλεγχος σε κινητό"),
          t(
            "Switch to a narrow screen and check where the headline wraps and how the cover crops.",
            "Αλλάξτε την προεπισκόπηση σε κινητό για να ελέγξετε πού σπάει ο τίτλος και πώς κόβεται η εικόνα.",
          ),
        ],
      ],
    },
    {
      id: "agents",
      title: t("Work with your assistant", "Δουλέψτε με τον βοηθό σας"),
      lead: t(
        "Describe what you want to do in your own words. Open the right tools and review the result before publishing.",
        "Περιγράψτε την αλλαγή με δικά σας λόγια. Βρείτε το κατάλληλο εργαλείο και ελέγξτε το αποτέλεσμα πριν τη δημοσίευση.",
      ),
      art: "articles",
      rows: [
        [
          Zap,
          t("Get to the right place", "Βρείτε το σωστό σημείο"),
          t(
            "Ask the dashboard assistant to show your analytics or take you to project settings.",
            "Ζητήστε από τον βοηθό να σας δείξει τα στατιστικά ή να ανοίξει τις ρυθμίσεις του project.",
          ),
        ],
        [
          ShieldCheck,
          t("Keep the final say", "Η τελική απόφαση είναι δική σας"),
          t(
            "Review sensitive actions such as invitations before they go out. Check the recipient and role first.",
            "Ελέγξτε ευαίσθητες ενέργειες όπως οι προσκλήσεις. Επιβεβαιώστε τον παραλήπτη και τον ρόλο πριν την αποστολή.",
          ),
        ],
      ],
    },
    {
      id: "workspace",
      title: t("One workspace for every role", "Ένας χώρος για κάθε ρόλο"),
      lead: t(
        "Explore the tools your team uses from the first sketch to the last edit.",
        "Δείτε τα εργαλεία που χρησιμοποιεί η ομάδα από το πρώτο προσχέδιο μέχρι την τελική διόρθωση.",
      ),
      art: "theme",
      rows: [
        [
          PanelLeft,
          t("Choose the right editor", "Επιλέξτε το κατάλληλο εργαλείο"),
          t(
            "Start in the page builder for layout work or open the article editor to focus on writing.",
            "Ανοίξτε τον builder για τη διάταξη ή τον editor άρθρων για τη σύνταξη του κειμένου.",
          ),
        ],
        [
          BookOpen,
          t("Set a shared style", "Ορίστε κοινό στιλ"),
          t(
            "Use a theme to give headlines, covers and related stories the same visual language.",
            "Εφαρμόστε ένα κοινό θέμα για τους τίτλους, τα εξώφυλλα και τα σχετικά άρθρα.",
          ),
        ],
        [
          Globe,
          t("Check the final page", "Ελέγξτε τη σελίδα"),
          t(
            "Preview the page as a reader, follow its links and return to the dashboard to publish.",
            "Δείτε τη σελίδα ως αναγνώστης, ακολουθήστε τους συνδέσμους και επιστρέψτε στο dashboard για δημοσίευση.",
          ),
        ],
      ],
    },
  ] as const
  const faqs = [
    [
      t("What is Source by Prototype?", "Τι είναι το Source by Prototype;"),
      t(
        "A guided tour of how the Prototype builder, CMS and assistant work together.",
        "Μια ξενάγηση στον τρόπο που συνεργάζονται ο builder, το CMS και ο βοηθός του Prototype.",
      ),
    ],
    [
      t("Do I need an account?", "Χρειάζομαι λογαριασμό;"),
      t(
        "No. The interactive demos run locally in your browser. Sign in to manage a real project.",
        "Μπορείτε να δοκιμάσετε τα εργαλεία χωρίς εγγραφή. Συνδεθείτε για να διαχειριστείτε ένα πραγματικό project.",
      ),
    ],
    [
      t("Will a demo affect my website?", "Θα επηρεάσει το demo το site μου;"),
      t(
        "Demo edits stay in this browser and never publish to your live site.",
        "Οι αλλαγές μένουν στον browser σας και δεν δημοσιεύονται στο site σας.",
      ),
    ],
    [
      t("What can the assistant do?", "Τι κάνει ο βοηθός;"),
      t(
        "It helps you find dashboard tools and perform supported actions. Sensitive steps require review.",
        "Σας βοηθά να βρείτε εργαλεία και να εκτελέσετε υποστηριζόμενες ενέργειες. Τα ευαίσθητα βήματα απαιτούν έλεγχο.",
      ),
    ],
    [
      t("Can I use my own frontend?", "Μπορώ να χρησιμοποιήσω δικό μου frontend;"),
      t(
        "See the API reference for ways to integrate your project content with other applications.",
        "Δείτε την τεκμηρίωση του API για τη σύνδεση του περιεχομένου σας με άλλες εφαρμογές.",
      ),
    ],
    [
      t("How can I discuss a project?", "Πώς μπορώ να συζητήσω το project μου;"),
      t(
        "Use the form above to share your role and project details with the Meindesk team.",
        "Συμπληρώστε τη φόρμα παραπάνω για να μοιραστείτε τις ανάγκες σας με την ομάδα της Meindesk.",
      ),
    ],
  ]
  return (
    <main className={s.page} lang={en ? "en" : "el"}>
      <a href="#resources" className={s.notice}>
        {t("Explore the Prototype guides and demos", "Γνωρίστε τους οδηγούς και τα demos του Prototype")} →
      </a>
      <MarketingHeader en={en} path="/prototype/source" />
      <div className={c.source}>
        <section className={c.hero}>
          <strong>
            <i /> Source by Prototype
          </strong>
          <h1>{t("Where design and publishing meet", "Σχεδιασμός και δημοσίευση μαζί")}</h1>
          <p>
            {t(
              "A shared space for designers, editors and their assistants. Build your website, shape each story and publish together.",
              "Ένας κοινός χώρος για σχεδιαστές, συντάκτες και τους βοηθούς τους. Δημιουργήστε το site σας και δημοσιεύστε μαζί.",
            )}
          </p>
          <div>
            <Walkthrough en={en} />
            <a href="#request">{t("Request a demo", "Ζητήστε παρουσίαση")} ↗</a>
          </div>
        </section>
        <div className={c.cinema}>
          <Image
            priority
            alt="Prototype Builder"
            src="/studio/prototype-editor.webp"
            width={1440}
            height={900}
            sizes="(max-width:760px) 90vw, 60vw"
          />
        </div>
        <section className={c.intro}>
          <p>{t("A shared space for your team", "Κοινός χώρος για την ομάδα σας")}</p>
          <h2>
            {t(
              "Build a digital publication together, with a place for everyone who designs, writes and manages your website.",
              "Δημιουργήστε μαζί μια ψηφιακή έκδοση, με χώρο για όσους σχεδιάζουν, γράφουν και διαχειρίζονται το site σας.",
            )}
          </h2>
          <Roles en={en} />
        </section>
        <Inquiry en={en} />
        <div className={c.tour}>
          <Index en={en} />
          <div>
            {chapters.map(({ id, title, lead, art, rows }) => (
              <section key={id} id={id} className={c.chapter}>
                <h2>{title}</h2>
                {id === "workspace" ? (
                  <Views en={en} />
                ) : (
                  <Link
                    href={id === "build" ? "/prototype/try/builder" : "/dashboard"}
                    prefetch={false}
                    className={c.frame}
                  >
                    <Image
                      src={
                        id === "agents"
                          ? "/studio/photos/assistant.webp"
                          : "/studio/prototype-" + art + ".webp"
                      }
                      alt={title}
                      width={1440}
                      height={900}
                      sizes="76vw"
                    />
                    <span>{id === "build" ? t("Open demo", "Άνοιγμα demo") : "Dashboard"} ↗</span>
                  </Link>
                )}
                <div className={c.notes}>
                  <p>{lead}</p>
                  {rows.map(([Icon, name, description]) => (
                    <article key={name}>
                      <Icon size={20} />
                      <div>
                        <h3>{name}</h3>
                        <p>{description}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
            <section className={c.stack} id="stack">
              <div>
                <h2>{t("Connect your tools", "Συνδέστε τα εργαλεία σας")}</h2>
                <h3>
                  {t(
                    "Bring your content to another application.",
                    "Αξιοποιήστε το περιεχόμενο σε άλλες εφαρμογές.",
                  )}
                </h3>
                <p>
                  {t(
                    "Explore the Content API and check your project settings before building an integration.",
                    "Γνωρίστε το Content API και ελέγξτε τις ρυθμίσεις του project πριν ξεκινήσετε τη σύνδεση.",
                  )}
                </p>
                <Link href="/resources/api-reference">API Reference ↗</Link>
              </div>
              <div className={c.api}>
                <div>
                  <strong>Prototype / Content API</strong>
                  {["CMS", "Articles", "Collections", "Media"].map((item, i) => (
                    <div key={item}>
                      <small>0{i + 1}</small>
                      {item}
                      <span>✓</span>
                    </div>
                  ))}
                  <code>↳ JSON</code>
                </div>
              </div>
            </section>
          </div>
        </div>
        <Stories en={en} />
        <section className={c.faq} id="resources">
          <div>
            <p>{t("FAQs", "Συχνές ερωτήσεις")}</p>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <aside>
            <p>{t("More resources", "Περισσότερο υλικό")}</p>
            {["builder", "articles", "theme"].map((tool, i) => (
              <Link key={tool} href={"/prototype/try/" + tool} prefetch={false}>
                <Image
                  src={"/studio/prototype-" + (i === 0 ? "editor" : tool) + ".webp"}
                  alt=""
                  width={144}
                  height={90}
                />
                <div>
                  {["Visual Builder", "Article Editor", "Theme Builder"][i]}
                  <small>↗ {t("Open demo", "Δοκιμή")}</small>
                </div>
              </Link>
            ))}
          </aside>
        </section>
        <section className={c.last}>
          <div>
            <h2>{t("Start with Source", "Ξεκινήστε με το Source")}</h2>
            <p>
              {t(
                "Bring your next idea to a guided Prototype demo.",
                "Δείτε πώς μπορεί να υλοποιηθεί η ιδέα σας σε μια παρουσίαση του Prototype.",
              )}
            </p>
            <a className={s.primary} href="#request">
              {t("Request a demo", "Ζητήστε παρουσίαση")}
            </a>
          </div>
          <b aria-hidden="true">/Source</b>
          <Image
            src="/studio/prototype-theme.webp"
            alt="Theme Builder"
            width={1440}
            height={900}
            sizes="60vw"
          />
        </section>
      </div>
      <MarketingFooter en={en} path="/prototype/source" />
    </main>
  )
}
