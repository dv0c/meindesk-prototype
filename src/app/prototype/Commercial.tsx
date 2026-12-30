"use client"

import landing from "./landing.module.css"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Layout,
  FileText,
  Palette,
  Code,
  Users,
  Headphones,
  ShieldCheck,
} from "lucide-react"
import { plans } from "./pricingPlans"
import { Ask, Examples, Inquiry } from "./Sections"
import { topicUrl, topics } from "./topics"
import s from "./commercial.module.css"

type Props = { en: boolean }

function Faq({ en, enterprise = false }: Props & { enterprise?: boolean }) {
  const questions = en
    ? [
        [
          "How many sites can I publish?",
          "Free covers one site. Pro covers five, while Enterprise supports unlimited blogs.",
        ],
        [
          "How are monthly views counted in my plan?",
          "Free includes 5,000 views per month. Pro includes 100,000. Enterprise has no view limit.",
        ],
        [
          "Can I try the editor without registering?",
          "Yes. The builder, articles and theme demos store changes in your browser.",
        ],
        [
          "Which plan includes a custom domain?",
          "Pro includes custom domains. For a network of sites, discuss your domain requirements with our team.",
        ],
        [
          "How do I connect another application?",
          "Enterprise includes API access. Review your content requirements and ask us about your integration.",
        ],
        [
          "What support is available for large teams?",
          "The Enterprise plan includes priority support around the clock, SSO and team support.",
        ],
        [
          "Can I publish under my own brand?",
          "Pro removes the watermark. For a white-label implementation, contact us about Enterprise.",
        ],
        [
          "How do I request a quote?",
          "Send your project type and timeline through the form on this page. The Meindesk team will follow up by email.",
        ],
      ]
    : [
        [
          "Πόσα site μπορώ να δημοσιεύσω;",
          "Το Free καλύπτει ένα site, το Pro πέντε και το Enterprise απεριόριστα ιστολόγια.",
        ],
        [
          "Πόσες προβολές περιλαμβάνονται;",
          "Το Free περιλαμβάνει 5.000 προβολές τον μήνα και το Pro 100.000. Στο Enterprise οι προβολές είναι απεριόριστες.",
        ],
        [
          "Μπορώ να δοκιμάσω τον editor χωρίς εγγραφή;",
          "Ναι. Οι δοκιμές για σελίδες, άρθρα και θέματα αποθηκεύουν τις αλλαγές στον browser σας.",
        ],
        [
          "Ποιο πακέτο περιλαμβάνει δικό μου domain;",
          "Το Pro περιλαμβάνει δικά σας domains. Για δίκτυο ιστοσελίδων συζητήστε τις ανάγκες σας με την ομάδα μας.",
        ],
        [
          "Πώς συνδέω άλλες εφαρμογές;",
          "Το Enterprise περιλαμβάνει πρόσβαση API. Περιγράψτε μας το περιεχόμενο που θέλετε να συνδέσετε.",
        ],
        [
          "Τι υποστήριξη έχουν οι μεγάλες ομάδες;",
          "Το Enterprise περιλαμβάνει υποστήριξη με προτεραιότητα όλο το 24ωρο, SSO και υποστήριξη ομάδας.",
        ],
        [
          "Μπορώ να χρησιμοποιήσω τη δική μου επωνυμία;",
          "Το Pro αφαιρεί το υδατογράφημα. Για πλήρη λευκή ετικέτα επικοινωνήστε μαζί μας για το Enterprise.",
        ],
        [
          "Πώς θα λάβω προσφορά;",
          "Συμπληρώστε τον τύπο του έργου και το χρονοδιάγραμμα στη φόρμα. Η ομάδα της Meindesk θα επικοινωνήσει μαζί σας μέσω email.",
        ],
      ]
  return (
    <section className={s.faq}>
      <h2>{en ? "Frequently asked questions" : "Συχνές ερωτήσεις"}</h2>
      {(enterprise ? [questions.slice(4)] : [questions.slice(0, 4), questions.slice(4)]).map((group, i) => (
        <div key={i}>
          {!enterprise && (
            <h3>
              {i
                ? en
                  ? "Features and support"
                  : "Δυνατότητες και υποστήριξη"
                : en
                  ? "Plans and limits"
                  : "Πακέτα και όρια"}
            </h3>
          )}
          <div>
            {group.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
function Strip() {
  const names = [
    "Page Builder",
    "CMS Studio",
    "Article Editor",
    "Widget Studio",
    "Theme Builder",
    "Design System",
    "Form Builder",
    "Store Manager",
    "Developer Hub",
  ]
  return (
    <div className={s.strip}>
      {[0, 1].map((n) => (
        <div key={n} aria-hidden={!!n}>
          {names.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

const translated = [
  [
    "1 ιστολόγιο / site",
    "5.000 προβολές τον μήνα",
    "Βασική εισαγωγή RSS",
    "Θέματα κοινότητας",
    "Σήμανση Prototype",
  ],
  [
    "5 ιστολόγια / site",
    "100.000 προβολές τον μήνα",
    "Προηγμένη εισαγωγή RSS",
    "Όλα τα premium θέματα",
    "Αφαίρεση υδατογραφήματος",
    "Δικά σας domains",
    "Εργαλεία SEO",
  ],
  [
    "Απεριόριστα ιστολόγια",
    "Απεριόριστες προβολές",
    "Προσαρμοσμένο RSS",
    "Πρόσβαση API",
    "Δική σας επωνυμία",
    "SSO και υποστήριξη ομάδας",
    "Υποστήριξη 24/7 με προτεραιότητα",
  ],
]
function PlanCards({ en, year, descriptions }: Props & { year: boolean; descriptions?: string[] }) {
  return (
    <div className={s.plans}>
      {plans.map((plan, i) => (
        <article key={plan.name}>
          <h3>{["Free", "Pro", "Enterprise"][i]}</h3>
          <p>
            {descriptions?.[i] ??
              (en ? plan.description : ["Για προσωπικά έργα", "Για επαγγελματίες", "Για μεγάλες ομάδες"][i])}
          </p>
          <div aria-live="polite" key={String(year)}>
            <b>
              {i === 2
                ? en
                  ? "Custom"
                  : "Προσφορά"
                : year
                  ? "$" + Number(plan.price.slice(1)) * 12
                  : plan.price}
            </b>
            {i !== 2 && (year ? (en ? " / 12 months" : " / 12 μήνες") : en ? " / month" : " / μήνα")}
          </div>
          <Link className={s.button} href={i === 0 ? "/signup" : "#contact"}>
            {i === 0 ? (en ? "Start free" : "Δωρεάν εγγραφή") : en ? "Talk to sales" : "Επικοινωνία"}
          </Link>
          <ul>
            {(en ? plan.features : translated[i]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}
function PlanPanel({ en, year, type }: Props & { year: boolean; type: "store" | "team" }) {
  const [agency, setAgency] = useState(false)
  const store = type === "store"
  const title = store
    ? en
      ? "Ecommerce plans"
      : "Πακέτα για ηλεκτρονικό κατάστημα"
    : en
      ? "Workspace plans"
      : "Πακέτα για ομάδες"
  const intro = store
    ? en
      ? "Compare the base site plans for your storefront. Contact us for the cost of your specific store setup."
      : "Συγκρίνετε τα βασικά πακέτα site για τη βιτρίνα σας. Για το κόστος υλοποίησης του καταστήματός σας, επικοινωνήστε μαζί μας."
    : en
      ? "Choose a site plan for your team based on the number of sites, visits and support needs."
      : "Επιλέξτε πακέτο για την ομάδα σας ανάλογα με τον αριθμό των site, τις επισκέψεις και τις ανάγκες υποστήριξης."
  const descriptions = store
    ? en
      ? [
          "Test your storefront design",
          "Promote products on your own domain",
          "Connect a catalog through the API",
        ]
      : ["Δοκιμή της βιτρίνας σας", "Προβολή προϊόντων σε δικό σας domain", "Σύνδεση καταλόγου μέσω API"]
    : agency
      ? en
        ? ["Build a first portfolio", "Manage up to five client sites", "Publish under your own brand"]
        : ["Πρώτο προσωπικό portfolio", "Έως πέντε site πελατών", "Εκδόσεις με τη δική σας επωνυμία"]
      : en
        ? ["Start with one project", "Manage multiple publications", "Coordinate a team with SSO"]
        : ["Ένα πρώτο έργο", "Διαχείριση πολλών εκδόσεων", "Συντονισμός ομάδας με SSO"]
  return (
    <details className={s.expand}>
      <summary>{title}</summary>
      <div className={s.panel}>
        <p>{intro}</p>
        {!store && (
          <div className={s.groups}>
            {[
              en ? "For teams" : "Για ομάδες",
              en ? "For freelancers & agencies" : "Για ελεύθερους επαγγελματίες και γραφεία",
            ].map((label, i) => (
              <button type="button" aria-pressed={agency === !!i} key={label} onClick={() => setAgency(!!i)}>
                {label}
              </button>
            ))}
          </div>
        )}
        <PlanCards en={en} year={year} descriptions={descriptions} />
        <div className={s.panelFoot}>
          <p>
            {year
              ? en
                ? "Estimated cost for 12 months at the monthly rate, in USD."
                : "Εκτίμηση 12 μηνών με βάση τη μηνιαία τιμή, σε δολάρια ΗΠΑ."
              : en
                ? "Base site prices per month in USD."
                : "Μηνιαίες τιμές βασικών πακέτων site σε δολάρια ΗΠΑ."}
          </p>
          <Link href={topicUrl(type, en)}>
            {store
              ? en
                ? "Explore Store Manager"
                : "Δείτε το Store Manager"
              : en
                ? "Explore collaboration"
                : "Δείτε τις δυνατότητες συνεργασίας"}{" "}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </details>
  )
}
export function Pricing({ en }: Props) {
  const [year, setYear] = useState(false)
  const [developers, setDevelopers] = useState(false)
  const [compare, setCompare] = useState(false)
  const tools = developers ? ["api", "widgets", "security", "ai"] : ["design", "cms", "themes", "forms"]
  return (
    <div className={s.wrap}>
      <section className={s.price}>
        <h1>{en ? "Our pricing" : "Τιμές"}</h1>
        <div className={s.billing}>
          <button aria-pressed={year} onClick={() => setYear(!year)}>
            {en ? "Monthly" : "Μήνας"} <i /> {en ? "12 months" : "12 μήνες"}
          </button>
        </div>
        <h2 className="sr-only">{en ? "Compare plans" : "Σύγκριση πακέτων"}</h2>
        <div className={s.titles}>
          <div>
            <h3>{en ? "Site plans" : "Πακέτα για site"}</h3>
            <p>
              {en
                ? "Publish your first site or manage a growing portfolio."
                : "Δημοσιεύστε το πρώτο σας site ή διαχειριστείτε περισσότερα έργα."}
            </p>
          </div>
          <div>
            <h3>{en ? "Platform plan" : "Για επιχειρήσεις"}</h3>
            <p>{en ? "For high-volume publishing." : "Για εκδόσεις μεγάλης κλίμακας."}</p>
          </div>
        </div>
        <PlanCards en={en} year={year} />
        <div className={s.banner}>
          <div>
            <h3>Enterprise</h3>
            <p>
              {en
                ? "Discuss your publishing network, integrations and support requirements."
                : "Συζητήστε μαζί μας για το δίκτυο εκδόσεων, τις διασυνδέσεις και την υποστήριξή σας."}
            </p>
            <Link className={s.button} href={topicUrl("enterprise", en)}>
              Prototype Enterprise <ArrowUpRight size={16} />
            </Link>
          </div>
          <ul>
            {(en ? plans[2].features : translated[2]).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className={s.compare}>
          <p>
            {en
              ? "12-month totals are estimates based on monthly rates."
              : "Το σύνολο 12 μηνών υπολογίζεται με βάση τις μηνιαίες τιμές."}
          </p>
          <button aria-expanded={compare} onClick={() => setCompare(!compare)}>
            {en ? "Compare all plans" : "Σύγκριση πακέτων"} {compare ? "−" : "+"}
          </button>
          <div className={s.matrix} data-shown={compare} inert={!compare}>
            <div>
              <table>
                <thead>
                  <tr>
                    <th>Prototype</th>
                    <th>Free</th>
                    <th>Pro</th>
                    <th>Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [en ? "Sites" : "Ιστοσελίδες", "1", "5", "∞"],
                    [en ? "Views / month" : "Προβολές / μήνα", "5,000", "100,000", "∞"],
                    ["RSS", ...(en ? plans.map((p) => p.features[2]) : translated.map((t) => t[2]))],
                    [
                      en ? "Branding" : "Σήμανση",
                      ...(en ? plans.map((p) => p.features[4]) : translated.map((t) => t[4])),
                    ],
                  ].map(([label, ...row]) => (
                    <tr key={label}>
                      <th>{label}</th>
                      {row.map((v, i) => (
                        <td key={i}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <section className={s.addons}>
          <h3>{en ? "Explore the toolkit" : "Εργαλεία Prototype"}</h3>
          <div>
            {[en ? "For designers" : "Σχεδιαστές", en ? "For developers" : "Προγραμματιστές"].map((t, i) => (
              <button key={t} aria-pressed={Number(developers) === i} onClick={() => setDevelopers(!!i)}>
                {t}
              </button>
            ))}
          </div>
          <div className={s.catalog}>
            {tools.map((slug, i) => {
              const entry = topics.find((t) => t[0] === slug)!
              const Icon = [Layout, FileText, Palette, Code][i]
              return (
                <Link key={slug} href={topicUrl(slug, en)}>
                  <Icon />
                  <h3>{entry[en ? 2 : 3]}</h3>
                  <p>{entry[en ? 6 : 7]}</p>
                  <span className={s.button}>{en ? "Explore" : "Δείτε περισσότερα"} ↗</span>
                </Link>
              )
            })}
          </div>
        </section>
        <PlanPanel en={en} year={year} type="store" />
        <PlanPanel en={en} year={year} type="team" />
      </section>
      <Faq en={en} />
      <section className={s.help}>
        <h3>{en ? "Need help?" : "Χρειάζεστε βοήθεια;"}</h3>
        {[
          ["/resources/documentation", en ? "Read the guides" : "Οδηγοί χρήσης"],
          ["/support/help-center", en ? "Contact support" : "Κέντρο βοήθειας"],
        ].map(([url, t]) => (
          <Link key={url} href={url + (en ? "?lang=en" : "")}>
            {t}
            <ArrowUpRight />
          </Link>
        ))}
      </section>
      <Inquiry en={en} />
      <Ask en={en} />
      <Strip />
      <section className={s.end}>
        <div>
          <h2>{en ? "Get started for free" : "Ξεκινήστε δωρεάν"}</h2>
          <Link className={s.button} href="/signup">
            {en ? "Create account" : "Εγγραφή"}
          </Link>
        </div>
        <h3>
          {en
            ? "Try the builder without an account. Sign up when you’re ready to publish your first project."
            : "Δοκιμάστε τον builder χωρίς εγγραφή. Δημιουργήστε λογαριασμό όταν είστε έτοιμοι να δημοσιεύσετε το πρώτο σας έργο."}
        </h3>
      </section>
    </div>
  )
}
export function Enterprise({ en }: Props) {
  const [audience, setAudience] = useState(0)
  const [active, setActive] = useState([0, 0, 0, 0])
  const [offset, setOffset] = useState(0)
  const audiences = en
    ? ["marketing teams", "design teams", "publishers"]
    : ["ομάδες marketing", "ομάδες σχεδιασμού", "εκδότες"]
  const choices = [
    ["forms", "seo", "analytics"],
    ["design", "responsive", "themes"],
    ["cms", "media", "publish"],
  ]
  const capabilities = [
    [
      en ? "Scale your publishing" : "Εκδόσεις μεγάλης κλίμακας",
      en
        ? "Manage more sites and more content with a shared workflow."
        : "Οργανώστε πολλαπλά site και άρθρα σε μία κοινή ροή εργασίας.",
      ["cms", "themes", "publish"],
    ],
    [
      en ? "Governance" : "Οργάνωση ομάδας",
      en
        ? "Coordinate the people who design, write and publish."
        : "Συντονίστε όσους σχεδιάζουν, γράφουν και δημοσιεύουν.",
      ["team", "content", "layouts"],
    ],
    [
      en ? "Account security" : "Ασφάλεια λογαριασμού",
      en
        ? "Plan access for your organization with Enterprise SSO and team support."
        : "Σχεδιάστε την πρόσβαση της εταιρείας σας με SSO και υποστήριξη ομάδας.",
      ["security", "team", "publish"],
    ],
    [
      en ? "Extensibility" : "Επεκτάσεις",
      en
        ? "Connect content and build reusable elements for your site."
        : "Συνδέστε περιεχόμενο και δημιουργήστε στοιχεία για πολλαπλές χρήσεις.",
      ["api", "widgets", "forms"],
    ],
  ] as const
  const images = ["photos/tech-5.webp", "prototype-editor.webp"]
  const artwork: Record<string, string> = {
    forms: "photos/forms.webp",
    seo: "photos/tech-4.webp",
    analytics: "photos/analytics.webp",
    design: "prototype-editor.webp",
    responsive: "photos/responsive.webp",
    themes: "prototype-theme.webp",
    cms: "prototype-articles.webp",
    media: "photos/media.webp",
    publish: "photos/tech-3.webp",
    team: "photos/office-6.webp",
    content: "prototype-articles.webp",
    layouts: "photos/layouts.webp",
    security: "photos/tech-6.webp",
    api: "photos/api.webp",
    widgets: "photos/widgets.webp",
  }
  const resources = topics.filter((t) =>
    ["cms", "design", "motion", "themes", "api", "publish", "responsive", "start"].includes(t[0]),
  )
  return (
    <div className={s.wrap}>
      <div className={s.hero}>
        <div>
          <small>Prototype Enterprise</small>
          <h1>
            {en
              ? "One platform for every site your team runs"
              : "Μία πλατφόρμα για όλα τα site της ομάδας σας"}
          </h1>
          <p>
            {en
              ? "Build pages visually, manage multiple publications and connect your content through the API."
              : "Σχεδιάστε σελίδες οπτικά, διαχειριστείτε πολλές εκδόσεις και συνδέστε το περιεχόμενο μέσω API."}
          </p>
          <p>
            {en
              ? "Enterprise includes unlimited blogs and views, custom RSS logic and white-label publishing."
              : "Το Enterprise περιλαμβάνει απεριόριστα ιστολόγια και προβολές, προσαρμοσμένο RSS και εκδόσεις με τη δική σας επωνυμία."}
          </p>
          <p>
            {en
              ? "Talk to our team about SSO, integrations and priority support."
              : "Συζητήστε με την ομάδα μας για SSO, διασυνδέσεις και υποστήριξη με προτεραιότητα."}
          </p>
          <div>
            {["photos/office-6.webp", "photos/office-2.webp"].map((src) => (
              <Image key={src} src={"/studio/" + src} alt="" width={400} height={400} />
            ))}
          </div>
        </div>
        <div className={s.contact}>
          <h2>{en ? "Contact sales" : "Επικοινωνία"}</h2>
          <Inquiry en={en} />
        </div>
      </div>
      <Strip />
      <section className={s.audience}>
        <h2>
          {en ? "The platform for modern" : "Η πλατφόρμα για"}
          <br />
          <select
            aria-label={en ? "Team" : "Ομάδα"}
            value={audience}
            onChange={(e) => setAudience(Number(e.target.value))}
          >
            {audiences.map((name, i) => (
              <option key={i} value={i}>
                {name}
              </option>
            ))}
          </select>
        </h2>
        <p>
          {en
            ? "Choose your team and explore the tools behind your next launch."
            : "Επιλέξτε την ομάδα σας και γνωρίστε τα εργαλεία για το επόμενο έργο σας."}
        </p>
        <div>
          {choices[audience].map((slug, i) => {
            const entry = topics.find((t) => t[0] === slug)!
            return (
              <Link key={slug} href={topicUrl(slug, en)}>
                <Image src={"/studio/" + artwork[slug]} width={720} height={900} alt="" />
                <h3>{entry[en ? 4 : 5]}</h3>
                <p>{entry[en ? 6 : 7]}</p>
              </Link>
            )
          })}
        </div>
      </section>
      <section className={s.features}>
        <h2>
          {en ? "From one project to a network of sites" : "Από το πρώτο έργο σε ένα δίκτυο ιστοσελίδων"}
        </h2>
        {capabilities.map(([title, copy, items], i) => (
          <article key={title}>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
              <a className={s.button} href="#contact">
                {en ? "Talk to sales" : "Επικοινωνία"}
              </a>
              <div>
                {items.map((slug, k) => {
                  const entry = topics.find((t) => t[0] === slug)!
                  return (
                    <div key={slug}>
                      <button
                        aria-expanded={active[i] === k}
                        onClick={() => setActive((a) => a.map((v, index) => (index === i ? k : v)))}
                      >
                        {entry[en ? 4 : 5]}
                      </button>
                      <div
                        className={landing.collapse}
                        data-expanded={active[i] === k}
                        inert={active[i] !== k}
                      >
                        <div>
                          <p>
                            {entry[en ? 6 : 7]}{" "}
                            <Link href={topicUrl(slug, en)}>{en ? "Explore" : "Περισσότερα"} ↗</Link>
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <figure data-photo={/office-|tech-/.test(artwork[items[active[i]]])}>
              <Image
                key={active[i]}
                src={"/studio/" + artwork[items[active[i]]]}
                width={1440}
                height={900}
                sizes="60vw"
                alt={title}
              />
            </figure>
          </article>
        ))}
      </section>
      <section className={s.support}>
        <h2>{en ? "Support for every stage of your launch" : "Υποστήριξη σε κάθε στάδιο της έκδοσης"}</h2>
        <div>
          {[Headphones, ShieldCheck, Users].map((Icon, i) => (
            <article key={i}>
              <Icon size={44} />
              <h3>{en ? plans[2].features[6 - i] : translated[2][6 - i]}</h3>
              <p>
                {
                  (en
                    ? [
                        "Get priority support around the clock.",
                        "Discuss sign-on and team requirements with our team.",
                        "Publish under your own brand.",
                      ]
                    : [
                        "Λάβετε υποστήριξη με προτεραιότητα όλο το 24ωρο.",
                        "Συζητήστε τις ανάγκες σύνδεσης της ομάδας σας.",
                        "Δημοσιεύστε με τη δική σας επωνυμία.",
                      ])[i]
                }
              </p>
            </article>
          ))}
        </div>
      </section>
      <Examples en={en} />
      <Faq en={en} enterprise />
      <div className={s.tiles}>
        {["pricing", "platform"].map((slug, i) => (
          <Link key={slug} href={topicUrl(slug, en)}>
            <h3>
              {i
                ? en
                  ? "Prototype in action"
                  : "Το Prototype στην πράξη"
                : en
                  ? "Compare plans"
                  : "Σύγκριση πακέτων"}
            </h3>
            <span className={s.button}>{en ? "Explore" : "Περισσότερα"} ↗</span>
            <Image width={720} height={450} src={"/studio/" + images[i]} alt="" />
          </Link>
        ))}
      </div>
      <Ask en={en} />
      <section className={s.resources}>
        <h2>{en ? "Ideas for your next launch" : "Ιδέες για το επόμενο έργο σας"}</h2>
        <button
          aria-label={en ? "Previous" : "Προηγούμενο"}
          disabled={offset === 0}
          onClick={() => setOffset(offset - 1)}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label={en ? "Next" : "Επόμενο"}
          disabled={offset === resources.length - 1}
          onClick={() => setOffset(offset + 1)}
        >
          <ArrowRight />
        </button>
        <div key={offset}>
          {resources.map((_, i) => {
            const item = resources[(i + offset) % resources.length]
            return (
              <Link key={item[0]} href={topicUrl(item[0], en)}>
                <small>{item[en ? 2 : 3]}</small>
                <h3>{item[en ? 4 : 5]}</h3>
                <ArrowUpRight />
              </Link>
            )
          })}
        </div>
      </section>
      <section className={s.demo}>
        <h2>{en ? "Get a demo" : "Δείτε το demo"}</h2>
        <a href="#contact" className={s.button}>
          {en ? "Talk to sales" : "Επικοινωνία"}
        </a>
        <Link href="/prototype/try/builder" className={s.button}>
          {en ? "Open builder" : "Άνοιγμα builder"}
        </Link>
        <Image width={1440} height={900} src="/studio/prototype-editor.webp" alt="Prototype" />
      </section>
    </div>
  )
}
