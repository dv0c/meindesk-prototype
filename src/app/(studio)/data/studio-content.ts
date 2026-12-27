import {
  STUDIO_LEGAL_PAGES,
  type StudioLegalPages,
} from "./studio-legal"

export type StudioLang = "el" | "en"
export type { StudioLegalPages }

export type DemoCategory =
  | "all"
  | "hospitality"
  | "health"
  | "beauty"
  | "food"
  | "auto"
  | "events"
  | "services"
  | "fitness"
  | "industry"

export interface StudioContact {
  person: string
  brand: string
  subBrand: string
  email: string
  phoneMobile: string
  addressLine: string
  city: string
  postalCode: string
  mapsUrl: string
  mapsEmbedUrl: string
  responseTime: string
  workingHours: string
  locationLabel: string
}

export interface StudioService {
  id: string
  index: string
  title: string
  subtitle: string
  description: string
  deliverables: string[]
  timeline: string
  /** Display fallback when amountExVat is null (e.g. on request). */
  startingPrice: string
  /** Numeric ex-VAT amount for VAT toggle. Null = non-numeric / on request. */
  amountExVat?: number | null
  fromPrefix?: boolean
  interestValue: string
}

export interface StudioClient {
  id: string
  name: string
  sector: string
  url: string
  domain: string
  initials: string
  favicon?: string
  summary: string
  deliverable: string
  image: string
  imageFull: string
  featured?: boolean
}

export interface StudioDemo {
  id: string
  slug: string
  category: Exclude<DemoCategory, "all">
  categoryLabel: string
  title: string
  tagline: string
  url: string
  image: string
  imageFull: string
}

export interface StudioTestimonial {
  id: string
  quote: string
  name: string
  role: string
  project: string
  draft: true
}

export interface StudioProcessStep {
  number: string
  phase: string
  duration: string
  description: string
  artifact: string
}

export interface StudioPackage {
  id: string
  name: string
  label: string
  /** Fallback label; live UI prefers amountExVat + VAT toggle. */
  price: string
  amountExVat: number
  billingNote: string
  description: string
  features: string[]
  timeline: string
  recommended?: boolean
  interestValue: string
}

export interface StudioHostingOption {
  id: string
  title: string
  price: string
  amountExVat: number
  billingNote: string
  features: string[]
}

export interface StudioFaq {
  question: string
  answer: string
}

export interface WizardTypeOption {
  id: string
  title: string
  description: string
  image: string
}

export interface WizardIndustryOption {
  id: string
  title: string
  image: string
}

export interface WizardFeatureOption {
  id: string
  label: string
}

export interface StudioCopy {
  contact: StudioContact
  nav: {
    services: string
    demos: string
    work: string
    process: string
    pricing: string
    cta: string
  }
  hero: {
    eyebrow: string
    badge: string
    titleStart: string
    titleMid: string
    titleEnd: string
    description: string
    primaryCta: string
    secondaryCta: string
    counters: { value: string; label: string }[]
    trust: { icon: "bookmark" | "message" | "sparkles"; label: string }[]
    liveBadge: string
    demosBadge: string
  }
  clientsSection: {
    eyebrow: string
    heading: string
  }
  servicesMarquee: string[]
  servicesSection: {
    eyebrow: string
    heading: string
    intro: string
    deliverablesLabel: string
    timelineLabel: string
    investmentLabel: string
    actionLabel: string
    items: StudioService[]
  }
  demosSection: {
    eyebrow: string
    heading: string
    intro: string
    filters: { id: DemoCategory; label: string }[]
    liveLabel: string
    wantLabel: string
    items: StudioDemo[]
  }
  workSection: {
    eyebrow: string
    heading: string
    intro: string
    visitLabel: string
    items: StudioClient[]
  }
  testimonialsSection: {
    eyebrow: string
    heading: string
    draftNote: string
    items: StudioTestimonial[]
  }
  processSection: {
    eyebrow: string
    heading: string
    intro: string
    artifactLabel: string
    steps: StudioProcessStep[]
  }
  packagesSection: {
    eyebrow: string
    heading: string
    intro: string
    recommendedTag: string
    timelineLabel: string
    ctaLabel: string
    customNote: string
    vatExLabel: string
    vatIncLabel: string
    vatNoteEx: string
    vatNoteInc: string
    fromPrefix: string
    items: StudioPackage[]
  }
  hostingSection: {
    eyebrow: string
    heading: string
    intro: string
    options: StudioHostingOption[]
  }
  faqSection: {
    eyebrow: string
    heading: string
    items: StudioFaq[]
  }
  contactSection: {
    eyebrow: string
    heading: string
    intro: string
    startCta: string
    ctaBandTitle: string
    callLabel: string
    emailLabel: string
    mapsLabel: string
    landlineLabel: string
    mobileLabel: string
    addressLabel: string
    copyLabel: string
    copiedLabel: string
    hoursLabel: string
    formPageLink: string
  }
  contactPage: {
    eyebrow: string
    heading: string
    intro: string
    nameLabel: string
    phoneLabel: string
    emailLabel: string
    messageLabel: string
    messagePlaceholder: string
    consentPrefix: string
    consentPrivacy: string
    consentAnd: string
    consentTerms: string
    submitLabel: string
    submittingLabel: string
    successTitle: string
    successBody: string
    errorGeneric: string
  }
  footer: {
    tagline: string
    rights: string
    navigationHeading: string
    connectHeading: string
    legalHeading: string
    backToTop: string
  }
  festive: {
    bannerMessage: string
    bannerCta: string
    dismissLabel: string
  }
  legalPages: StudioLegalPages
  wizard: {
    exitLabel: string
    saveExitLabel: string
    nextLabel: string
    backLabel: string
    skipLabel: string
    submitLabel: string
    submittingLabel: string
    successTitle: string
    successBody: string
    referenceLabel: string
    homeLabel: string
    anotherLabel: string
    callUsLabel: string
    stepOfLabel: string
    briefHeading: string
    nextStepsHeading: string
    nextSteps: { title: string; description: string }[]
    emptyBrief: string
    steps: {
      type: { title: string; description: string }
      industry: { title: string; description: string }
      features: { title: string; description: string }
      scope: { title: string; description: string }
      timeline: { title: string; description: string }
      contact: { title: string; description: string }
      review: { title: string; description: string }
    }
    types: WizardTypeOption[]
    industries: WizardIndustryOption[]
    features: WizardFeatureOption[]
    pagesLabel: string
    pagesOptions: { value: string; label: string }[]
    assetsLabel: string
    assetsOptions: { id: string; label: string }[]
    domainLabel: string
    domainPlaceholder: string
    timelineLabel: string
    timelineOptions: { value: string; label: string }[]
    budgetLabel: string
    budgetOptions: { value: string; label: string }[]
    nameLabel: string
    phoneLabel: string
    emailLabel: string
    companyLabel: string
    preferredContactLabel: string
    preferredOptions: { value: string; label: string }[]
    messageLabel: string
    messagePlaceholder: string
    reviewEdit: string
  }
}

