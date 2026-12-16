export type StudioLang = "el" | "en"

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
  phoneLandline: string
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
  startingPrice: string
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
  price: string
  billingNote: string
  description: string
  features: string[]
  timeline: string
  recommended?: boolean
  interestValue: string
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
    items: StudioPackage[]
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
  }
  footer: {
    tagline: string
    rights: string
    navigationHeading: string
    connectHeading: string
    backToTop: string
  }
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
      phoneLandline: "+30 2622 027902",
      phoneMobile: "+30 698 687 1900",
      addressLine: "25ης Μαρτίου 24",
      city: "Αμαλιάδα",
      postalCode: "272 00",
      mapsUrl: "https://maps.google.com/?cid=13815235962565598799",
      mapsEmbedUrl:
        "https://www.google.com/maps?q=25ης+Μαρτίου+24,+Αμαλιάδα+27200&output=embed",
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
      cta: "Ξεκινήστε Έργο",
    },
    hero: {
      eyebrow: "MEINDESK STUDIO — ΣΧΕΔΙΑΣΜΟΣ & ΑΝΑΠΤΥΞΗ",
      badge: "5+ live έργα πελατών",
      titleStart: "Τίποτα σαν ένα στούντιο ",
      titleMid: " να σχεδιάζει προϊόντα ",
      titleEnd: "φτιαγμένα για να πουλάνε",
      description:
        "Ανεξάρτητο στούντιο στην Αμαλιάδα. Επαγγελματικές ιστοσελίδες, e-shops και web εφαρμογές με μετρήσιμο αποτέλεσμα — από το πρώτο brief μέχρι το launch.",
      primaryCta: "Ξεκινήστε Έργο",
      secondaryCta: "Δείτε έτοιμα sites",
      counters: [
        { value: "5+", label: "Live έργα πελατών" },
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
        "Από εταιρική ιστοσελίδα μέχρι custom e-shop και web εφαρμογή — με σταθερή τιμή, καθαρό κώδικα και πλήρη ιδιοκτησία.",
      deliverablesLabel: "Βασικά παραδοτέα",
      timelineLabel: "Ενδεικτικός χρόνος",
      investmentLabel: "Ενδεικτικό κόστος",
      actionLabel: "Ξεκινήστε με αυτό",
      items: [
        {
          id: "brand-websites",
          index: "01",
          title: "Εταιρικές & Εμπορικές Ιστοσελίδες",
          subtitle: "Εταιρικά sites, portfolios, επιχειρήσεις υπηρεσιών",
          description:
            "Ιστοσελίδες κομμένες και ραμμένες στην επιχείρησή σας — καθαρή τυπογραφία, υψηλή ταχύτητα και δομή που φέρνει αιτήματα.",
          deliverables: [
            "Custom UI/UX & responsive σχεδιασμός",
            "Τεχνικό SEO & δομημένα δεδομένα",
            "Εύκολη διαχείριση περιεχομένου & φόρμες",
            "Βελτιστοποίηση Core Web Vitals",
          ],
          timeline: "2 – 3 εβδομάδες",
          startingPrice: "Από €1.800",
          interestValue: "website",
        },
        {
          id: "ecommerce-storefronts",
          index: "02",
          title: "E-Commerce & Ηλεκτρονικά Καταστήματα",
          subtitle: "Custom e-shops, ψηφιακά προϊόντα, συνδρομές",
          description:
            "Ταχύτατα ηλεκτρονικά καταστήματα με Stripe / Viva, καθαρό checkout και πλήρη έλεγχο της εμπειρίας αγοράς.",
          deliverables: [
            "Κατάλογος προϊόντων & φίλτρα",
            "Checkout & πύλες πληρωμών",
            "Αυτοματοποιημένα emails παραγγελιών",
            "Πολύγλωσση υποστήριξη",
          ],
          timeline: "3 – 5 εβδομάδες",
          startingPrice: "Από €3.200",
          interestValue: "ecommerce",
        },
        {
          id: "web-applications",
          index: "03",
          title: "Custom Web Εφαρμογές & Portals",
          subtitle: "SaaS, κρατήσεις, εσωτερικά εργαλεία",
          description:
            "Εξειδικευμένες εφαρμογές με λογαριασμούς, βάσεις δεδομένων, admin panels και διασυνδέσεις API.",
          deliverables: [
            "Αρχιτεκτονική βάσης & APIs",
            "Auth & δικαιώματα ρόλων",
            "Admin dashboards",
            "Hosting, CI/CD & τεκμηρίωση",
          ],
          timeline: "4 – 8 εβδομάδες",
          startingPrice: "Από €4.500",
          interestValue: "webapp",
        },
        {
          id: "studio-retainer",
          index: "04",
          title: "Σταθερός Συνεργάτης Design & Dev",
          subtitle: "Μηνιαίο retainer",
          description:
            "Μόνιμος senior συνεργάτης κάθε μήνα για νέες σελίδες, βελτιώσεις UX/ταχύτητας και εξέλιξη του προϊόντος σας.",
          deliverables: [
            "Συνεχής υλοποίηση σελίδων",
            "Εξέλιξη design system",
            "Βελτιστοποίηση μετατροπών",
            "Άμεση επικοινωνία",
          ],
          timeline: "Μηνιαία · Χωρίς δέσμευση",
          startingPrice: "€1.600 / μήνα",
          interestValue: "retainer",
        },
      ],
    },
    demosSection: {
      eyebrow: "02 / Έτοιμα Sites",
      heading: "Δείγματα ανά κλάδο — έτοιμα να προσαρμοστούν",
      intro:
        "Δώδεκα ζωντανά demos στο demo.meindesk.gr. Διαλέξτε κλάδο, δείτε live και ξεκινήστε παραγγελία με ένα κλικ.",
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
          favicon: "https://www.google.com/s2/favicons?domain=greece-tours.efindly.gr&sz=64",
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
        {
          id: "data-base",
          name: "DataBase Αμαλιάδα",
          sector: "IT Services & Web",
          url: "https://data-base.gr",
          domain: "data-base.gr",
          initials: "DB",
          favicon: "https://www.google.com/s2/favicons?domain=data-base.gr&sz=64",
          summary:
            "Εταιρική ιστοσελίδα για επισκευές Η/Υ, κινητών και κατασκευή ιστοσελίδων στην Αμαλιάδα.",
          deliverable: "Local business site · υπηρεσίες · επικοινωνία",
          image: "/studio/work/data-base.jpg",
          imageFull: "/studio/work/data-base-full.jpg",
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
        {
          id: "t-db",
          quote:
            "Τοπική επιχείρηση, καθαρή παρουσία online. Οι πελάτες στην Αμαλιάδα βρίσκουν εύκολα υπηρεσίες και επικοινωνούν άμεσα.",
          name: "DataBase Αμαλιάδα",
          role: "IT & Web Services",
          project: "data-base.gr",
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
            "Ορίζουμε στόχους, κοινό και δομή. Λαμβάνετε γραπτή πρόταση με παραδοτέα, χρονοδιάγραμμα και σταθερή τιμή.",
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
      heading: "Διαφανείς ενδεικτικές κατηγορίες",
      intro:
        "Σταθερή τιμολόγηση για τυπικά έργα. Κάθε πακέτο περιλαμβάνει πλήρη ιδιοκτησία κώδικα και 30 ημέρες υποστήριξη.",
      recommendedTag: "Πιο Δημοφιλές",
      timelineLabel: "Χρόνος παράδοσης",
      ctaLabel: "Επιλογή πακέτου",
      customNote:
        "Χρειάζεστε μικρότερη landing page ή ειδική προσφορά; Ξεκινήστε το brief στο /start — απαντάμε εντός 24 ωρών.",
      items: [
        {
          id: "launch-site",
          name: "Launch Website",
          label: "Για γραφεία, επαγγελματίες & επιχειρήσεις",
          price: "€1.800",
          billingNote: "Σταθερή τιμή · 50% έναρξη / 50% παράδοση",
          description:
            "Custom επαγγελματική ιστοσελίδα που εμπνέει εμπιστοσύνη και φέρνει νέα αιτήματα.",
          features: [
            "Έως 5 custom responsive σελίδες",
            "Εύκολη διαχείριση περιεχομένου",
            "Φόρμα επικοινωνίας με ειδοποιήσεις",
            "Τεχνικό SEO, sitemap & analytics",
            "Πλήρης ιδιοκτησία κώδικα",
          ],
          timeline: "2 – 3 εβδομάδες",
          interestValue: "website",
        },
        {
          id: "growth-commerce",
          name: "Commerce & Growth Site",
          label: "Για brands που πουλάνε online",
          price: "€3.500",
          billingNote: "Σταθερή τιμή · Πληρωμή ανά ορόσημο",
          description:
            "Πολυσέλιδη ιστοσελίδα ή custom e-shop για αυξημένες πωλήσεις.",
          features: [
            "Custom e-shop ή 10+ σελίδες",
            "Stripe / Viva checkout",
            "Δίγλωσση υποστήριξη",
            "Κατάλογος & αυτοματοποιημένα emails",
            "30 ημέρες υποστήριξη",
          ],
          timeline: "3 – 5 εβδομάδες",
          recommended: true,
          interestValue: "ecommerce",
        },
        {
          id: "bespoke-product",
          name: "Custom Software & Partner",
          label: "Για web apps & συνεχείς ανάγκες",
          price: "Από €4.500",
          billingNote: "Έργο ή €1.600/μήνα retainer",
          description:
            "Ολοκληρωμένη ανάπτυξη SaaS, κρατήσεων, portals ή μηνιαία συνεργασία.",
          features: [
            "Full-stack αρχιτεκτονική & auth",
            "Admin panels & APIs",
            "Design system",
            "CI/CD & ασφάλεια",
            "Προαιρετικό μηνιαίο retainer",
          ],
          timeline: "4 – 8 εβδομάδες",
          interestValue: "webapp",
        },
      ],
    },
    faqSection: {
      eyebrow: "07 / Ερωτήσεις",
      heading: "Πρακτικές διευκρινίσεις",
      items: [
        {
          question: "Σε ποιον ανήκει ο κώδικας και το domain;",
          answer:
            "Αποκλειστικά σε εσάς. Με την ολοκλήρωση παραδίδουμε το πλήρες repository και τις ρυθμίσεις φιλοξενίας χωρίς κρυφές συνδρομές.",
        },
        {
          question: "Πώς γίνεται η πληρωμή;",
          answer:
            "Για σταθερά έργα: 50% στην έναρξη και 50% στην έγκριση δημοσίευσης (ή σε ορόσημα για μεγαλύτερα έργα). Εκδίδεται κανονικό τιμολόγιο.",
        },
        {
          question: "Μπορώ να ξεκινήσω από ένα έτοιμο demo;",
          answer:
            "Ναι. Επιλέγετε demo από το demo.meindesk.gr, προσαρμόζουμε brand, κείμενα και φωτογραφίες και το ανεβάζουμε στο domain σας.",
        },
        {
          question: "Θα μπορώ να αλλάζω κείμενα μόνος μου;",
          answer:
            "Ναι. Στήνουμε καθαρό περιβάλλον διαχείρισης ώστε να ενημερώνετε περιεχόμενο χωρίς τεχνικές γνώσεις.",
        },
        {
          question: "Υπάρχει υποστήριξη μετά τη δημοσίευση;",
          answer:
            "Κάθε custom έργο περιλαμβάνει 30 ημέρες υποστήριξη. Μετά μπορείτε να συνεχίσετε αυτόνομα ή με μηνιαίο πακέτο συντήρησης.",
        },
      ],
    },
    contactSection: {
      eyebrow: "08 / Επικοινωνία",
      heading: "Πείτε μας τι θέλετε να φτιάξουμε",
      intro:
        "Ξεκινήστε ένα σύντομο brief ή καλέστε απευθείας. Απαντάμε προσωπικά εντός μίας εργάσιμης ημέρας.",
      startCta: "Ξεκινήστε Έργο",
      ctaBandTitle: "Ξεκινήστε Έργο",
      callLabel: "Κλήση",
      emailLabel: "Email",
      mapsLabel: "Οδηγίες",
      landlineLabel: "Σταθερό",
      mobileLabel: "Κινητό",
      addressLabel: "Διεύθυνση",
      copyLabel: "Αντιγραφή",
      copiedLabel: "Αντιγράφηκε",
      hoursLabel: "Ωράριο",
    },
    footer: {
      tagline:
        "Ανεξάρτητο στούντιο σχεδιασμού και ανάπτυξης για επαγγελματικές ιστοσελίδες, e-shops και ψηφιακά προϊόντα.",
      rights: "MEINDESK Studio. Με επιφύλαξη παντός δικαιώματος.",
      navigationHeading: "Στούντιο",
      connectHeading: "Επικοινωνία",
      backToTop: "Επιστροφή στην κορυφή",
    },
    wizard: {
      exitLabel: "Έξοδος",
      saveExitLabel: "Αποθήκευση & έξοδος",
      nextLabel: "Επόμενο",
      backLabel: "Πίσω",
      skipLabel: "Παράλειψη",
      submitLabel: "Αποστολή",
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
        { value: "under-1500", label: "Έως €1.500" },
        { value: "1500-3500", label: "€1.500 – €3.500" },
        { value: "3500-7000", label: "€3.500 – €7.000" },
        { value: "7000+", label: "€7.000+" },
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
      phoneLandline: "+30 2622 027902",
      phoneMobile: "+30 698 687 1900",
      addressLine: "25is Martiou 24",
      city: "Amaliada",
      postalCode: "272 00",
      mapsUrl: "https://maps.google.com/?cid=13815235962565598799",
      mapsEmbedUrl:
        "https://www.google.com/maps?q=25ης+Μαρτίου+24,+Αμαλιάδα+27200&output=embed",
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
      cta: "Start a Project",
    },
    hero: {
      eyebrow: "MEINDESK STUDIO — DESIGN & ENGINEERING",
      badge: "5+ live client projects",
      titleStart: "Nothing like a studio ",
      titleMid: " that shapes products ",
      titleEnd: "built to sell",
      description:
        "Independent studio in Amaliada. Commercial websites, storefronts, and web apps with measurable results — from first brief to launch.",
      primaryCta: "Start a Project",
      secondaryCta: "Browse ready sites",
      counters: [
        { value: "5+", label: "Live client projects" },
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
        "From a sharp commercial website to custom e-commerce and web software — fixed scope, clean code, full ownership.",
      deliverablesLabel: "Key deliverables",
      timelineLabel: "Typical timeline",
      investmentLabel: "Starting investment",
      actionLabel: "Start with this",
      items: [
        {
          id: "brand-websites",
          index: "01",
          title: "Brand & Commercial Websites",
          subtitle: "Corporate sites, portfolios, service businesses",
          description:
            "Custom websites built for clarity, speed, and qualified inquiries — without page-builder bloat.",
          deliverables: [
            "Custom UI/UX & responsive design",
            "Technical SEO & schema",
            "Editable CMS & lead forms",
            "Core Web Vitals optimization",
          ],
          timeline: "2 – 3 weeks",
          startingPrice: "From €1,800",
          interestValue: "website",
        },
        {
          id: "ecommerce-storefronts",
          index: "02",
          title: "E-Commerce & Storefronts",
          subtitle: "Custom shops, digital goods, subscriptions",
          description:
            "Fast storefronts with Stripe / Viva checkout and full control of the buying experience.",
          deliverables: [
            "Catalog & smart filtering",
            "Checkout & payment gateways",
            "Transactional emails",
            "Multi-language support",
          ],
          timeline: "3 – 5 weeks",
          startingPrice: "From €3,200",
          interestValue: "ecommerce",
        },
        {
          id: "web-applications",
          index: "03",
          title: "Custom Web Apps & Portals",
          subtitle: "SaaS, booking platforms, internal tools",
          description:
            "Production software with auth, databases, admin panels, and API integrations.",
          deliverables: [
            "Database & API architecture",
            "Auth & role permissions",
            "Admin dashboards",
            "Hosting, CI/CD & docs",
          ],
          timeline: "4 – 8 weeks",
          startingPrice: "From €4,500",
          interestValue: "webapp",
        },
        {
          id: "studio-retainer",
          index: "04",
          title: "Design & Engineering Partner",
          subtitle: "Monthly retainer",
          description:
            "A senior design/dev partner every month for new pages, UX improvements, and product iteration.",
          deliverables: [
            "Continuous page & feature shipping",
            "Design system maintenance",
            "Conversion & speed work",
            "Direct communication",
          ],
          timeline: "Monthly · Cancel anytime",
          startingPrice: "€1,600 / mo",
          interestValue: "retainer",
        },
      ],
    },
    demosSection: {
      eyebrow: "02 / Ready Sites",
      heading: "Industry demos — ready to customize",
      intro:
        "Twelve live demos on demo.meindesk.gr. Pick a vertical, preview live, and start an order in one click.",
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
          favicon: "https://www.google.com/s2/favicons?domain=greece-tours.efindly.gr&sz=64",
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
        {
          id: "data-base",
          name: "DataBase Amaliada",
          sector: "IT Services & Web",
          url: "https://data-base.gr",
          domain: "data-base.gr",
          initials: "DB",
          favicon: "https://www.google.com/s2/favicons?domain=data-base.gr&sz=64",
          summary:
            "Local business site for PC/phone repair and web services in Amaliada.",
          deliverable: "Local business site · services · contact",
          image: "/studio/work/data-base.jpg",
          imageFull: "/studio/work/data-base-full.jpg",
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
        {
          id: "t-db",
          quote:
            "Local business, clear online presence. Customers in Amaliada find services and reach us easily.",
          name: "DataBase Amaliada",
          role: "IT & Web Services",
          project: "data-base.gr",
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
            "We align on goals, audience, and structure. You receive a written proposal with deliverables, dates, and fixed pricing.",
          artifact: "Scope, sitemap & fixed quote",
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
      heading: "Transparent starting tiers",
      intro:
        "Fixed pricing for standard projects. Every tier includes full code ownership and 30-day post-launch support.",
      recommendedTag: "Most Requested",
      timelineLabel: "Delivery",
      ctaLabel: "Select this package",
      customNote:
        "Need a smaller landing page or a custom quote? Start the brief at /start — we reply within 24 hours.",
      items: [
        {
          id: "launch-site",
          name: "Launch Website",
          label: "For studios, consultants & businesses",
          price: "€1,800",
          billingNote: "Fixed · 50% start / 50% launch",
          description:
            "A bespoke commercial website designed to build trust and convert visitors into inquiries.",
          features: [
            "Up to 5 custom responsive pages",
            "Clean CMS for content updates",
            "Contact form with notifications",
            "Technical SEO, sitemap & analytics",
            "Full repository ownership",
          ],
          timeline: "2 – 3 weeks",
          interestValue: "website",
        },
        {
          id: "growth-commerce",
          name: "Commerce & Growth Site",
          label: "For brands selling online",
          price: "€3,500",
          billingNote: "Fixed · Milestone billing",
          description:
            "A multi-page site or custom storefront built for higher conversion and reach.",
          features: [
            "Custom storefront or 10+ pages",
            "Stripe / Viva checkout",
            "Bilingual support",
            "Catalog & transactional emails",
            "30-day post-launch care",
          ],
          timeline: "3 – 5 weeks",
          recommended: true,
          interestValue: "ecommerce",
        },
        {
          id: "bespoke-product",
          name: "Custom Software & Partner",
          label: "For web apps & ongoing teams",
          price: "From €4,500",
          billingNote: "Scoped build or €1,600/mo retainer",
          description:
            "End-to-end engineering for SaaS, booking engines, portals, or monthly partnership.",
          features: [
            "Full-stack architecture & auth",
            "Admin panels & APIs",
            "Design system",
            "CI/CD & security practices",
            "Optional monthly retainer",
          ],
          timeline: "4 – 8 weeks",
          interestValue: "webapp",
        },
      ],
    },
    faqSection: {
      eyebrow: "07 / Questions",
      heading: "Practical details",
      items: [
        {
          question: "Who owns the code and domain?",
          answer:
            "You do. On completion we hand over the full repository and hosting configuration with no recurring license fees to us.",
        },
        {
          question: "How do payments work?",
          answer:
            "For fixed projects: 50% at kickoff and 50% on launch approval (or milestones for larger builds). Official invoices are issued.",
        },
        {
          question: "Can I start from a ready demo?",
          answer:
            "Yes. Pick a demo from demo.meindesk.gr, we adapt brand, copy, and photos, then deploy to your domain.",
        },
        {
          question: "Will I be able to edit content myself?",
          answer:
            "Yes. We set up a clean content management setup so your team can publish updates without code.",
        },
        {
          question: "Do you offer post-launch support?",
          answer:
            "Every custom build includes 30 days of support. After that you can run independently or stay on a light monthly care plan.",
        },
      ],
    },
    contactSection: {
      eyebrow: "08 / Contact",
      heading: "Tell us what you want to build",
      intro:
        "Start a short brief or call us directly. We reply personally within one business day.",
      startCta: "Start a Project",
      ctaBandTitle: "Start a Project",
      callLabel: "Call",
      emailLabel: "Email",
      mapsLabel: "Directions",
      landlineLabel: "Landline",
      mobileLabel: "Mobile",
      addressLabel: "Address",
      copyLabel: "Copy",
      copiedLabel: "Copied",
      hoursLabel: "Hours",
    },
    footer: {
      tagline:
        "Independent design and engineering studio for commercial websites, storefronts, and digital products.",
      rights: "MEINDESK Studio. All rights reserved.",
      navigationHeading: "Studio",
      connectHeading: "Connect",
      backToTop: "Back to top",
    },
    wizard: {
      exitLabel: "Exit",
      saveExitLabel: "Save & exit",
      nextLabel: "Next",
      backLabel: "Back",
      skipLabel: "Skip",
      submitLabel: "Submit",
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
        { value: "under-1500", label: "Under €1,500" },
        { value: "1500-3500", label: "€1,500 – €3,500" },
        { value: "3500-7000", label: "€3,500 – €7,000" },
        { value: "7000+", label: "€7,000+" },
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