const DEMOS: StudioDemo[] = [
  {
    id: "katalyma",
    slug: "katalyma",
    category: "hospitality",
    categoryLabel: "Κατάλυμα",
    title: "Ξενώνας / Κατάλυμα",
    tagline: "Απευθείας κρατήσεις, δωμάτια και τοπικός οδηγός.",
    url: "https://demo.meindesk.gr/katalyma/",
    image: "/studio/demos/katalyma.jpg",
    imageFull: "/studio/demos/katalyma-full.jpg",
  },
  {
    id: "ktiniatreio",
    slug: "ktiniatreio",
    category: "health",
    categoryLabel: "Κτηνιατρείο",
    title: "Κτηνιατρείο",
    tagline: "Υπηρεσίες, ραντεβού και εμπιστοσύνη για ιδιοκτήτες κατοικιδίων.",
    url: "https://demo.meindesk.gr/ktiniatreio/",
    image: "/studio/demos/ktiniatreio.jpg",
    imageFull: "/studio/demos/ktiniatreio-full.jpg",
  },
  {
    id: "kommotirio",
    slug: "kommotirio",
    category: "beauty",
    categoryLabel: "Κομμωτήριο",
    title: "Κομμωτήριο",
    tagline: "Υπηρεσίες, τιμοκατάλογος και online κλείσιμο ραντεβού.",
    url: "https://demo.meindesk.gr/kommotirio/",
    image: "/studio/demos/kommotirio.jpg",
    imageFull: "/studio/demos/kommotirio-full.jpg",
  },
  {
    id: "taverna",
    slug: "taverna",
    category: "food",
    categoryLabel: "Ταβέρνα",
    title: "Ταβέρνα / Εστιατόριο",
    tagline: "Μενού, κράτηση τραπεζιού και παρουσίαση χώρου.",
    url: "https://demo.meindesk.gr/taverna/",
    image: "/studio/demos/taverna.jpg",
    imageFull: "/studio/demos/taverna-full.jpg",
  },
  {
    id: "enoikiasi-autokiniton",
    slug: "enoikiasi-autokiniton",
    category: "auto",
    categoryLabel: "Ενοικίαση",
    title: "Ενοικίαση αυτοκινήτων",
    tagline: "Στόλος, διαθεσιμότητα και φόρμα κράτησης.",
    url: "https://demo.meindesk.gr/enoikiasi-autokiniton/",
    image: "/studio/demos/enoikiasi-autokiniton.jpg",
    imageFull: "/studio/demos/enoikiasi-autokiniton-full.jpg",
  },
  {
    id: "choros-gamou",
    slug: "choros-gamou",
    category: "events",
    categoryLabel: "Εκδηλώσεις",
    title: "Χώρος γάμου",
    tagline: "Πακέτα, γκαλερί και αίτημα διαθεσιμότητας.",
    url: "https://demo.meindesk.gr/choros-gamou/",
    image: "/studio/demos/choros-gamou.jpg",
    imageFull: "/studio/demos/choros-gamou-full.jpg",
  },
  {
    id: "odontiatreio",
    slug: "odontiatreio",
    category: "health",
    categoryLabel: "Οδοντιατρείο",
    title: "Οδοντιατρείο",
    tagline: "Θεραπείες, ομάδα και online ραντεβού.",
    url: "https://demo.meindesk.gr/odontiatreio/",
    image: "/studio/demos/odontiatreio.jpg",
    imageFull: "/studio/demos/odontiatreio-full.jpg",
  },
  {
    id: "asfalistiko",
    slug: "asfalistiko",
    category: "services",
    categoryLabel: "Ασφάλειες",
    title: "Ασφαλιστικό γραφείο",
    tagline: "Προϊόντα, υπολογισμοί και φόρμα ενδιαφέροντος.",
    url: "https://demo.meindesk.gr/asfalistiko/",
    image: "/studio/demos/asfalistiko.jpg",
    imageFull: "/studio/demos/asfalistiko-full.jpg",
  },
  {
    id: "pilates",
    slug: "pilates",
    category: "fitness",
    categoryLabel: "Fitness",
    title: "Pilates studio",
    tagline: "Μαθήματα, ωράριο και εγγραφές μελών.",
    url: "https://demo.meindesk.gr/pilates/",
    image: "/studio/demos/pilates.jpg",
    imageFull: "/studio/demos/pilates-full.jpg",
  },
  {
    id: "synergeio",
    slug: "synergeio",
    category: "auto",
    categoryLabel: "Συνεργείο",
    title: "Συνεργείο αυτοκινήτων",
    tagline: "Υπηρεσίες service, ραντεβού και επικοινωνία.",
    url: "https://demo.meindesk.gr/synergeio/",
    image: "/studio/demos/synergeio.jpg",
    imageFull: "/studio/demos/synergeio-full.jpg",
  },
  {
    id: "metallika-ktiria",
    slug: "metallika-ktiria",
    category: "industry",
    categoryLabel: "Κατασκευές",
    title: "Μεταλλικά κτίρια",
    tagline: "Έργα, προδιαγραφές και B2B επικοινωνία.",
    url: "https://demo.meindesk.gr/metallika-ktiria/",
    image: "/studio/demos/metallika-ktiria.jpg",
    imageFull: "/studio/demos/metallika-ktiria-full.jpg",
  },
  {
    id: "farmakeio",
    slug: "farmakeio",
    category: "health",
    categoryLabel: "Φαρμακείο",
    title: "Φαρμακείο",
    tagline: "Υπηρεσίες, προϊόντα και τοπική παρουσία.",
    url: "https://demo.meindesk.gr/farmakeio/",
    image: "/studio/demos/farmakeio.jpg",
    imageFull: "/studio/demos/farmakeio-full.jpg",
  },
]

export const STUDIO_CONTENT: Record<StudioLang, StudioCopy> = {
  el: {
    contact: {
      person: "Αναστάσιος Μεϊντάνης",
      brand: "MEINDESK",
      subBrand: "Studio",
      email: "hello@meindesk.gr",
      phoneMobile: "+30 698 687 1900",
      addressLine: "Ηλεία",
      city: "Αμαλιάδα",
      postalCode: "272 00",
      mapsUrl: "https://maps.google.com/?q=Amaliada+Greece",
      mapsEmbedUrl:
        "https://www.google.com/maps?q=Αμαλιάδα+27200&output=embed",
      responseTime: "Απάντηση εντός 1 εργάσιμης ημέρας",
      workingHours: "Δευ – Παρ · 09:30 – 18:30 EET",
      locationLabel: "Αμαλιάδα, Ηλεία — Συνεργασίες σε όλη την Ελλάδα",
    },
    nav: {
      services: "Υπηρεσίες",
      demos: "Έτοιμα Sites",
      work: "Έργα",
      process: "Διαδικασία",
      pricing: "Πακέτα",
      cta: "Ας μιλήσουμε",
    },
    hero: {
      eyebrow: "MEINDESK STUDIO — ΣΧΕΔΙΑΣΜΟΣ & ΑΝΑΠΤΥΞΗ",
      badge: "Επιλεγμένα έργα",
      titleStart: "Σχεδιάζουμε ιστοσελίδες ",
      titleMid: " και e‑shops ",
      titleEnd: "για την επιχείρησή σας",
      description:
        "Δείτε επιλεγμένα έργα, δοκιμάστε έτοιμα παραδείγματα και πείτε μας τι χρειάζεται η επιχείρησή σας.",
      primaryCta: "Συζητήστε την ιδέα σας",
      secondaryCta: "Δείτε έτοιμα sites",
      counters: [
        { value: "4", label: "Live έργα πελατών" },
        { value: "12", label: "Έτοιμα demos ανά κλάδο" },
        { value: "24h", label: "Χρόνος πρώτης απάντησης" },
      ],
      trust: [
        { icon: "bookmark", label: "Έμπειρη ομάδα" },
        { icon: "message", label: "Προσωπική υποστήριξη" },
        { icon: "sparkles", label: "Ειδίκευση ανά κλάδο" },
      ],
      liveBadge: "Live · greece-tours.efindly.gr",
      demosBadge: "12 έτοιμα demos",
    },
    clientsSection: {
      eyebrow: "Πελάτες",
      heading: "Μας εμπιστεύτηκαν",
    },
    servicesMarquee: [
      "Ιστοσελίδες",
      "E-shop",
      "PDA Services",
      "Web Apps",
      "SEO",
      "Κρατήσεις",
      "Συντήρηση",
      "Landing Pages",
      "Portals",
      "Analytics",
    ],
    servicesSection: {
      eyebrow: "01 / Υπηρεσίες",
      heading: "Τι σχεδιάζουμε και αναπτύσσουμε",
      intro:
        "Από landing page και εταιρικό site μέχρι e-shop, PDA παραγγελιοληψία για εστίαση και ψηφιακή προώθηση — με καθαρό κώδικα και ενδεικτική τιμή.",
      deliverablesLabel: "Βασικά παραδοτέα",
      timelineLabel: "Ενδεικτικός χρόνος",
      investmentLabel: "Ενδεικτικό κόστος",
      actionLabel: "Ξεκινήστε με αυτό",
      items: [
        {
          id: "brand-websites",
          index: "01",
          title: "Landing & Εταιρικές Ιστοσελίδες",
          subtitle: "Landing pages, εταιρικά sites, επαγγελματίες",
          description:
            "Καθαρή παρουσία online που φέρνει αιτήματα — από μία σελίδα έως πλήρες εταιρικό site.",
          deliverables: [
            "Responsive σχεδιασμός",
            "Τεχνικό SEO βασικό",
            "Φόρμα επικοινωνίας",
            "Γρήγορη φόρτωση",
          ],
          timeline: "1 – 3 εβδομάδες",
          startingPrice: "Από €150",
          amountExVat: 150,
          fromPrefix: true,
          interestValue: "website",
        },
        {
          id: "ecommerce-storefronts",
          index: "02",
          title: "E-Commerce & Πολυσέλιδα Sites",
          subtitle: "Μικρά e-shops, κατάλογοι, μεγαλύτερα sites",
          description:
            "Πολυσέλιδη παρουσία ή entry e-shop με πληρωμές και καθαρό checkout.",
          deliverables: [
            "Κατάλογος / σελίδες",
            "Checkout όπου χρειάζεται",
            "Ειδοποιήσεις",
            "Βασική δίγλωσση επιλογή",
          ],
          timeline: "2 – 5 εβδομάδες",
          startingPrice: "Από €900",
          amountExVat: 900,
          fromPrefix: true,
          interestValue: "ecommerce",
        },
        {
          id: "digital-ads",
          index: "03",
          title: "Ψηφιακή Προώθηση & Διαφήμιση",
          subtitle: "Setup καμπανιών και διαχείριση budget",
          description:
            "Στήσιμο και διαχείριση ψηφιακών καμπανιών ώστε το site σας να φέρνει πραγματικά αιτήματα.",
          deliverables: [
            "Setup λογαριασμών",
            "Δημιουργία καμπανιών",
            "Παρακολούθηση αποτελεσμάτων",
            "Βελτιώσεις ανά budget",
          ],
          timeline: "Συνεχής / ανά μήνα",
          startingPrice: "Από €150",
          amountExVat: 150,
          fromPrefix: true,
          interestValue: "ads",
        },
        {
          id: "studio-retainer",
          index: "04",
          title: "Συντήρηση & Εξέλιξη",
          subtitle: "Μηνιαία υποστήριξη κατόπιν συνεννόησης",
          description:
            "Μικρές αλλαγές, νέες σελίδες και τεχνική φροντίδα μετά το launch — με εύρος που συμφωνούμε μαζί σας.",
          deliverables: [
            "Ενημερώσεις περιεχομένου",
            "Μικρά UX fixes",
            "Παρακολούθηση ταχύτητας",
            "Άμεση επικοινωνία",
          ],
          timeline: "Μηνιαία · Ευέλικτο",
          startingPrice: "Κατόπιν συνεννόησης",
          amountExVat: null,
          interestValue: "retainer",
        },
        {
          id: "pda-services",
          index: "05",
          title: "PDA Services",
          subtitle: "Ασύρματη παραγγελιοληψία για καφέ & εστίαση",
          description:
            "Εμπορικό PDA / POS: τραπέζια, παραγγελίες, πληρωμές και realtime sync — για υπηρεσία χωρίς χαρτί.",
          deliverables: [
            "Εφαρμογή υπηρεσίας",
            "Τραπέζια & λογαριασμός",
            "Modifiers & κατάλογος",
            "Πληρωμές & sync",
          ],
          timeline: "Setup κατόπιν χώρου",
          startingPrice: "Κατόπιν συνεννόησης",
          amountExVat: null,
          interestValue: "pda",
        },
      ],
    },
    demosSection: {
      eyebrow: "02 / Έτοιμα Sites",
      heading: "Δείγματα ανά κλάδο — έτοιμα να προσαρμοστούν",
      intro:
        "Εξερευνήστε τα demos ανά κλάδο και πείτε μας ποιο ταιριάζει στην ιδέα σας.",
      filters: [
        { id: "all", label: "Όλα" },
        { id: "hospitality", label: "Κατάλυμα" },
        { id: "health", label: "Υγεία" },
        { id: "beauty", label: "Ομορφιά" },
        { id: "food", label: "Εστίαση" },
        { id: "auto", label: "Auto" },
        { id: "events", label: "Εκδηλώσεις" },
        { id: "services", label: "Υπηρεσίες" },
        { id: "fitness", label: "Fitness" },
        { id: "industry", label: "Βιομηχανία" },
      ],
      liveLabel: "Δείτε live",
      wantLabel: "Το θέλω",
      items: DEMOS.map((d) => ({
        ...d,
        categoryLabel:
          d.slug === "katalyma"
            ? "Κατάλυμα"
            : d.slug === "ktiniatreio"
              ? "Κτηνιατρείο"
              : d.slug === "kommotirio"
                ? "Κομμωτήριο"
                : d.slug === "taverna"
                  ? "Ταβέρνα"
                  : d.slug === "enoikiasi-autokiniton"
                    ? "Ενοικίαση"
                    : d.slug === "choros-gamou"
                      ? "Εκδηλώσεις"
                      : d.slug === "odontiatreio"
                        ? "Οδοντιατρείο"
                        : d.slug === "asfalistiko"
                          ? "Ασφάλειες"
                          : d.slug === "pilates"
                            ? "Fitness"
                            : d.slug === "synergeio"
                              ? "Συνεργείο"
                              : d.slug === "metallika-ktiria"
                                ? "Κατασκευές"
                                : "Φαρμακείο",
      })),
    },
    workSection: {
      eyebrow: "03 / Επιλεγμένα Έργα",
      heading: "Αληθινά projects σε παραγωγή",
      intro:
        "Ζωντανά sites και πλατφόρμες που σχεδιάσαμε και αναπτύξαμε για πραγματικούς πελάτες.",
      visitLabel: "Επίσκεψη site",
      items: [
        {
          id: "greece-tours",
          name: "Greece Athens Transfers & Tours",
          sector: "Transfers & Tours",
          url: "https://greece-tours.efindly.gr",
          domain: "greece-tours.efindly.gr",
          initials: "GT",
          favicon: "https://greece-tours.efindly.gr/favicon.ico",
          summary:
            "Πλατφόρμα μεταφορών και περιηγήσεων με online κρατήσεις, πακέτα και διαδρομές από/προς Αθήνα.",
          deliverable: "Custom Next.js tour platform · κρατήσεις · SEO",
          image: "/studio/work/greece-tours.jpg",
          imageFull: "/studio/work/greece-tours-full.jpg",
          featured: true,
        },
        {
          id: "sophia-platanisioti",
          name: "Σοφία Πλατανησιώτη",
          sector: "Ψυχική Υγεία",
          url: "https://sophiaplatanisioti.gr",
          domain: "sophiaplatanisioti.gr",
          initials: "ΣΠ",
          favicon: "https://www.google.com/s2/favicons?domain=sophiaplatanisioti.gr&sz=64",
          summary:
            "Επαγγελματική παρουσία συμβούλου ψυχικής υγείας με καθαρή δομή υπηρεσιών και επικοινωνίας.",
          deliverable: "Brand website · CMS · δίγλωσση δομή",
          image: "/studio/work/sophia-platanisioti.jpg",
          imageFull: "/studio/work/sophia-platanisioti-full.jpg",
        },
        {
          id: "efindly",
          name: "Efindly",
          sector: "Marketplace / Platform",
          url: "https://efindly.gr",
          domain: "efindly.gr",
          initials: "EF",
          favicon: "https://www.google.com/s2/favicons?domain=efindly.gr&sz=64",
          summary:
            "Πλατφόρμα εύρεσης και διαχείρισης υπηρεσιών με σύνθετα workflows και admin εργαλεία.",
          deliverable: "Full-stack platform · auth · dashboards",
          image: "/studio/work/efindly.jpg",
          imageFull: "/studio/work/efindly-full.jpg",
        },
        {
          id: "lifesquare",
          name: "Life Square",
          sector: "Live Photo Platform",
          url: "https://lifesquare.gr",
          domain: "lifesquare.gr",
          initials: "LS",
          favicon: "https://www.google.com/s2/favicons?domain=lifesquare.gr&sz=64",
          summary:
            "Πλατφόρμα live φωτογραφιών και slideshow για γάμους και εκδηλώσεις — QR upload χωρίς εφαρμογή.",
          deliverable: "Real-time web product · QR flow · TV display",
          image: "/studio/work/lifesquare.jpg",
          imageFull: "/studio/work/lifesquare-full.jpg",
        },
      ],
    },
    testimonialsSection: {
      eyebrow: "04 / Μας εμπιστεύτηκαν",
      heading: "Τι λένε οι συνεργάτες μας",
      draftNote:
        "DRAFT — κείμενα προς έγκριση / αντικατάσταση με αληθινά testimonials πελατών.",
      items: [
        {
          id: "t-gat",
          quote:
            "Από την πρώτη μέρα δουλέψαμε με ξεκάθαρο πλάνο. Η πλατφόρμα κρατήσεων δουλεύει σταθερά και οι πελάτες βρίσκουν εύκολα αυτό που χρειάζονται.",
          name: "Ομάδα Greece Athens Transfers",
          role: "Transfers & Tours",
          project: "greece-tours.efindly.gr",
          draft: true,
        },
        {
          id: "t-sophia",
          quote:
            "Το site αποτυπώνει ακριβώς τον τρόπο που θέλω να παρουσιάζω τη δουλειά μου — ήρεμο, επαγγελματικό και εύκολο στην ενημέρωση.",
          name: "Σοφία Πλατανησιώτη",
          role: "Σύμβουλος Ψυχικής Υγείας",
          project: "sophiaplatanisioti.gr",
          draft: true,
        },
        {
          id: "t-efindly",
          quote:
            "Χρειαζόμασταν κάτι περισσότερο από μια ιστοσελίδα. Πήραμε πραγματική πλατφόρμα με admin, workflows και χώρο να μεγαλώσει.",
          name: "Efindly Team",
          role: "Product Platform",
          project: "efindly.gr",
          draft: true,
        },
        {
          id: "t-life",
          quote:
            "Το Life Square έπρεπε να είναι απλό για τους καλεσμένους και αξιόπιστο σε ζωντανή εκδήλωση. Έτσι ακριβώς παραδόθηκε.",
          name: "Life Square",
          role: "Live Photo Product",
          project: "lifesquare.gr",
          draft: true,
        },
      ],
    },
    processSection: {
      eyebrow: "05 / Διαδικασία",
      heading: "Ξεκάθαρα βήματα από την ιδέα μέχρι το launch",
      intro:
        "Χωρίς ασαφείς χρόνους. Κάθε έργο ακολουθεί συγκεκριμένα στάδια με γραπτά παραδοτέα.",
      artifactLabel: "Παραδοτέο σταδίου",
      steps: [
        {
          number: "01",
          phase: "Ανάλυση & Προσφορά",
          duration: "Ημέρες 1 – 3",
          description:
            "Ορίζουμε στόχους, κοινό και δομή. Λαμβάνετε γραπτή πρόταση με παραδοτέα, χρονοδιάγραμμα και ενδεικτική τιμή.",
          artifact: "Προδιαγραφές, sitemap & προσφορά",
        },
        {
          number: "02",
          phase: "Σχεδιασμός UI",
          duration: "Εβδομάδα 1 – 2",
          description:
            "Σχεδιάζουμε τις βασικές σελίδες με πραγματικό περιεχόμενο — όχι γενικόλογα wireframes.",
          artifact: "Design system & εγκεκριμένες σελίδες",
        },
        {
          number: "03",
          phase: "Ανάπτυξη",
          duration: "Εβδομάδα 2 – 5",
          description:
            "Καθαρή υλοποίηση σε TypeScript με CMS, πληρωμές, analytics και τεχνικό SEO. Ζωντανό staging σε όλη τη διάρκεια.",
          artifact: "Staging URL & τακτικές ενημερώσεις",
        },
        {
          number: "04",
          phase: "Launch & Παράδοση",
          duration: "Τελική Εβδομάδα",
          description:
            "Έλεγχος συσκευών, βελτιστοποίηση ταχύτητας, σύνδεση domain και 30 ημέρες υποστήριξη μετά τη δημοσίευση.",
          artifact: "Δημοσίευση, Git repo & 30 ημέρες support",
        },
      ],
    },
    packagesSection: {
      eyebrow: "06 / Πακέτα",
      heading: "Ενδεικτικό κόστος ανά έργο",
      intro:
        "Συγκρίνετε τρία ενδεικτικά σενάρια για το site σας. Δείτε τι περιλαμβάνει το καθένα και συζητήστε μαζί μας τι ταιριάζει στο δικό σας έργο.",
      recommendedTag: "Πρόταση",
      timelineLabel: "Χρόνος παράδοσης",
      ctaLabel: "Με ενδιαφέρει",
      customNote:
        "Χρειάζεστε κάτι διαφορετικό; Περιγράψτε μας την ιδέα σας για μια πρώτη συζήτηση χωρίς δέσμευση.",
      vatExLabel: "Χωρίς ΦΠΑ",
      vatIncLabel: "Με ΦΠΑ",
      vatNoteEx: "Οι τιμές δεν περιλαμβάνουν ΦΠΑ 24%.",
      vatNoteInc: "Οι τιμές περιλαμβάνουν ΦΠΑ 24%.",
      fromPrefix: "Από ",
      items: [
        {
          id: "start-landing",
          name: "Start / Landing",
          label: "Για γρήγορη online παρουσία",
          price: "€150",
          amountExVat: 150,
          billingNote: "Ενδεικτικό κόστος · Χωρίς δέσμευση",
          description:
            "Μία δυνατή σελίδα με καθαρό μήνυμα, φόρμα επικοινωνίας και mobile-first εμφάνιση.",
          features: [
            "1 responsive σελίδα",
            "Φόρμα επικοινωνίας",
            "Βασικό SEO & ταχύτητα",
            "Σύνδεση domain",
            "Πλήρης ιδιοκτησία",
          ],
          timeline: "3 – 7 ημέρες",
          interestValue: "website",
        },
        {
          id: "business-website",
          name: "Business Website",
          label: "Για επαγγελματίες & επιχειρήσεις",
          price: "€450",
          amountExVat: 450,
          billingNote: "Ενδεικτικό κόστος · Χωρίς δέσμευση",
          description:
            "Εταιρικό site έως ~5 σελίδες που χτίζει εμπιστοσύνη και φέρνει αιτήματα.",
          features: [
            "Έως 5 responsive σελίδες",
            "Εύκολη ενημέρωση περιεχομένου",
            "Φόρμα με ειδοποιήσεις",
            "Τεχνικό SEO βασικό",
            "30 ημέρες υποστήριξη",
          ],
          timeline: "1 – 3 εβδομάδες",
          recommended: true,
          interestValue: "website",
        },
        {
          id: "commerce-full",
          name: "Commerce / Full Site",
          label: "Για πολυσέλιδα ή μικρό e-shop",
          price: "€900",
          amountExVat: 900,
          billingNote: "Ενδεικτικό κόστος · Χωρίς δέσμευση",
          description:
            "Μεγαλύτερο site ή entry e-shop με κατάλογο και καθαρό checkout.",
          features: [
            "Πολυσέλιδο ή μικρό e-shop",
            "Πληρωμές όπου χρειάζεται",
            "Κατάλογος προϊόντων/υπηρεσιών",
            "Δίγλωσση επιλογή",
            "30 ημέρες υποστήριξη",
          ],
          timeline: "2 – 5 εβδομάδες",
          interestValue: "ecommerce",
        },
      ],
    },
    hostingSection: {
      eyebrow: "Hosting",
      heading: "Hosting, όπως σας βολεύει",
      intro: "Το domain μένει πάντα δικό σας. Διαλέξτε φιλοξενία μαζί μας ή στον δικό σας server.",
      options: [
        {
          id: "with-us",
          title: "Μαζί μας",
          price: "€90",
          amountExVat: 90,
          billingNote: "/ χρόνο · χωρίς ΦΠΑ",
          features: [
            "Hosting + βασική φροντίδα",
            "SSL, backups, ενημερώσεις",
            "Το domain μένει δικό σας",
          ],
        },
        {
          id: "own-server",
          title: "Δικός σας server",
          price: "€150",
          amountExVat: 150,
          billingNote: "/ χρόνο · τυπικές αναβαθμίσεις",
          features: [
            "Πλήρης ιδιοκτησία & πρόσβαση",
            "Στήσιμο και μεταφορά από εμάς",
            "Τυπικές αναβαθμίσεις όποτε χρειάζεται",
          ],
        },
      ],
    },
    faqSection: {
      eyebrow: "07 / Ερωτήσεις",
      heading: "Πρακτικές διευκρινίσεις",
      items: [
        {
          question: "Οι τιμές περιλαμβάνουν ΦΠΑ;",
          answer:
            "Τα ποσά είναι ενδεικτικά. Ο διακόπτης δείχνει πώς αλλάζει ο υπολογισμός με ΦΠΑ 24%. Η επιλογή πακέτου δεν δημιουργεί χρέωση.",
        },
        {
          question: "Τι περιλαμβάνουν τα τρία πακέτα;",
          answer:
            "Start/Landing €150: μία σελίδα + φόρμα. Business €450: έως ~5 σελίδες, ενημέρωση περιεχομένου, SEO βασικό, 30 ημέρες support. Commerce/Full €900: πολυσέλιδο ή μικρό e-shop με checkout όπου χρειάζεται.",
        },
        {
          question: "Σε πόσο καιρό παραδίδεται;",
          answer:
            "Landing συνήθως σε 3–7 ημέρες, Business σε 1–3 εβδομάδες, Commerce/Full σε 2–5 εβδομάδες — ανάλογα με το πόσο γρήγορα δίνετε υλικό (κείμενα, φωτογραφίες, logo).",
        },
        {
          question: "Πώς συζητάμε την ιδέα μου;",
          answer:
            "Στείλτε μια σύντομη περιγραφή του έργου σας. Θα επικοινωνήσουμε μαζί σας για να συζητήσουμε τις ανάγκες σας, τον χρόνο και το ενδεικτικό κόστος.",
        },
        {
          question: "Η αποστολή αιτήματος με δεσμεύει;",
          answer:
            "Όχι. Η φόρμα ανοίγει μια συζήτηση χωρίς παραγγελία ή πληρωμή. Μια μελλοντική συνεργασία απαιτεί ξεχωριστή συμφωνία αφού ολοκληρωθεί η έναρξη δραστηριότητας.",
        },
      ],
    },
    contactSection: {
      eyebrow: "08 / Επικοινωνία",
      heading: "Πείτε μας τι θέλετε να φτιάξουμε",
      intro:
        "Ξεκινήστε ένα σύντομο brief ή καλέστε απευθείας. Απαντάμε προσωπικά εντός μίας εργάσιμης ημέρας.",
      startCta: "Συζητήστε το έργο σας",
      ctaBandTitle: "Συζητήστε το έργο σας",
      callLabel: "Κλήση",
      emailLabel: "Email",
      mapsLabel: "Οδηγίες",
      landlineLabel: "Σταθερό",
      mobileLabel: "Κινητό",
      addressLabel: "Διεύθυνση",
      copyLabel: "Αντιγραφή",
      copiedLabel: "Αντιγράφηκε",
      hoursLabel: "Ωράριο",
      formPageLink: "Σύντομη φόρμα επικοινωνίας",
    },
    contactPage: {
      eyebrow: "Επικοινωνία",
      heading: "Πες μας τι χρειάζεσαι",
      intro: "Πείτε μας τι έχετε στο μυαλό σας. Η επικοινωνία είναι χωρίς δέσμευση και δεν αποτελεί παραγγελία.",
      nameLabel: "Όνομα *",
      phoneLabel: "Τηλέφωνο *",
      emailLabel: "Email *",
      messageLabel: "Μήνυμα",
      messagePlaceholder: "Τι θέλετε να φτιάξουμε;",
      consentPrefix: "Αποδέχομαι την",
      consentPrivacy: "Πολιτική Απορρήτου",
      consentAnd: "και τους",
      consentTerms: "Όρους Χρήσης",
      submitLabel: "Αποστολή",
      submittingLabel: "Αποστολή…",
      successTitle: "Το μήνυμα στάλθηκε",
      successBody: "Θα επικοινωνήσουμε προσωπικά εντός μίας εργάσιμης ημέρας.",
      errorGeneric: "Κάτι πήγε στραβά. Δοκιμάστε ξανά ή καλέστε μας.",
    },
    footer: {
      tagline: "Ιστοσελίδες, e-shops και ψηφιακή προώθηση για επιχειρήσεις.",
      rights: "MEINDESK Studio. Με επιφύλαξη παντός δικαιώματος.",
      navigationHeading: "Στούντιο",
      connectHeading: "Επικοινωνία",
      legalHeading: "Νομικά",
      backToTop: "Επιστροφή στην κορυφή",
    },
    festive: {
      bannerMessage:
        "Καλά Χριστούγεννα από το MEINDESK Studio — δέντρα αναμμένα, το στούντιο ανοιχτό. Ξεκινήστε το site σας αυτές τις γιορτές.",
      bannerCta: "Συζητήστε την ιδέα σας",
      dismissLabel: "Κλείσιμο",
    },
    legalPages: STUDIO_LEGAL_PAGES.el,
    wizard: {
      exitLabel: "Έξοδος",
      saveExitLabel: "Αποθήκευση & έξοδος",
      nextLabel: "Επόμενο",
      backLabel: "Πίσω",
      skipLabel: "Παράλειψη",
      submitLabel: "Αποστολή ενδιαφέροντος",
      submittingLabel: "Αποστολή...",
      successTitle: "Το αίτημά σας καταχωρήθηκε",
      successBody:
        "Ευχαριστούμε. Έχουμε λάβει το brief σας και θα επικοινωνήσουμε προσωπικά εντός μίας εργάσιμης ημέρας.",
      referenceLabel: "Κωδικός αναφοράς",
      homeLabel: "Αρχική",
      anotherLabel: "Νέο αίτημα",
      callUsLabel: "Καλέστε μας",
      stepOfLabel: "Βήμα {current} από {total}",
      briefHeading: "Το brief σας",
      nextStepsHeading: "Τι ακολουθεί",
      nextSteps: [
        {
          title: "Επιβεβαίωση",
          description: "Λαμβάνετε email επιβεβαίωσης με τον κωδικό αναφοράς.",
        },
        {
          title: "Σύντομη κλήση",
          description: "Επικοινωνούμε εντός 1 εργάσιμης για να ξεκαθαρίσουμε το scope.",
        },
        {
          title: "Πρόταση",
          description: "Λαμβάνετε γραπτή πρόταση με παραδοτέα, χρόνος και τιμή.",
        },
      ],
      emptyBrief: "Οι επιλογές σας εμφανίζονται εδώ καθώς προχωράτε.",
      steps: {
        type: {
          title: "Τι θέλετε να φτιάξουμε;",
          description: "Επιλέξτε τον τύπο έργου που ταιριάζει καλύτερα στην ανάγκη σας.",
        },
        industry: {
          title: "Σε ποιον κλάδο ανήκετε;",
          description: "Βοηθά να προσαρμόσουμε δομή, περιεχόμενο και demo αναφοράς.",
        },
        features: {
          title: "Ποιες λειτουργίες χρειάζεστε;",
          description: "Επιλέξτε όσα ισχύουν — μπορείτε να προσθέσετε λεπτομέρειες αργότερα.",
        },
        scope: {
          title: "Έκταση & υπάρχον υλικό",
          description: "Πόσες σελίδες περίπου και τι υλικό έχετε ήδη έτοιμο.",
        },
        timeline: {
          title: "Χρόνος & budget",
          description: "Πότε θέλετε να είστε live και ποιο εύρος επένδυσης έχετε στο μυαλό σας.",
        },
        contact: {
          title: "Τα στοιχεία σας",
          description: "Πώς θα επικοινωνήσουμε για το επόμενο βήμα.",
        },
        review: {
          title: "Ανασκόπηση brief",
          description: "Ελέγξτε τα στοιχεία πριν την αποστολή. Μπορείτε να επεξεργαστείτε κάθε ενότητα.",
        },
      },
      types: [
        {
          id: "website",
          title: "Ιστοσελίδα",
          description: "Εταιρική / εμπορική παρουσία",
          image: "/studio/start/types/website.jpg",
        },
        {
          id: "ecommerce",
          title: "E-shop",
          description: "Ηλεκτρονικό κατάστημα",
          image: "/studio/start/types/ecommerce.jpg",
        },
        {
          id: "webapp",
          title: "Web εφαρμογή",
          description: "Portal, SaaS, εργαλείο",
          image: "/studio/start/types/webapp.jpg",
        },
        {
          id: "demo",
          title: "Έτοιμο demo",
          description: "Προσαρμογή από demo.meindesk.gr",
          image: "/studio/start/types/demo.jpg",
        },
        {
          id: "refresh",
          title: "Ανανέωση site",
          description: "Redesign υπάρχοντος",
          image: "/studio/start/types/refresh.jpg",
        },
        {
          id: "retainer",
          title: "Μηνιαία υποστήριξη",
          description: "Συνεχής design & dev",
          image: "/studio/start/types/retainer.jpg",
        },
        {
          id: "pda",
          title: "PDA Services",
          description: "Παραγγελιοληψία εστίασης",
          image: "/studio/start/types/webapp.jpg",
        },
      ],
      industries: [
        { id: "katalyma", title: "Κατάλυμα", image: "/studio/start/industries/katalyma.jpg" },
        { id: "ktiniatreio", title: "Κτηνιατρείο", image: "/studio/start/industries/ktiniatreio.jpg" },
        { id: "kommotirio", title: "Κομμωτήριο", image: "/studio/start/industries/kommotirio.jpg" },
        { id: "taverna", title: "Ταβέρνα", image: "/studio/start/industries/taverna.jpg" },
        {
          id: "enoikiasi-autokiniton",
          title: "Ενοικίαση αυτοκινήτων",
          image: "/studio/start/industries/enoikiasi-autokiniton.jpg",
        },
        { id: "choros-gamou", title: "Χώρος γάμου", image: "/studio/start/industries/choros-gamou.jpg" },
        { id: "odontiatreio", title: "Οδοντιατρείο", image: "/studio/start/industries/odontiatreio.jpg" },
        { id: "asfalistiko", title: "Ασφαλιστικό", image: "/studio/start/industries/asfalistiko.jpg" },
        { id: "pilates", title: "Pilates / Fitness", image: "/studio/start/industries/pilates.jpg" },
        { id: "synergeio", title: "Συνεργείο", image: "/studio/start/industries/synergeio.jpg" },
        {
          id: "metallika-ktiria",
          title: "Μεταλλικά κτίρια",
          image: "/studio/start/industries/metallika-ktiria.jpg",
        },
        { id: "farmakeio", title: "Φαρμακείο", image: "/studio/start/industries/farmakeio.jpg" },
        { id: "other", title: "Άλλο", image: "/studio/start/industries/other.jpg" },
      ],
      features: [
        { id: "bookings", label: "Κρατήσεις / Ραντεβού" },
        { id: "payments", label: "Πληρωμές online" },
        { id: "i18n", label: "Πολυγλωσσία" },
        { id: "blog", label: "Blog / Άρθρα" },
        { id: "map", label: "Χάρτης" },
        { id: "seo", label: "SEO" },
        { id: "cms", label: "Διαχείριση περιεχομένου" },
        { id: "gallery", label: "Γκαλερί" },
      ],
      pagesLabel: "Πόσες σελίδες περίπου;",
      pagesOptions: [
        { value: "1-3", label: "1 – 3 (landing / μικρό)" },
        { value: "4-7", label: "4 – 7 (τυπικό εταιρικό)" },
        { value: "8-15", label: "8 – 15 (μεγάλο site)" },
        { value: "15+", label: "15+ / εφαρμογή" },
      ],
      assetsLabel: "Τι υλικό έχετε ήδη;",
      assetsOptions: [
        { id: "logo", label: "Logo" },
        { id: "copy", label: "Κείμενα" },
        { id: "photos", label: "Φωτογραφίες" },
        { id: "domain", label: "Domain" },
        { id: "none", label: "Τίποτα ακόμα" },
      ],
      domainLabel: "Υπάρχον domain (προαιρετικό)",
      domainPlaceholder: "company.gr",
      timelineLabel: "Πότε θέλετε να είστε live;",
      timelineOptions: [
        { value: "asap", label: "Το συντομότερο" },
        { value: "2-4w", label: "2 – 4 εβδομάδες" },
        { value: "1-2m", label: "1 – 2 μήνες" },
        { value: "flexible", label: "Ευέλικτο" },
      ],
      budgetLabel: "Εκτιμώμενο budget",
      budgetOptions: [
        { value: "under-150", label: "Έως €150" },
        { value: "150-450", label: "€150 – €450" },
        { value: "450-900", label: "€450 – €900" },
        { value: "900-1000", label: "€900 – €1.000" },
        { value: "1000+", label: "€1.000+ / custom" },
        { value: "unsure", label: "Δεν είμαι σίγουρος" },
      ],
      nameLabel: "Ονοματεπώνυμο *",
      phoneLabel: "Τηλέφωνο *",
      emailLabel: "Email *",
      companyLabel: "Επιχείρηση",
      preferredContactLabel: "Προτιμώμενη επικοινωνία",
      preferredOptions: [
        { value: "phone", label: "Τηλέφωνο" },
        { value: "email", label: "Email" },
        { value: "either", label: "Ό,τι βολεύει" },
      ],
      messageLabel: "Μήνυμα / λεπτομέρειες",
      messagePlaceholder: "Περιγράψτε σύντομα τι θέλετε να πετύχετε...",
      reviewEdit: "Επεξεργασία",
    },
  },

  en: {
    contact: {
      person: "Anastasios Meintanis",
      brand: "MEINDESK",
      subBrand: "Studio",
      email: "hello@meindesk.gr",
      phoneMobile: "+30 698 687 1900",
      addressLine: "Elis",
      city: "Amaliada",
      postalCode: "272 00",
      mapsUrl: "https://maps.google.com/?q=Amaliada+Greece",
      mapsEmbedUrl:
        "https://www.google.com/maps?q=Αμαλιάδα+27200&output=embed",
      responseTime: "Replies within one business day",
      workingHours: "Mon – Fri · 09:30 – 18:30 EET",
      locationLabel: "Amaliada, Greece — Working nationwide",
    },
    nav: {
      services: "Services",
      demos: "Ready Sites",
      work: "Work",
      process: "Process",
      pricing: "Packages",
      cta: "Get in touch",
    },
    hero: {
      eyebrow: "MEINDESK STUDIO — DESIGN & ENGINEERING",
      badge: "Selected projects",
      titleStart: "We design websites ",
      titleMid: " and online stores ",
      titleEnd: "for your business",
      description:
        "Explore selected work, try the demos and tell us what your business needs.",
      primaryCta: "Discuss your project",
      secondaryCta: "Browse ready sites",
      counters: [
        { value: "4", label: "Live client projects" },
        { value: "12", label: "Industry demos" },
        { value: "24h", label: "First response time" },
      ],
      trust: [
        { icon: "bookmark", label: "Experienced team" },
        { icon: "message", label: "Tailored support" },
        { icon: "sparkles", label: "Industry focus" },
      ],
      liveBadge: "Live · greece-tours.efindly.gr",
      demosBadge: "12 ready demos",
    },
    clientsSection: {
      eyebrow: "Clients",
      heading: "Trusted by",
    },
    servicesMarquee: [
      "Websites",
      "E-commerce",
      "PDA Services",
      "Web Apps",
      "SEO",
      "Bookings",
      "Maintenance",
      "Landing Pages",
      "Portals",
      "Analytics",
    ],
    servicesSection: {
      eyebrow: "01 / Services",
      heading: "What we design and build",
      intro:
        "From landing pages and business sites to storefronts, cafeteria PDA ordering, and digital ads — clean code and clear pricing.",
      deliverablesLabel: "Key deliverables",
      timelineLabel: "Typical timeline",
      investmentLabel: "Starting investment",
      actionLabel: "Start with this",
      items: [
        {
          id: "brand-websites",
          index: "01",
          title: "Landing & Business Websites",
          subtitle: "Landing pages, company sites, professionals",
          description:
            "A clear online presence that wins inquiries — from a single page to a full business site.",
          deliverables: [
            "Responsive design",
            "Essential technical SEO",
            "Contact form",
            "Fast load performance",
          ],
          timeline: "1 – 3 weeks",
          startingPrice: "From €150",
          amountExVat: 150,
          fromPrefix: true,
          interestValue: "website",
        },
        {
          id: "ecommerce-storefronts",
          index: "02",
          title: "E-Commerce & Multi-page Sites",
          subtitle: "Small shops, catalogs, larger sites",
          description:
            "A multi-page presence or entry storefront with payments and a clean checkout.",
          deliverables: [
            "Catalog / pages",
            "Checkout when needed",
            "Notifications",
            "Optional bilingual setup",
          ],
          timeline: "2 – 5 weeks",
          startingPrice: "From €900",
          amountExVat: 900,
          fromPrefix: true,
          interestValue: "ecommerce",
        },
        {
          id: "digital-ads",
          index: "03",
          title: "Digital Ads & Promotion",
          subtitle: "Campaign setup and budget management",
          description:
            "Set up and manage digital campaigns so your site brings real inquiries.",
          deliverables: [
            "Account setup",
            "Campaign creation",
            "Performance tracking",
            "Optimizations by budget",
          ],
          timeline: "Ongoing / monthly",
          startingPrice: "From €150",
          amountExVat: 150,
          fromPrefix: true,
          interestValue: "ads",
        },
        {
          id: "studio-retainer",
          index: "04",
          title: "Care & Iteration",
          subtitle: "Monthly support on request",
          description:
            "Small updates, new pages, and technical care after launch — scoped together with you.",
          deliverables: [
            "Content updates",
            "Small UX fixes",
            "Speed checks",
            "Direct communication",
          ],
          timeline: "Monthly · Flexible",
          startingPrice: "On request",
          amountExVat: null,
          interestValue: "retainer",
        },
        {
          id: "pda-services",
          index: "05",
          title: "PDA Services",
          subtitle: "Wireless ordering for cafes & restaurants",
          description:
            "Commercial PDA / POS: tables, orders, payments, and realtime sync — paperless floor service.",
          deliverables: [
            "Service application",
            "Tables & billing",
            "Modifiers & catalog",
            "Payments & sync",
          ],
          timeline: "Venue-based setup",
          startingPrice: "On request",
          amountExVat: null,
          interestValue: "pda",
        },
      ],
    },
    demosSection: {
      eyebrow: "02 / Ready Sites",
      heading: "Industry demos — ready to customize",
      intro:
        "Explore the demos by industry and tell us which one fits your idea.",
      filters: [
        { id: "all", label: "All" },
        { id: "hospitality", label: "Hospitality" },
        { id: "health", label: "Health" },
        { id: "beauty", label: "Beauty" },
        { id: "food", label: "Food" },
        { id: "auto", label: "Auto" },
        { id: "events", label: "Events" },
        { id: "services", label: "Services" },
        { id: "fitness", label: "Fitness" },
        { id: "industry", label: "Industry" },
      ],
      liveLabel: "View live",
      wantLabel: "I want this",
      items: DEMOS.map((d) => ({
        ...d,
        categoryLabel:
          d.category === "hospitality"
            ? "Hospitality"
            : d.category === "health"
              ? "Health"
              : d.category === "beauty"
                ? "Beauty"
                : d.category === "food"
                  ? "Food"
                  : d.category === "auto"
                    ? "Auto"
                    : d.category === "events"
                      ? "Events"
                      : d.category === "services"
                        ? "Services"
                        : d.category === "fitness"
                          ? "Fitness"
                          : "Industry",
        title:
          d.slug === "katalyma"
            ? "Guesthouse / Stay"
            : d.slug === "ktiniatreio"
              ? "Veterinary clinic"
              : d.slug === "kommotirio"
                ? "Hair salon"
                : d.slug === "taverna"
                  ? "Restaurant / Taverna"
                  : d.slug === "enoikiasi-autokiniton"
                    ? "Car rental"
                    : d.slug === "choros-gamou"
                      ? "Wedding venue"
                      : d.slug === "odontiatreio"
                        ? "Dental clinic"
                        : d.slug === "asfalistiko"
                          ? "Insurance office"
                          : d.slug === "pilates"
                            ? "Pilates studio"
                            : d.slug === "synergeio"
                              ? "Auto workshop"
                              : d.slug === "metallika-ktiria"
                                ? "Steel buildings"
                                : "Pharmacy",
        tagline:
          d.slug === "katalyma"
            ? "Direct bookings, rooms, and local guide."
            : d.slug === "ktiniatreio"
              ? "Services, appointments, and trust for pet owners."
              : d.slug === "kommotirio"
                ? "Services, pricing, and online booking."
                : d.slug === "taverna"
                  ? "Menu, table booking, and venue story."
                  : d.slug === "enoikiasi-autokiniton"
                    ? "Fleet, availability, and reservation form."
                    : d.slug === "choros-gamou"
                      ? "Packages, gallery, and availability inquiry."
                      : d.slug === "odontiatreio"
                        ? "Treatments, team, and online appointments."
                        : d.slug === "asfalistiko"
                          ? "Products, quotes, and lead capture."
                          : d.slug === "pilates"
                            ? "Classes, schedule, and memberships."
                            : d.slug === "synergeio"
                              ? "Service list, booking, and contact."
                              : d.slug === "metallika-ktiria"
                                ? "Projects, specs, and B2B contact."
                                : "Services, products, and local presence.",
      })),
    },
    workSection: {
      eyebrow: "03 / Selected Work",
      heading: "Real projects in production",
      intro: "Live sites and platforms designed and engineered for real clients.",
      visitLabel: "Visit site",
      items: [
        {
          id: "greece-tours",
          name: "Greece Athens Transfers & Tours",
          sector: "Transfers & Tours",
          url: "https://greece-tours.efindly.gr",
          domain: "greece-tours.efindly.gr",
          initials: "GT",
          favicon: "https://greece-tours.efindly.gr/favicon.ico",
          summary:
            "Tour and transfer platform with online bookings, packages, and Athens routes.",
          deliverable: "Custom Next.js tour platform · bookings · SEO",
          image: "/studio/work/greece-tours.jpg",
          imageFull: "/studio/work/greece-tours-full.jpg",
          featured: true,
        },
        {
          id: "sophia-platanisioti",
          name: "Sophia Platanisioti",
          sector: "Mental Health",
          url: "https://sophiaplatanisioti.gr",
          domain: "sophiaplatanisioti.gr",
          initials: "SP",
          favicon: "https://www.google.com/s2/favicons?domain=sophiaplatanisioti.gr&sz=64",
          summary:
            "Professional presence for a mental health counselor with clear services and contact flow.",
          deliverable: "Brand website · CMS · bilingual structure",
          image: "/studio/work/sophia-platanisioti.jpg",
          imageFull: "/studio/work/sophia-platanisioti-full.jpg",
        },
        {
          id: "efindly",
          name: "Efindly",
          sector: "Marketplace / Platform",
          url: "https://efindly.gr",
          domain: "efindly.gr",
          initials: "EF",
          favicon: "https://www.google.com/s2/favicons?domain=efindly.gr&sz=64",
          summary:
            "Service discovery and operations platform with complex workflows and admin tools.",
          deliverable: "Full-stack platform · auth · dashboards",
          image: "/studio/work/efindly.jpg",
          imageFull: "/studio/work/efindly-full.jpg",
        },
        {
          id: "lifesquare",
          name: "Life Square",
          sector: "Live Photo Platform",
          url: "https://lifesquare.gr",
          domain: "lifesquare.gr",
          initials: "LS",
          favicon: "https://www.google.com/s2/favicons?domain=lifesquare.gr&sz=64",
          summary:
            "Live photo and slideshow platform for weddings and events — QR upload, no app required.",
          deliverable: "Real-time web product · QR flow · TV display",
          image: "/studio/work/lifesquare.jpg",
          imageFull: "/studio/work/lifesquare-full.jpg",
        },
      ],
    },
    testimonialsSection: {
      eyebrow: "04 / Trusted By",
      heading: "What partners say",
      draftNote: "DRAFT — copy pending client approval / replacement with real quotes.",
      items: [
        {
          id: "t-gat",
          quote:
            "From day one we worked with a clear plan. The booking platform is stable and guests find what they need quickly.",
          name: "Greece Athens Transfers Team",
          role: "Transfers & Tours",
          project: "greece-tours.efindly.gr",
          draft: true,
        },
        {
          id: "t-sophia",
          quote:
            "The site reflects exactly how I want to present my work — calm, professional, and easy to update.",
          name: "Sophia Platanisioti",
          role: "Mental Health Counselor",
          project: "sophiaplatanisioti.gr",
          draft: true,
        },
        {
          id: "t-efindly",
          quote:
            "We needed more than a brochure site. We got a real platform with admin tools, workflows, and room to grow.",
          name: "Efindly Team",
          role: "Product Platform",
          project: "efindly.gr",
          draft: true,
        },
        {
          id: "t-life",
          quote:
            "Life Square had to be simple for guests and reliable during live events. That is exactly what shipped.",
          name: "Life Square",
          role: "Live Photo Product",
          project: "lifesquare.gr",
          draft: true,
        },
      ],
    },
    processSection: {
      eyebrow: "05 / Process",
      heading: "Structured from brief to launch",
      intro: "No vague timelines. Every engagement runs on clear milestones and written deliverables.",
      artifactLabel: "Milestone deliverable",
      steps: [
        {
          number: "01",
          phase: "Discovery & Quote",
          duration: "Days 1 – 3",
          description:
            "We align on goals, audience, and structure. You receive a written proposal with deliverables, dates, and estimated costs.",
          artifact: "Scope, sitemap & cost estimate",
        },
        {
          number: "02",
          phase: "Interface Design",
          duration: "Week 1 – 2",
          description:
            "We design key pages with real content — never placeholder wireframes.",
          artifact: "Design system & approved layouts",
        },
        {
          number: "03",
          phase: "Engineering",
          duration: "Week 2 – 5",
          description:
            "Clean TypeScript implementation with CMS, payments, analytics, and technical SEO. Live staging throughout.",
          artifact: "Staging URL & weekly builds",
        },
        {
          number: "04",
          phase: "Launch & Handover",
          duration: "Final Week",
          description:
            "Device QA, speed tuning, DNS cutover, and 30 days of post-launch support.",
          artifact: "Production launch, Git repo & 30-day support",
        },
      ],
    },
    packagesSection: {
      eyebrow: "06 / Packages",
      heading: "Plan your website budget",
      intro:
        "Compare three example website packages and tell us which features matter to you.",
      recommendedTag: "Suggested",
      timelineLabel: "Delivery",
      ctaLabel: "Discuss this package",
      customNote:
        "Have something different in mind? Send us your idea for an initial conversation with no commitment.",
      vatExLabel: "Ex-VAT",
      vatIncLabel: "Inc. VAT",
      vatNoteEx: "Prices do not include 24% VAT.",
      vatNoteInc: "Prices include 24% VAT.",
      fromPrefix: "From ",
      items: [
        {
          id: "start-landing",
          name: "Start / Landing",
          label: "For a fast online presence",
          price: "€150",
          amountExVat: 150,
          billingNote: "Estimated cost · No commitment",
          description:
            "One strong page with a clear message, contact form, and mobile-first layout.",
          features: [
            "1 responsive page",
            "Contact form",
            "Essential SEO & speed",
            "Domain connection",
            "Full ownership",
          ],
          timeline: "3 – 7 days",
          interestValue: "website",
        },
        {
          id: "business-website",
          name: "Business Website",
          label: "For professionals & businesses",
          price: "€450",
          amountExVat: 450,
          billingNote: "Estimated cost · No commitment",
          description:
            "A business site of up to ~5 pages that builds trust and wins inquiries.",
          features: [
            "Up to 5 responsive pages",
            "Easy content updates",
            "Form with notifications",
            "Essential technical SEO",
            "30-day support",
          ],
          timeline: "1 – 3 weeks",
          recommended: true,
          interestValue: "website",
        },
        {
          id: "commerce-full",
          name: "Commerce / Full Site",
          label: "For multi-page or small e-shop",
          price: "€900",
          amountExVat: 900,
          billingNote: "Estimated cost · No commitment",
          description:
            "A larger site or entry storefront with catalog and clean checkout.",
          features: [
            "Multi-page or small e-shop",
            "Payments when needed",
            "Product/service catalog",
            "Optional bilingual",
            "30-day support",
          ],
          timeline: "2 – 5 weeks",
          interestValue: "ecommerce",
        },
      ],
    },
    hostingSection: {
      eyebrow: "Hosting",
      heading: "Hosting, your way",
      intro: "Your domain always stays yours. Host with us or on your own server.",
      options: [
        {
          id: "with-us",
          title: "With us",
          price: "€90",
          amountExVat: 90,
          billingNote: "/ year · ex-VAT",
          features: [
            "Hosting + basic care",
            "SSL, backups, updates",
            "Domain stays yours",
          ],
        },
        {
          id: "own-server",
          title: "Your own server",
          price: "€150",
          amountExVat: 150,
          billingNote: "/ year · standard upgrades",
          features: [
            "Full ownership & access",
            "We set up and migrate",
            "Standard upgrades when needed",
          ],
        },
      ],
    },
    faqSection: {
      eyebrow: "07 / Questions",
      heading: "Practical details",
      items: [
        {
          question: "Do prices include VAT?",
          answer:
            "Prices are estimates. The toggle illustrates the effect of 24% VAT. Choosing a package does not create a charge.",
        },
        {
          question: "What do the three packages include?",
          answer:
            "Start/Landing €150: one page + form. Business €450: up to ~5 pages, content updates, essential SEO, 30-day support. Commerce/Full €900: multi-page or small e-shop with checkout when needed.",
        },
        {
          question: "How fast is delivery?",
          answer:
            "Landing usually in 3–7 days, Business in 1–3 weeks, Commerce/Full in 2–5 weeks — depending on how quickly you provide copy, photos, and logo.",
        },
        {
          question: "How can we discuss my idea?",
          answer:
            "Send a short description of your project. We’ll get in touch to discuss your needs, timing and estimated cost.",
        },
        {
          question: "Does an inquiry commit me to anything?",
          answer:
            "No. Sending a message starts a conversation without an order or payment. Any future engagement requires a separate agreement after business registration.",
        },
      ],
    },
    contactSection: {
      eyebrow: "08 / Contact",
      heading: "Tell us what you want to build",
      intro:
        "Start a short brief or call us directly. We reply personally within one business day.",
      startCta: "Discuss your project",
      ctaBandTitle: "Discuss your project",
      callLabel: "Call",
      emailLabel: "Email",
      mapsLabel: "Directions",
      landlineLabel: "Landline",
      mobileLabel: "Mobile",
      addressLabel: "Address",
      copyLabel: "Copy",
      copiedLabel: "Copied",
      hoursLabel: "Hours",
      formPageLink: "Short contact form",
    },
    contactPage: {
      eyebrow: "Contact",
      heading: "Tell us what you need",
      intro: "Tell us what you have in mind. Your message is a non-binding inquiry and does not place an order.",
      nameLabel: "Name *",
      phoneLabel: "Phone *",
      emailLabel: "Email *",
      messageLabel: "Message",
      messagePlaceholder: "What do you want to build?",
      consentPrefix: "I accept the",
      consentPrivacy: "Privacy Policy",
      consentAnd: "and the",
      consentTerms: "Terms of Use",
      submitLabel: "Send",
      submittingLabel: "Sending…",
      successTitle: "Message sent",
      successBody: "We will reply personally within one business day.",
      errorGeneric: "Something went wrong. Try again or call us.",
    },
    footer: {
      tagline: "Websites, storefronts, and digital promotion for businesses.",
      rights: "MEINDESK Studio. All rights reserved.",
      navigationHeading: "Studio",
      connectHeading: "Connect",
      legalHeading: "Legal",
      backToTop: "Back to top",
    },
    festive: {
      bannerMessage:
        "Happy holidays from MEINDESK Studio — lights on, studio open. Start your site this season.",
      bannerCta: "Discuss your idea",
      dismissLabel: "Dismiss",
    },
    legalPages: STUDIO_LEGAL_PAGES.en,
    wizard: {
      exitLabel: "Exit",
      saveExitLabel: "Save & exit",
      nextLabel: "Next",
      backLabel: "Back",
      skipLabel: "Skip",
      submitLabel: "Send inquiry",
      submittingLabel: "Sending...",
      successTitle: "Inquiry received",
      successBody:
        "Thank you. We have your brief and will reply personally within one business day.",
      referenceLabel: "Reference",
      homeLabel: "Home",
      anotherLabel: "New inquiry",
      callUsLabel: "Call us",
      stepOfLabel: "Step {current} of {total}",
      briefHeading: "Your brief",
      nextStepsHeading: "What happens next",
      nextSteps: [
        {
          title: "Confirmation",
          description: "You receive a confirmation email with your reference code.",
        },
        {
          title: "Short call",
          description: "We reach out within one business day to clarify scope.",
        },
        {
          title: "Proposal",
          description: "You get a written proposal with deliverables, timeline, and price.",
        },
      ],
      emptyBrief: "Your selections appear here as you go.",
      steps: {
        type: {
          title: "What do you want to build?",
          description: "Pick the project type that best matches your need.",
        },
        industry: {
          title: "Which industry are you in?",
          description: "Helps us tailor structure, content, and a reference demo.",
        },
        features: {
          title: "Which features do you need?",
          description: "Select all that apply — you can add detail later.",
        },
        scope: {
          title: "Scope & existing assets",
          description: "Rough page count and what materials you already have.",
        },
        timeline: {
          title: "Timeline & budget",
          description: "When you want to go live and your investment range.",
        },
        contact: {
          title: "Your details",
          description: "How we should reach you for the next step.",
        },
        review: {
          title: "Review your brief",
          description: "Check everything before submitting. You can edit each section.",
        },
      },
      types: [
        {
          id: "website",
          title: "Website",
          description: "Commercial / brand presence",
          image: "/studio/start/types/website.jpg",
        },
        {
          id: "ecommerce",
          title: "E-commerce",
          description: "Online storefront",
          image: "/studio/start/types/ecommerce.jpg",
        },
        {
          id: "webapp",
          title: "Web app",
          description: "Portal, SaaS, tool",
          image: "/studio/start/types/webapp.jpg",
        },
        {
          id: "demo",
          title: "Ready demo",
          description: "Customize from demo.meindesk.gr",
          image: "/studio/start/types/demo.jpg",
        },
        {
          id: "refresh",
          title: "Site refresh",
          description: "Redesign existing site",
          image: "/studio/start/types/refresh.jpg",
        },
        {
          id: "retainer",
          title: "Monthly support",
          description: "Ongoing design & dev",
          image: "/studio/start/types/retainer.jpg",
        },
        {
          id: "pda",
          title: "PDA Services",
          description: "Hospitality ordering system",
          image: "/studio/start/types/webapp.jpg",
        },
      ],
      industries: [
        { id: "katalyma", title: "Hospitality", image: "/studio/start/industries/katalyma.jpg" },
        { id: "ktiniatreio", title: "Veterinary", image: "/studio/start/industries/ktiniatreio.jpg" },
        { id: "kommotirio", title: "Hair salon", image: "/studio/start/industries/kommotirio.jpg" },
        { id: "taverna", title: "Restaurant", image: "/studio/start/industries/taverna.jpg" },
        {
          id: "enoikiasi-autokiniton",
          title: "Car rental",
          image: "/studio/start/industries/enoikiasi-autokiniton.jpg",
        },
        { id: "choros-gamou", title: "Wedding venue", image: "/studio/start/industries/choros-gamou.jpg" },
        { id: "odontiatreio", title: "Dental clinic", image: "/studio/start/industries/odontiatreio.jpg" },
        { id: "asfalistiko", title: "Insurance", image: "/studio/start/industries/asfalistiko.jpg" },
        { id: "pilates", title: "Pilates / Fitness", image: "/studio/start/industries/pilates.jpg" },
        { id: "synergeio", title: "Auto workshop", image: "/studio/start/industries/synergeio.jpg" },
        {
          id: "metallika-ktiria",
          title: "Steel buildings",
          image: "/studio/start/industries/metallika-ktiria.jpg",
        },
        { id: "farmakeio", title: "Pharmacy", image: "/studio/start/industries/farmakeio.jpg" },
        { id: "other", title: "Other", image: "/studio/start/industries/other.jpg" },
      ],
      features: [
        { id: "bookings", label: "Bookings / Appointments" },
        { id: "payments", label: "Online payments" },
        { id: "i18n", label: "Multi-language" },
        { id: "blog", label: "Blog / Articles" },
        { id: "map", label: "Map" },
        { id: "seo", label: "SEO" },
        { id: "cms", label: "Content management" },
        { id: "gallery", label: "Gallery" },
      ],
      pagesLabel: "About how many pages?",
      pagesOptions: [
        { value: "1-3", label: "1 – 3 (landing / small)" },
        { value: "4-7", label: "4 – 7 (typical company)" },
        { value: "8-15", label: "8 – 15 (large site)" },
        { value: "15+", label: "15+ / application" },
      ],
      assetsLabel: "What materials do you already have?",
      assetsOptions: [
        { id: "logo", label: "Logo" },
        { id: "copy", label: "Copy / text" },
        { id: "photos", label: "Photos" },
        { id: "domain", label: "Domain" },
        { id: "none", label: "Nothing yet" },
      ],
      domainLabel: "Existing domain (optional)",
      domainPlaceholder: "company.gr",
      timelineLabel: "When do you want to go live?",
      timelineOptions: [
        { value: "asap", label: "As soon as possible" },
        { value: "2-4w", label: "2 – 4 weeks" },
        { value: "1-2m", label: "1 – 2 months" },
        { value: "flexible", label: "Flexible" },
      ],
      budgetLabel: "Estimated budget",
      budgetOptions: [
        { value: "under-150", label: "Up to €150" },
        { value: "150-450", label: "€150 – €450" },
        { value: "450-900", label: "€450 – €900" },
        { value: "900-1000", label: "€900 – €1,000" },
        { value: "1000+", label: "€1,000+ / custom" },
        { value: "unsure", label: "Not sure yet" },
      ],
      nameLabel: "Full name *",
      phoneLabel: "Phone *",
      emailLabel: "Email *",
      companyLabel: "Company",
      preferredContactLabel: "Preferred contact",
      preferredOptions: [
        { value: "phone", label: "Phone" },
        { value: "email", label: "Email" },
        { value: "either", label: "Either" },
      ],
      messageLabel: "Message / details",
      messagePlaceholder: "Briefly describe what you want to achieve...",
      reviewEdit: "Edit",
    },
  },
}

export const WIZARD_FLOW = [
  "type",
  "industry",
  "features",
  "scope",
  "timeline",
  "contact",
  "review",
] as const

export type WizardStepKey = (typeof WIZARD_FLOW)[number]

export const OPTIONAL_WIZARD_STEPS = new Set<WizardStepKey>(["features", "scope"])
