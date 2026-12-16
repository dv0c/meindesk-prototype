import type { Metadata } from "next"
import type { StudioLang } from "./studio-content"
import { studioPageMeta } from "../lib/studio-seo-meta"

export type StudioSeoHubKey =
  | "services"
  | "packages"
  | "process"
  | "work"
  | "demos"
  | "faq"
  | "hosting"

/** Shared landing-section copy (hero + ≥4 more bands). */
export interface StudioSeoLandingCopy {
  heroSupport: string
  audienceHeading: string
  outcomes: string[]
  investmentNote: string
  proofHeading: string
  closingHeading: string
  closingBody: string
}

export interface StudioSeoHub extends StudioSeoLandingCopy {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  heading: string
  intro: string
  body: string[]
  primaryCta: string
  secondaryCta: string
  /** Hub “audience” blurb (who the hub is for). */
  forWho: string
  catalogHeading: string
  supportHeading: string
  supportBody: string
}

export interface StudioSeoFeature extends StudioSeoLandingCopy {
  slug: string
  metaTitle: string
  metaDescription: string
  eyebrow: string
  heading: string
  intro: string
  forWho: string
  body: string[]
  includesExtra: string[]
  primaryCta: string
}

type FeatureDraft = Omit<StudioSeoFeature, keyof StudioSeoLandingCopy> &
  Partial<StudioSeoLandingCopy>
type HubDraft = Omit<StudioSeoHub, keyof StudioSeoLandingCopy | "forWho" | "catalogHeading" | "supportHeading" | "supportBody"> &
  Partial<StudioSeoLandingCopy> &
  Partial<Pick<StudioSeoHub, "forWho" | "catalogHeading" | "supportHeading" | "supportBody">>

export interface StudioSeoUi {
  backHome: string
  backToHub: string
  viewAll: string
  viewDetails: string
  forWhoHeading: string
  includesHeading: string
  relatedHeading: string
  timelineHeading: string
  investmentHeading: string
  outcomesHeading: string
  startCta: string
  contactCta: string
  openDemo: string
  visitLive: string
  ownershipNote: string
}

export interface StudioSeoBundle {
  ui: StudioSeoUi
  hubs: Record<StudioSeoHubKey, StudioSeoHub>
  services: Record<string, StudioSeoFeature>
  packages: Record<string, StudioSeoFeature>
  demos: Record<string, StudioSeoFeature>
  work: Record<string, StudioSeoFeature>
}

interface StudioSeoBundleDraft {
  ui: StudioSeoUi
  hubs: Record<StudioSeoHubKey, HubDraft>
  services: Record<string, FeatureDraft>
  packages: Record<string, FeatureDraft>
  demos: Record<string, FeatureDraft>
  work: Record<string, FeatureDraft>
}

export const SERVICE_SLUGS = [
  "brand-websites",
  "ecommerce-storefronts",
  "digital-ads",
  "studio-retainer",
  "pda-services",
] as const

export const PACKAGE_SLUGS = [
  "start-landing",
  "business-website",
  "commerce-full",
] as const

export const DEMO_SLUGS = [
  "katalyma",
  "ktiniatreio",
  "kommotirio",
  "taverna",
  "enoikiasi-autokiniton",
  "choros-gamou",
  "odontiatreio",
  "asfalistiko",
  "pilates",
  "synergeio",
  "metallika-ktiria",
  "farmakeio",
] as const

export const WORK_SLUGS = [
  "greece-tours",
  "sophia-platanisioti",
  "efindly",
  "lifesquare",
  "data-base",
] as const

const el: StudioSeoBundleDraft = {
  ui: {
    backHome: "Αρχική",
    backToHub: "Πίσω",
    viewAll: "Δείτε αναλυτικά",
    viewDetails: "Μάθετε περισσότερα",
    forWhoHeading: "Για ποιον είναι",
    includesHeading: "Τι περιλαμβάνει",
    relatedHeading: "Σχετικά",
    timelineHeading: "Χρόνος",
    investmentHeading: "Επένδυση",
    outcomesHeading: "Τι κερδίζετε",
    startCta: "Ξεκινήστε Έργο",
    contactCta: "Σύντομη φόρμα",
    openDemo: "Άνοιγμα demo",
    visitLive: "Επίσκεψη live site",
    ownershipNote:
      "Πλήρης ιδιοκτησία κώδικα μετά την εξόφληση. Παραστατικά μέσω DataBase (ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ).",
  },
  hubs: {
    services: {
      metaTitle: "Υπηρεσίες — MEINDESK Studio | Sites, E-shop, PDA, Διαφήμιση",
      metaDescription:
        "Ιστοσελίδες, e-shop, PDA παραγγελιοληψία για εστίαση, ψηφιακή προώθηση και συντήρηση από το MEINDESK Studio στην Αμαλιάδα.",
      eyebrow: "Υπηρεσίες",
      heading: "Τι σχεδιάζουμε και αναπτύσσουμε",
      intro:
        "Από landing page και εταιρικό site μέχρι e-shop, PDA παραγγελιοληψία για καφέ/εστιατόρια και ψηφιακή προώθηση — με καθαρό κώδικα και σταθερή τιμή.",
      body: [
        "Κάθε υπηρεσία έχει δική της σελίδα με παραδοτέα, ενδεικτικό χρόνο και κόστος.",
        "Ξεκινάτε με σύντομο brief· παίρνετε γραπτή πρόταση πριν την έναρξη.",
      ],
      primaryCta: "Ξεκινήστε brief",
      secondaryCta: "Δείτε πακέτα",
    },
    packages: {
      metaTitle: "Πακέτα & Τιμές — MEINDESK Studio | από €150 χωρίς ΦΠΑ",
      metaDescription:
        "Τρία ξεκάθαρα πακέτα sites: Start €150, Business €450, Commerce €900 (χωρίς ΦΠΑ 24%). Hosting μαζί μας ή στον δικό σας server.",
      eyebrow: "Πακέτα",
      heading: "Τιμές που χτυπούν στο μάτι",
      intro:
        "Τρία ξεκάθαρα πακέτα από €150 έως €900 χωρίς ΦΠΑ. Καθαρή τιμολόγηση, πλήρης ιδιοκτησία κώδικα και 30 ημέρες υποστήριξη στα μεγαλύτερα πακέτα.",
      body: [
        "Οι τιμές στον ιστότοπο είναι χωρίς ΦΠΑ· στο παραστατικό προστίθεται 24%.",
        "Παραστατικά μέσω DataBase (ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ).",
      ],
      primaryCta: "Ξεκινήστε με πακέτο",
      secondaryCta: "Επιλογές hosting",
    },
    process: {
      metaTitle: "Διαδικασία Έργου — MEINDESK Studio",
      metaDescription:
        "Πώς δουλεύουμε: brief, πρόταση, design & ανάπτυξη, launch. Καθαρά βήματα από την πρώτη κλήση μέχρι τη δημοσίευση.",
      eyebrow: "Διαδικασία",
      heading: "Από το brief στο live site",
      intro:
        "Μια απλή, προβλέψιμη ροή — ώστε να ξέρετε τι παραδίδεται σε κάθε φάση και πότε.",
      body: [
        "Δεν ξεκινάμε χωρίς γραπτή πρόταση με scope, χρόνο και σταθερή τιμή.",
        "Μετά το launch μένετε με τον κώδικα, το domain και 30 ημέρες υποστήριξη όπου προβλέπεται.",
      ],
      primaryCta: "Ξεκινήστε brief",
      secondaryCta: "Επικοινωνία",
    },
    work: {
      metaTitle: "Έργα — MEINDESK Studio | Live projects πελατών",
      metaDescription:
        "Επιλεγμένα live έργα: transfers & tours, επαγγελματικές ιστοσελίδες, πλατφόρμες και τοπικές επιχειρήσεις στην Ελλάδα.",
      eyebrow: "Έργα",
      heading: "Αληθινά projects σε παραγωγή",
      intro:
        "Ζωντανά sites και πλατφόρμες που σχεδιάσαμε και αναπτύξαμε για πραγματικούς πελάτες — όχι mockups.",
      body: [
        "Κάθε case έχει δική του σελίδα με σύνοψη, παραδοτέα και σύνδεσμο στο live site.",
      ],
      primaryCta: "Ξεκινήστε παρόμοιο έργο",
      secondaryCta: "Δείτε demos",
    },
    demos: {
      metaTitle: "Έτοιμα Sites ανά Κλάδο — MEINDESK Studio Demos",
      metaDescription:
        "12 demos για κατάλυμα, υγεία, ομορφιά, εστίαση, auto, εκδηλώσεις και άλλα. Προσαρμόζονται στο brand σας.",
      eyebrow: "Έτοιμα Sites",
      heading: "Δείγματα ανά κλάδο — έτοιμα να προσαρμοστούν",
      intro:
        "Δείτε δομές που ήδη δουλεύουν για συγκεκριμένους κλάδους. Επιλέγετε demo, προσαρμόζουμε brand, κείμενα και λειτουργίες.",
      body: [
        "Κάθε demo έχει δική του σελίδα παρουσίασης με live preview και CTA για brief.",
      ],
      primaryCta: "Ξεκινήστε από demo",
      secondaryCta: "Δείτε υπηρεσίες",
    },
    faq: {
      metaTitle: "Συχνές Ερωτήσεις — MEINDESK Studio",
      metaDescription:
        "ΦΠΑ, πακέτα, χρόνος παράδοσης, τι βλέπετε πριν πληρώσετε, ιδιοκτησία κώδικα και τιμολόγηση μέσω DataBase.",
      eyebrow: "FAQ",
      heading: "Πρακτικές διευκρινίσεις",
      intro:
        "Οι απαντήσεις που ζητούν οι περισσότεροι πριν ξεκινήσουν — τιμές, χρόνος, preview και παραστατικά.",
      body: [],
      primaryCta: "Ρωτήστε μας",
      secondaryCta: "Δείτε πακέτα",
    },
    hosting: {
      metaTitle: "Hosting — MEINDESK Studio | €90 ή €150 / χρόνο",
      metaDescription:
        "Hosting μαζί μας €90/χρόνο (SSL, backups) ή δικός σας server με στήσιμο από εμάς €150/χρόνο. Το domain μένει δικό σας.",
      eyebrow: "Hosting",
      heading: "Hosting, όπως σας βολεύει",
      intro:
        "Το domain μένει πάντα δικό σας. Διαλέξτε φιλοξενία μαζί μας ή στον δικό σας server — και οι δύο επιλογές με καθαρή ετήσια τιμή χωρίς ΦΠΑ στην οθόνη.",
      body: [
        "Στο παραστατικό προστίθεται ΦΠΑ 24%.",
        "Μπορείτε να αλλάξετε επιλογή αργότερα· μιλάμε στο brief.",
      ],
      primaryCta: "Ρωτήστε για hosting",
      secondaryCta: "Πίσω στα πακέτα",
    },
  },
  services: {
    "brand-websites": {
      slug: "brand-websites",
      metaTitle: "Landing & Εταιρικές Ιστοσελίδες — MEINDESK Studio",
      metaDescription:
        "Landing pages και εταιρικά sites από €150 χωρίς ΦΠΑ. Responsive, SEO βασικό, φόρμα επικοινωνίας. Αμαλιάδα & Ελλάδα.",
      eyebrow: "Υπηρεσία 01",
      heading: "Landing & εταιρικές ιστοσελίδες που φέρνουν αιτήματα",
      intro:
        "Καθαρή παρουσία online — από μία δυνατή σελίδα έως πλήρες εταιρικό site με σταθερή τιμή και πλήρη ιδιοκτησία.",
      forWho:
        "Επαγγελματίες, τοπικές επιχειρήσεις και brands που χρειάζονται σοβαρή πρώτη εντύπωση και ξεκάθαρη κλήση σε δράση.",
      body: [
        "Ξεκινάμε από το μήνυμα και τη δομή· μετά design και ανάπτυξη σε σύγχρονο stack.",
        "Παραδίδουμε mobile-first εμπειρία, βασικό τεχνικό SEO και φόρμα που ειδοποιεί άμεσα.",
        "Συνδέουμε το domain σας και μένετε ιδιοκτήτες του κώδικα μετά την εξόφληση.",
      ],
      includesExtra: [
        "Δομή περιεχομένου προσαρμοσμένη στο κοινό σας",
        "Βελτιστοποίηση Core Web Vitals",
        "Νομικές σελίδες κατόπιν συνεννόησης",
      ],
      primaryCta: "Ξεκινήστε website brief",
    },
    "ecommerce-storefronts": {
      slug: "ecommerce-storefronts",
      metaTitle: "E-Commerce & Πολυσέλιδα Sites — MEINDESK Studio",
      metaDescription:
        "Μικρά e-shops και πολυσέλιδα sites από €900 χωρίς ΦΠΑ. Κατάλογος, checkout, ειδοποιήσεις. MEINDESK Studio.",
      eyebrow: "Υπηρεσία 02",
      heading: "E-shop και πολυσέλιδα sites που πουλάνε",
      intro:
        "Entry e-shop ή μεγαλύτερη εταιρική παρουσία με κατάλογο, καθαρές ροές και checkout όπου χρειάζεται.",
      forWho:
        "Επιχειρήσεις με προϊόντα/υπηρεσίες προς πώληση online ή με ανάγκη για πολλές σελίδες και δομημένο κατάλογο.",
      body: [
        "Σχεδιάζουμε τη διαδρομή αγοράς ή ενημέρωσης ώστε να μειώνεται το τρίψιμο μέχρι την επαφή ή την πληρωμή.",
        "Προσθέτουμε ειδοποιήσεις, βασική δίγλωσση επιλογή και παρακολούθηση αποτελεσμάτων.",
      ],
      includesExtra: [
        "Κατάλογος με κατηγορίες και φίλτρα όπου χρειάζεται",
        "Πληρωμές (κάρτα / άλλες μέθοδοι) κατόπιν scope",
        "Εκπαίδευση στη διαχείριση περιεχομένου",
      ],
      primaryCta: "Ξεκινήστε e-shop brief",
    },
    "digital-ads": {
      slug: "digital-ads",
      metaTitle: "Ψηφιακή Προώθηση & Διαφήμιση — MEINDESK Studio",
      metaDescription:
        "Setup και διαχείριση ψηφιακών καμπανιών από €150. Google / Meta ώστε το site να φέρνει αιτήματα.",
      eyebrow: "Υπηρεσία 03",
      heading: "Ψηφιακή προώθηση που στηρίζει το site",
      intro:
        "Στήσιμο και διαχείριση καμπανιών ώστε η επένδυση στο site να μεταφράζεται σε πραγματικά αιτήματα.",
      forWho:
        "Όσους έχουν ήδη (ή φτιάχνουν) site και θέλουν μετρήσιμη ροή επισκεπτών με ελεγχόμενο budget.",
      body: [
        "Ξεκινάμε από στόχους και κοινό· στήνουμε λογαριασμούς και καμπάνιες με καθαρή δομή.",
        "Παρακολουθούμε αποτελέσματα και βελτιώνουμε με βάση το budget που συμφωνούμε.",
      ],
      includesExtra: [
        "Tracking βασικών μετατροπών",
        "Αναφορές σε απλή γλώσσα",
        "Συντονισμός με το περιεχόμενο του site",
      ],
      primaryCta: "Ξεκινήστε ads brief",
    },
    "studio-retainer": {
      slug: "studio-retainer",
      metaTitle: "Συντήρηση & Εξέλιξη Site — MEINDESK Studio",
      metaDescription:
        "Μηνιαία υποστήριξη: ενημερώσεις περιεχομένου, μικρά UX fixes, ταχύτητα και άμεση επικοινωνία. Κατόπιν συνεννόησης.",
      eyebrow: "Υπηρεσία 04",
      heading: "Συντήρηση και εξέλιξη μετά το launch",
      intro:
        "Μικρές αλλαγές, νέες σελίδες και τεχνική φροντίδα — με εύρος που συμφωνούμε μαζί σας κάθε μήνα.",
      forWho:
        "Όσους θέλουν σταθερό σημείο επαφής μετά τη δημοσίευση, χωρίς να κυνηγούν freelance ανά αλλαγή.",
      body: [
        "Ορίζουμε μηνιαίο εύρος ωρών ή πακέτο εργασιών.",
        "Προτεραιοποιούμε ό,τι επηρεάζει μετατροπές, ταχύτητα και περιεχόμενο.",
      ],
      includesExtra: [
        "Queue αιτημάτων με προτεραιότητες",
        "Μικρά SEO / copy tweaks",
        "Συμβουλές για επόμενα features",
      ],
      primaryCta: "Ρωτήστε για retainer",
    },
    "pda-services": {
      slug: "pda-services",
      metaTitle: "PDA Services — Ασύρματη Παραγγελιοληψία Εστίασης | MEINDESK",
      metaDescription:
        "Εμπορικό PDA / POS για καφέ και εστιατόρια: τραπέζια, παραγγελίες, πληρωμές, realtime sync. Commercial προϊόν MEINDESK Studio.",
      eyebrow: "Υπηρεσία 05 · Προϊόν",
      heading: "PDA Services — παραγγελιοληψία που τρέχει στην υπηρεσία",
      intro:
        "Εμπορικό σύστημα PDA για εστίαση: ασύρματες παραγγελίες από tablet/κινητό, διαχείριση τραπεζιών, πληρωμές και realtime ενημέρωση κουζίνας/μπαρ — δοκιμασμένο σε πραγματική λειτουργία καφέ.",
      forWho:
        "Καφέ, μπαρ, ταβέρνες και εστιατόρια που θέλουν γρήγορη παραγγελιοληψία χωρίς χαρτί, με καθαρό ταμείο και έλεγχο τραπεζιών.",
      body: [
        "Floor map τραπεζιών, σύνθεση παραγγελίας με modifiers, τρέχουσες γραμμές και λογαριασμός σε μία εφαρμογή υπηρεσίας.",
        "Πληρωμές μετρητά/κάρτα, μερικές εξοφλήσεις και realtime sync μεταξύ συσκευών.",
        "Στήσιμο, onboarding προσωπικού και υποστήριξη μετά την εγκατάσταση — ως εμπορικό προϊόν MEINDESK, όχι one-off demo.",
      ],
      includesExtra: [
        "Εφαρμογή υπηρεσίας (Android / web)",
        "Κατάλογος, κατηγορίες, modifiers",
        "Τραπέζια, λογαριασμός, πληρωμές",
        "Realtime sync & admin βασικό",
        "Εκπαίδευση & go-live υποστήριξη",
      ],
      primaryCta: "Ζητήστε demo PDA",
    },
  },
  packages: {
    "start-landing": {
      slug: "start-landing",
      metaTitle: "Πακέτο Start / Landing €150 — MEINDESK Studio",
      metaDescription:
        "Μία responsive σελίδα με φόρμα, βασικό SEO και σύνδεση domain. Παράδοση 3–7 ημέρες. Χωρίς ΦΠΑ στην τιμή οθόνης.",
      eyebrow: "Πακέτο",
      heading: "Start / Landing — γρήγορη online παρουσία",
      intro:
        "Μία δυνατή σελίδα με καθαρό μήνυμα, φόρμα επικοινωνίας και mobile-first εμφάνιση. Ιδανικό όταν χρειάζεστε να είστε online γρήγορα.",
      forWho: "Νέες επιχειρήσεις, επαγγελματίες και campaigns που χρειάζονται μία καθαρή σελίδα.",
      body: [
        "Σταθερή τιμή €150 χωρίς ΦΠΑ· 50% στην έναρξη / 50% στην παράδοση.",
        "Παραδίδουμε σε 3–7 ημέρες όταν το υλικό είναι έτοιμο.",
      ],
      includesExtra: ["Προετοιμασία για μελλοντική επέκταση σε Business"],
      primaryCta: "Επιλογή Start / Landing",
    },
    "business-website": {
      slug: "business-website",
      metaTitle: "Πακέτο Business Website €450 — MEINDESK Studio",
      metaDescription:
        "Εταιρικό site έως ~5 σελίδες, SEO βασικό, φόρμα, 30 ημέρες support. €450 χωρίς ΦΠΑ. Το πιο δημοφιλές πακέτο.",
      eyebrow: "Πακέτο · Δημοφιλές",
      heading: "Business Website — εμπιστοσύνη και αιτήματα",
      intro:
        "Εταιρικό site έως περίπου 5 σελίδες που χτίζει εμπιστοσύνη και φέρνει επαφές — με 30 ημέρες υποστήριξη.",
      forWho: "Επαγγελματίες και επιχειρήσεις που χρειάζονται πλήρη παρουσία, όχι μόνο μία σελίδα.",
      body: [
        "Σταθερή τιμή €450 χωρίς ΦΠΑ· ενημέρωση περιεχομένου και τεχνικό SEO βασικό.",
        "Χρόνος παράδοσης 1–3 εβδομάδες ανάλογα με το υλικό σας.",
      ],
      includesExtra: ["Δομή Υπηρεσίες / Σχετικά / Επικοινωνία", "Βάση για μελλοντικό e-shop"],
      primaryCta: "Επιλογή Business",
    },
    "commerce-full": {
      slug: "commerce-full",
      metaTitle: "Πακέτο Commerce / Full Site €900 — MEINDESK Studio",
      metaDescription:
        "Πολυσέλιδο ή μικρό e-shop με κατάλογο και checkout όπου χρειάζεται. €900 χωρίς ΦΠΑ, 2–5 εβδομάδες.",
      eyebrow: "Πακέτο",
      heading: "Commerce / Full — πολυσέλιδο ή μικρό e-shop",
      intro:
        "Μεγαλύτερο site ή entry e-shop με κατάλογο, πληρωμές όπου χρειάζεται και δίγλωσση επιλογή.",
      forWho: "Όσους πουλάνε online ή χρειάζονται πιο σύνθετη δομή σελίδων και ροών.",
      body: [
        "Σταθερή τιμή €900 χωρίς ΦΠΑ· πληρωμή ανά ορόσημο.",
        "Παράδοση σε 2–5 εβδομάδες με καθαρό scope πριν την έναρξη.",
      ],
      includesExtra: ["Κατάλογος προϊόντων/υπηρεσιών", "Checkout στο συμφωνημένο εύρος"],
      primaryCta: "Επιλογή Commerce / Full",
    },
  },
  demos: {
    katalyma: {
      slug: "katalyma",
      metaTitle: "Demo Ξενώνας / Κατάλυμα — MEINDESK Studio",
      metaDescription:
        "Έτοιμο demo καταλύματος με δωμάτια, κρατήσεις και τοπικό οδηγό. Προσαρμόζεται στο brand σας.",
      eyebrow: "Demo · Κατάλυμα",
      heading: "Site ξενώνα που δέχεται απευθείας κρατήσεις",
      intro: "Δωμάτια, διαθεσιμότητα και τοπικός οδηγός — δομή έτοιμη να ντυθεί με το δικό σας brand.",
      forWho: "Ξενώνες, Airbnb hosts και μικρά καταλύματα που θέλουν απευθείας κρατήσεις.",
      body: [
        "Το demo δείχνει ροή ενημέρωσης και κλήσης σε κράτηση χωρίς βαριά πλατφόρμα.",
        "Προσαρμόζουμε κείμενα, φωτογραφίες, χρώματα και φόρμες στο brief σας.",
      ],
      includesExtra: ["Σελίδες δωματίων", "Φόρμα / ροή κράτησης", "Τοπικός οδηγός"],
      primaryCta: "Θέλω αυτό το demo",
    },
    ktiniatreio: {
      slug: "ktiniatreio",
      metaTitle: "Demo Κτηνιατρείο — MEINDESK Studio",
      metaDescription: "Demo site κτηνιατρείου με υπηρεσίες, εμπιστοσύνη και online ραντεβού.",
      eyebrow: "Demo · Υγεία",
      heading: "Κτηνιατρείο online με ραντεβού και εμπιστοσύνη",
      intro: "Υπηρεσίες, ομάδα και κλείσιμο ραντεβού για ιδιοκτήτες κατοικιδίων.",
      forWho: "Κτηνιατρικές κλινικές και ιατρεία που θέλουν καθαρή ψηφιακή παρουσία.",
      body: ["Δομή που μειώνει τηλέφωνα για βασικές πληροφορίες και κατευθύνει σε ραντεβού."],
      includesExtra: ["Υπηρεσίες & πακέτα", "Ραντεβού", "Εμπιστοσύνη / reviews block"],
      primaryCta: "Θέλω αυτό το demo",
    },
    kommotirio: {
      slug: "kommotirio",
      metaTitle: "Demo Κομμωτήριο — MEINDESK Studio",
      metaDescription: "Demo κομμωτηρίου με τιμοκατάλογο, υπηρεσίες και online κλείσιμο ραντεβού.",
      eyebrow: "Demo · Ομορφιά",
      heading: "Κομμωτήριο με τιμοκατάλογο και ραντεβού",
      intro: "Υπηρεσίες, τιμές και εύκολο κλείσιμο — για να γεμίζει το πρόγραμμα.",
      forWho: "Κομμωτήρια και studios ομορφιάς.",
      body: ["Καθαρή παρουσίαση υπηρεσιών· CTA προς κλήση ή φόρμα."],
      includesExtra: ["Τιμοκατάλογος", "Γκαλερί", "Ραντεβού"],
      primaryCta: "Θέλω αυτό το demo",
    },
    taverna: {
      slug: "taverna",
      metaTitle: "Demo Ταβέρνα / Εστιατόριο — MEINDESK Studio",
      metaDescription: "Demo εστιατορίου με μενού, παρουσίαση χώρου και κράτηση τραπεζιού.",
      eyebrow: "Demo · Εστίαση",
      heading: "Ταβέρνα / εστιατόριο που γεμίζει τραπέζια",
      intro: "Μενού, ατμόσφαιρα και κράτηση — δομή έτοιμη για τοπική εστίαση.",
      forWho: "Ταβέρνες, εστιατόρια και café με ανάγκη για κρατήσεις.",
      body: ["Το demo τονίζει μενού και χώρο· η κράτηση είναι ξεκάθαρο CTA."],
      includesExtra: ["Μενού", "Κράτηση τραπεζιού", "Χάρτης / ώρες"],
      primaryCta: "Θέλω αυτό το demo",
    },
    "enoikiasi-autokiniton": {
      slug: "enoikiasi-autokiniton",
      metaTitle: "Demo Ενοικίαση Αυτοκινήτων — MEINDESK Studio",
      metaDescription: "Demo rent-a-car με στόλο, διαθεσιμότητα και φόρμα κράτησης.",
      eyebrow: "Demo · Auto",
      heading: "Ενοικίαση αυτοκινήτων με στόλο και κράτηση",
      intro: "Παρουσίαση στόλου και φόρμα κράτησης για rent-a-car επιχειρήσεις.",
      forWho: "Εταιρείες ενοικίασης οχημάτων και τοπικούς στόλους.",
      body: ["Καθαρή λίστα οχημάτων· CTA προς διαθεσιμότητα / κράτηση."],
      includesExtra: ["Κάρτες οχημάτων", "Φόρμα κράτησης", "Όροι ενοικίασης"],
      primaryCta: "Θέλω αυτό το demo",
    },
    "choros-gamou": {
      slug: "choros-gamou",
      metaTitle: "Demo Χώρος Γάμου — MEINDESK Studio",
      metaDescription: "Demo χώρου εκδηλώσεων με πακέτα, γκαλερί και αίτημα διαθεσιμότητας.",
      eyebrow: "Demo · Εκδηλώσεις",
      heading: "Χώρος γάμου με πακέτα και διαθεσιμότητα",
      intro: "Γκαλερί, πακέτα και φόρμα ενδιαφέροντος για venues.",
      forWho: "Χώροι δεξιώσεων και wedding venues.",
      body: ["Οπτική αφήγηση + ξεκάθαρο αίτημα διαθεσιμότητας."],
      includesExtra: ["Γκαλερί", "Πακέτα", "Αίτημα διαθεσιμότητας"],
      primaryCta: "Θέλω αυτό το demo",
    },
    odontiatreio: {
      slug: "odontiatreio",
      metaTitle: "Demo Οδοντιατρείο — MEINDESK Studio",
      metaDescription: "Demo οδοντιατρείου με θεραπείες, ομάδα και online ραντεβού.",
      eyebrow: "Demo · Υγεία",
      heading: "Οδοντιατρείο με θεραπείες και ραντεβού",
      intro: "Επαγγελματική παρουσία που χτίζει εμπιστοσύνη και οδηγεί σε ραντεβού.",
      forWho: "Οδοντιατρικές κλινικές και ιατρεία.",
      body: ["Υπηρεσίες, ομάδα και CTA ραντεβού σε μία καθαρή ροή."],
      includesExtra: ["Θεραπείες", "Ομάδα", "Online ραντεβού"],
      primaryCta: "Θέλω αυτό το demo",
    },
    asfalistiko: {
      slug: "asfalistiko",
      metaTitle: "Demo Ασφαλιστικό Γραφείο — MEINDESK Studio",
      metaDescription: "Demo ασφαλιστικού με προϊόντα, υπολογισμούς και φόρμα ενδιαφέροντος.",
      eyebrow: "Demo · Υπηρεσίες",
      heading: "Ασφαλιστικό γραφείο που μαζεύει leads",
      intro: "Προϊόντα και φόρμα ενδιαφέροντος για τοπικά ασφαλιστικά γραφεία.",
      forWho: "Ασφαλιστές και γραφεία που θέλουν ποιοτικά αιτήματα.",
      body: ["Κατηγορίες προϊόντων + ισχυρό CTA επικοινωνίας."],
      includesExtra: ["Προϊόντα", "Φόρμα ενδιαφέροντος", "Εμπιστοσύνη"],
      primaryCta: "Θέλω αυτό το demo",
    },
    pilates: {
      slug: "pilates",
      metaTitle: "Demo Pilates Studio — MEINDESK Studio",
      metaDescription: "Demo pilates / fitness με μαθήματα, ωράριο και εγγραφές μελών.",
      eyebrow: "Demo · Fitness",
      heading: "Pilates studio με μαθήματα και εγγραφές",
      intro: "Ωράριο, πακέτα και εγγραφή — για studios που θέλουν μέλη online.",
      forWho: "Pilates, yoga και μικρά fitness studios.",
      body: ["Δομή μαθημάτων και CTA προς δοκιμαστικό / εγγραφή."],
      includesExtra: ["Μαθήματα", "Ωράριο", "Εγγραφές"],
      primaryCta: "Θέλω αυτό το demo",
    },
    synergeio: {
      slug: "synergeio",
      metaTitle: "Demo Συνεργείο Αυτοκινήτων — MEINDESK Studio",
      metaDescription: "Demo συνεργείου με υπηρεσίες service, ραντεβού και επικοινωνία.",
      eyebrow: "Demo · Auto",
      heading: "Συνεργείο με service και ραντεβού",
      intro: "Υπηρεσίες, εμπιστοσύνη και κλείσιμο ραντεβού για συνεργεία.",
      forWho: "Συνεργεία και τεχνικοί αυτοκινήτων.",
      body: ["Καθαρή λίστα υπηρεσιών· άμεση κλήση / φόρμα."],
      includesExtra: ["Service πακέτα", "Ραντεβού", "Τοποθεσία"],
      primaryCta: "Θέλω αυτό το demo",
    },
    "metallika-ktiria": {
      slug: "metallika-ktiria",
      metaTitle: "Demo Μεταλλικά Κτίρια — MEINDESK Studio",
      metaDescription: "Demo B2B κατασκευών με έργα, προδιαγραφές και φόρμα επικοινωνίας.",
      eyebrow: "Demo · Βιομηχανία",
      heading: "Μεταλλικά κτίρια — B2B παρουσίαση έργων",
      intro: "Έργα, προδιαγραφές και επαγγελματική επικοινωνία για κατασκευαστές.",
      forWho: "Κατασκευαστικές και βιομηχανικές επιχειρήσεις.",
      body: ["Portfolio έργων + σοβαρό B2B CTA."],
      includesExtra: ["Έργα", "Προδιαγραφές", "B2B φόρμα"],
      primaryCta: "Θέλω αυτό το demo",
    },
    farmakeio: {
      slug: "farmakeio",
      metaTitle: "Demo Φαρμακείο — MEINDESK Studio",
      metaDescription: "Demo φαρμακείου με υπηρεσίες, προϊόντα και τοπική παρουσία.",
      eyebrow: "Demo · Υγεία",
      heading: "Φαρμακείο με τοπική παρουσία online",
      intro: "Υπηρεσίες, ωράριο και επικοινωνία για γειτονιά και πόλη.",
      forWho: "Φαρμακεία που θέλουν καθαρή τοπική παρουσία.",
      body: ["Ώρες, υπηρεσίες και χάρτης σε μία σελίδα εμπιστοσύνης."],
      includesExtra: ["Υπηρεσίες", "Ωράριο", "Τοποθεσία"],
      primaryCta: "Θέλω αυτό το demo",
    },
  },
  work: {
    "greece-tours": {
      slug: "greece-tours",
      metaTitle: "Έργο: Greece Athens Transfers & Tours — MEINDESK Studio",
      metaDescription:
        "Custom Next.js πλατφόρμα transfers & tours με online κρατήσεις και SEO. Case study MEINDESK Studio.",
      eyebrow: "Case study",
      heading: "Greece Athens Transfers & Tours",
      intro:
        "Πλατφόρμα μεταφορών και περιηγήσεων με online κρατήσεις, πακέτα και διαδρομές από/προς Αθήνα.",
      forWho: "Tour & transfer brands που χρειάζονται κρατήσεις και SEO, όχι απλό brochure site.",
      body: [
        "Σχεδιάσαμε και αναπτύξαμε custom ροές κρατήσεων πάνω σε Next.js.",
        "Το αποτέλεσμα είναι live production σύστημα με μετρήσιμη παρουσία αναζήτησης.",
      ],
      includesExtra: ["Online κρατήσεις", "Πακέτα / διαδρομές", "SEO τεχνικό"],
      primaryCta: "Θέλω παρόμοιο έργο",
    },
    "sophia-platanisioti": {
      slug: "sophia-platanisioti",
      metaTitle: "Έργο: Σοφία Πλατανησιώτη — MEINDESK Studio",
      metaDescription:
        "Brand website συμβούλου ψυχικής υγείας με CMS και δίγλωσση δομή. Case study MEINDESK Studio.",
      eyebrow: "Case study",
      heading: "Σοφία Πλατανησιώτη",
      intro:
        "Επαγγελματική παρουσία συμβούλου ψυχικής υγείας με καθαρή δομή υπηρεσιών και επικοινωνίας.",
      forWho: "Επαγγελματίες υγείας που χρειάζονται ήρεμη, αξιόπιστη ψηφιακή ταυτότητα.",
      body: ["Brand site με CMS και δίγλωσση δομή· εστίαση σε εμπιστοσύνη και σαφήνεια."],
      includesExtra: ["Brand website", "CMS", "Δίγλωσση δομή"],
      primaryCta: "Θέλω παρόμοιο έργο",
    },
    efindly: {
      slug: "efindly",
      metaTitle: "Έργο: Efindly — MEINDESK Studio",
      metaDescription:
        "Full-stack πλατφόρμα με auth, dashboards και σύνθετα workflows. Case study MEINDESK Studio.",
      eyebrow: "Case study",
      heading: "Efindly",
      intro:
        "Πλατφόρμα εύρεσης και διαχείρισης υπηρεσιών με σύνθετα workflows και admin εργαλεία.",
      forWho: "Product teams που χρειάζονται πραγματική πλατφόρμα, όχι marketing site.",
      body: ["Full-stack ανάπτυξη με auth, dashboards και χώρο να μεγαλώσει το προϊόν."],
      includesExtra: ["Auth", "Admin workflows", "Dashboards"],
      primaryCta: "Θέλω παρόμοιο έργο",
    },
    lifesquare: {
      slug: "lifesquare",
      metaTitle: "Έργο: Life Square — MEINDESK Studio",
      metaDescription:
        "Live photo platform για εκδηλώσεις με QR upload και TV display. Case study MEINDESK Studio.",
      eyebrow: "Case study",
      heading: "Life Square",
      intro:
        "Πλατφόρμα live φωτογραφιών και slideshow για γάμους και εκδηλώσεις — QR upload χωρίς εφαρμογή.",
      forWho: "Event brands που χρειάζονται real-time εμπειρία καλεσμένων.",
      body: ["Real-time web product με QR flow και προβολή σε οθόνες χώρου."],
      includesExtra: ["QR upload", "TV / slideshow", "Live sync"],
      primaryCta: "Θέλω παρόμοιο έργο",
    },
    "data-base": {
      slug: "data-base",
      metaTitle: "Έργο: DataBase Αμαλιάδα — MEINDESK Studio",
      metaDescription:
        "Τοπική εταιρική ιστοσελίδα IT & web υπηρεσιών στην Αμαλιάδα. Case study MEINDESK Studio.",
      eyebrow: "Case study",
      heading: "DataBase Αμαλιάδα",
      intro:
        "Εταιρική ιστοσελίδα για επισκευές Η/Υ, κινητών και κατασκευή ιστοσελίδων στην Αμαλιάδα.",
      forWho: "Τοπικές επιχειρήσεις υπηρεσιών που θέλουν καθαρή παρουσία στην πόλη τους.",
      body: ["Τοπικό SEO-friendly site με υπηρεσίες και άμεση επικοινωνία."],
      includesExtra: ["Υπηρεσίες", "Τοπική παρουσία", "Επικοινωνία"],
      primaryCta: "Θέλω παρόμοιο έργο",
    },
  },
}

const en: StudioSeoBundleDraft = {
  ui: {
    backHome: "Home",
    backToHub: "Back",
    viewAll: "View full page",
    viewDetails: "Learn more",
    forWhoHeading: "Who it’s for",
    includesHeading: "What’s included",
    relatedHeading: "Related",
    timelineHeading: "Timeline",
    investmentHeading: "Investment",
    outcomesHeading: "What you get",
    startCta: "Start a Project",
    contactCta: "Short contact form",
    openDemo: "Open demo",
    visitLive: "Visit live site",
    ownershipNote:
      "Full code ownership after payment. Invoices via DataBase (LYKOUSIS GEORGIOS).",
  },
  hubs: {
    services: {
      metaTitle: "Services — MEINDESK Studio | Sites, Storefronts, PDA, Ads",
      metaDescription:
        "Websites, storefronts, cafeteria PDA ordering, digital ads, and retainers from MEINDESK Studio in Amaliada.",
      eyebrow: "Services",
      heading: "What we design and build",
      intro:
        "From landing pages and brand sites to storefronts, cafeteria PDA ordering, and digital promotion — clean code and fixed pricing.",
      body: [
        "Each service has its own page with deliverables, timeline, and indicative investment.",
        "You start with a short brief and get a written proposal before kickoff.",
      ],
      primaryCta: "Start a brief",
      secondaryCta: "See packages",
    },
    packages: {
      metaTitle: "Packages & Pricing — MEINDESK Studio | from €150 ex-VAT",
      metaDescription:
        "Three clear site packages: Start €150, Business €450, Commerce €900 ex-VAT. Hosting with us or on your server.",
      eyebrow: "Packages",
      heading: "Pricing that reads clean",
      intro:
        "Three packages from €150 to €900 ex-VAT. Clear pricing, full code ownership, and 30-day support on larger packages.",
      body: [
        "Site prices are shown ex-VAT; invoices add 24%.",
        "Invoices currently via DataBase (LYKOUSIS GEORGIOS).",
      ],
      primaryCta: "Pick a package",
      secondaryCta: "Hosting options",
    },
    process: {
      metaTitle: "Our Process — MEINDESK Studio",
      metaDescription:
        "How we work: brief, proposal, design & build, launch. Clear steps from first call to go-live.",
      eyebrow: "Process",
      heading: "From brief to live site",
      intro: "A simple, predictable flow — so you know what ships in each phase and when.",
      body: [
        "We don’t start without a written proposal covering scope, timeline, and a fixed price.",
        "After launch you keep the code, the domain, and 30-day support where included.",
      ],
      primaryCta: "Start a brief",
      secondaryCta: "Contact",
    },
    work: {
      metaTitle: "Work — MEINDESK Studio | Live client projects",
      metaDescription:
        "Selected live work: transfers & tours, professional sites, platforms, and local businesses in Greece.",
      eyebrow: "Work",
      heading: "Real projects in production",
      intro: "Live sites and platforms we designed and built for real clients — not mockups.",
      body: ["Each case has its own page with summary, deliverables, and a live link."],
      primaryCta: "Start a similar project",
      secondaryCta: "Browse demos",
    },
    demos: {
      metaTitle: "Industry Demo Sites — MEINDESK Studio",
      metaDescription:
        "12 demos for hospitality, health, beauty, food, auto, events, and more — adapted to your brand.",
      eyebrow: "Ready Sites",
      heading: "Industry demos ready to adapt",
      intro:
        "See structures that already work for specific industries. Pick a demo; we adapt brand, copy, and features.",
      body: ["Each demo has its own presentation page with live preview and a brief CTA."],
      primaryCta: "Start from a demo",
      secondaryCta: "See services",
    },
    faq: {
      metaTitle: "FAQ — MEINDESK Studio",
      metaDescription:
        "VAT, packages, delivery time, what you see before paying, code ownership, and DataBase invoicing.",
      eyebrow: "FAQ",
      heading: "Practical answers",
      intro: "What most buyers ask before starting — pricing, timeline, preview, and invoices.",
      body: [],
      primaryCta: "Ask us",
      secondaryCta: "See packages",
    },
    hosting: {
      metaTitle: "Hosting — MEINDESK Studio | €90 or €150 / year",
      metaDescription:
        "Host with us for €90/year (SSL, backups) or your own server with our setup for €150/year. Domain stays yours.",
      eyebrow: "Hosting",
      heading: "Hosting that fits how you work",
      intro:
        "Your domain always stays yours. Host with us or on your own server — both with a clear annual ex-VAT price on screen.",
      body: [
        "Invoices add 24% VAT.",
        "You can change later; we cover it in the brief.",
      ],
      primaryCta: "Ask about hosting",
      secondaryCta: "Back to packages",
    },
  },
  services: {
    "brand-websites": {
      slug: "brand-websites",
      metaTitle: "Landing & Brand Websites — MEINDESK Studio",
      metaDescription:
        "Landing pages and brand sites from €150 ex-VAT. Responsive, essential SEO, contact form. Amaliada & Greece.",
      eyebrow: "Service 01",
      heading: "Landing & brand sites that earn inquiries",
      intro:
        "A clear online presence — from one strong page to a full brand site with fixed pricing and full ownership.",
      forWho:
        "Professionals, local businesses, and brands that need a serious first impression and a clear call to action.",
      body: [
        "We start from message and structure, then design and build on a modern stack.",
        "You get a mobile-first experience, essential technical SEO, and a form that notifies you immediately.",
        "We connect your domain; you own the code after payment.",
      ],
      includesExtra: [
        "Content structure tuned to your audience",
        "Core Web Vitals attention",
        "Legal pages when agreed in scope",
      ],
      primaryCta: "Start a website brief",
    },
    "ecommerce-storefronts": {
      slug: "ecommerce-storefronts",
      metaTitle: "E-commerce & Multi-page Sites — MEINDESK Studio",
      metaDescription:
        "Small storefronts and multi-page sites from €900 ex-VAT. Catalog, checkout, notifications.",
      eyebrow: "Service 02",
      heading: "Storefronts and multi-page sites that sell",
      intro:
        "An entry e-shop or a larger brand presence with catalog, clean flows, and checkout when needed.",
      forWho:
        "Businesses selling products/services online or needing many pages and a structured catalog.",
      body: [
        "We design the path to purchase or inquiry to reduce friction.",
        "Notifications, optional bilingual setup, and result tracking are part of the conversation.",
      ],
      includesExtra: [
        "Catalog with categories/filters when needed",
        "Payments within agreed scope",
        "Content management walkthrough",
      ],
      primaryCta: "Start an e-commerce brief",
    },
    "digital-ads": {
      slug: "digital-ads",
      metaTitle: "Digital Ads & Promotion — MEINDESK Studio",
      metaDescription:
        "Campaign setup and management from €150. Google / Meta so your site earns real inquiries.",
      eyebrow: "Service 03",
      heading: "Digital promotion that supports the site",
      intro:
        "Campaign setup and management so your site investment turns into real inquiries.",
      forWho:
        "Anyone with (or building) a site who wants measurable traffic with a controlled budget.",
      body: [
        "We start from goals and audience, then structure accounts and campaigns clearly.",
        "We monitor results and improve within the budget we agree.",
      ],
      includesExtra: [
        "Basic conversion tracking",
        "Plain-language reporting",
        "Alignment with site content",
      ],
      primaryCta: "Start an ads brief",
    },
    "studio-retainer": {
      slug: "studio-retainer",
      metaTitle: "Site Maintenance & Evolution — MEINDESK Studio",
      metaDescription:
        "Monthly support: content updates, small UX fixes, performance, and direct contact. Scoped together.",
      eyebrow: "Service 04",
      heading: "Maintenance and evolution after launch",
      intro:
        "Small changes, new pages, and technical care — with a monthly scope we agree together.",
      forWho:
        "Teams that want a steady contact after launch instead of hunting freelancers per change.",
      body: [
        "We define a monthly hour scope or task package.",
        "We prioritize what affects conversions, speed, and content.",
      ],
      includesExtra: [
        "Prioritized request queue",
        "Small SEO / copy tweaks",
        "Advice on next features",
      ],
      primaryCta: "Ask about a retainer",
    },
    "pda-services": {
      slug: "pda-services",
      metaTitle: "PDA Services — Wireless Cafe Ordering | MEINDESK Studio",
      metaDescription:
        "Commercial cafeteria PDA / POS: tables, orders, payments, realtime sync. MEINDESK Studio product for cafes and restaurants.",
      eyebrow: "Service 05 · Product",
      heading: "PDA Services — ordering that keeps up with service",
      intro:
        "A commercial PDA system for hospitality: wireless orders from tablet/phone, table management, payments, and realtime kitchen/bar updates — proven in real cafe operations.",
      forWho:
        "Cafes, bars, tavernas, and restaurants that want fast paperless ordering with a clear bill and table control.",
      body: [
        "Floor table map, order composition with modifiers, live lines, and bill in one service app.",
        "Cash/card payments, partial settlement, and realtime sync across devices.",
        "Setup, staff onboarding, and post go-live support — sold as a MEINDESK commercial product, not a one-off demo.",
      ],
      includesExtra: [
        "Service app (Android / web)",
        "Catalog, categories, modifiers",
        "Tables, bill, payments",
        "Realtime sync & basic admin",
        "Training & go-live support",
      ],
      primaryCta: "Request a PDA demo",
    },
  },
  packages: {
    "start-landing": {
      slug: "start-landing",
      metaTitle: "Start / Landing Package €150 — MEINDESK Studio",
      metaDescription:
        "One responsive page with form, essential SEO, and domain connection. Delivery in 3–7 days. Ex-VAT on screen.",
      eyebrow: "Package",
      heading: "Start / Landing — get online fast",
      intro:
        "One strong page with a clear message, contact form, and mobile-first layout when you need to be online quickly.",
      forWho: "New businesses, professionals, and campaigns that need a single clean page.",
      body: [
        "Fixed €150 ex-VAT; 50% start / 50% delivery.",
        "Ships in 3–7 days when your materials are ready.",
      ],
      includesExtra: ["Ready to grow into a Business package later"],
      primaryCta: "Choose Start / Landing",
    },
    "business-website": {
      slug: "business-website",
      metaTitle: "Business Website Package €450 — MEINDESK Studio",
      metaDescription:
        "Brand site up to ~5 pages, essential SEO, form, 30-day support. €450 ex-VAT. Our most popular package.",
      eyebrow: "Package · Popular",
      heading: "Business Website — trust and inquiries",
      intro:
        "A brand site of about five pages that builds trust and earns contacts — with 30-day support.",
      forWho: "Professionals and businesses that need a full presence, not only one page.",
      body: [
        "Fixed €450 ex-VAT; content updates and essential technical SEO.",
        "Delivery in 1–3 weeks depending on your materials.",
      ],
      includesExtra: ["Services / About / Contact structure", "Foundation for a later storefront"],
      primaryCta: "Choose Business",
    },
    "commerce-full": {
      slug: "commerce-full",
      metaTitle: "Commerce / Full Package €900 — MEINDESK Studio",
      metaDescription:
        "Multi-page or small e-shop with catalog and checkout when needed. €900 ex-VAT, 2–5 weeks.",
      eyebrow: "Package",
      heading: "Commerce / Full — multi-page or small e-shop",
      intro:
        "A larger site or entry e-shop with catalog, payments when needed, and bilingual option.",
      forWho: "Teams selling online or needing a more complex page and flow structure.",
      body: [
        "Fixed €900 ex-VAT; milestone payments.",
        "Delivery in 2–5 weeks with clear scope before kickoff.",
      ],
      includesExtra: ["Product/service catalog", "Checkout within agreed scope"],
      primaryCta: "Choose Commerce / Full",
    },
  },
  demos: {},
  work: {
    "greece-tours": {
      slug: "greece-tours",
      metaTitle: "Work: Greece Athens Transfers & Tours — MEINDESK Studio",
      metaDescription:
        "Custom Next.js transfers & tours platform with online booking and SEO. MEINDESK Studio case study.",
      eyebrow: "Case study",
      heading: "Greece Athens Transfers & Tours",
      intro:
        "A transfers and tours platform with online booking, packages, and routes to/from Athens.",
      forWho: "Tour & transfer brands that need booking and SEO — not a brochure site.",
      body: [
        "We designed and built custom booking flows on Next.js.",
        "The result is a live production system with measurable search presence.",
      ],
      includesExtra: ["Online booking", "Packages / routes", "Technical SEO"],
      primaryCta: "I want a similar project",
    },
    "sophia-platanisioti": {
      slug: "sophia-platanisioti",
      metaTitle: "Work: Sofia Platanisioti — MEINDESK Studio",
      metaDescription:
        "Mental health counselor brand site with CMS and bilingual structure. MEINDESK Studio case study.",
      eyebrow: "Case study",
      heading: "Sofia Platanisioti",
      intro:
        "A professional presence for a mental health counselor with clear services and contact.",
      forWho: "Health professionals who need a calm, trustworthy digital identity.",
      body: ["Brand site with CMS and bilingual structure focused on trust and clarity."],
      includesExtra: ["Brand website", "CMS", "Bilingual structure"],
      primaryCta: "I want a similar project",
    },
    efindly: {
      slug: "efindly",
      metaTitle: "Work: Efindly — MEINDESK Studio",
      metaDescription:
        "Full-stack platform with auth, dashboards, and complex workflows. MEINDESK Studio case study.",
      eyebrow: "Case study",
      heading: "Efindly",
      intro:
        "A services discovery and management platform with complex workflows and admin tools.",
      forWho: "Product teams that need a real platform, not a marketing site.",
      body: ["Full-stack build with auth, dashboards, and room for the product to grow."],
      includesExtra: ["Auth", "Admin workflows", "Dashboards"],
      primaryCta: "I want a similar project",
    },
    lifesquare: {
      slug: "lifesquare",
      metaTitle: "Work: Life Square — MEINDESK Studio",
      metaDescription:
        "Live photo platform for events with QR upload and TV display. MEINDESK Studio case study.",
      eyebrow: "Case study",
      heading: "Life Square",
      intro:
        "A live photo and slideshow platform for weddings and events — QR upload, no app required.",
      forWho: "Event brands that need a real-time guest experience.",
      body: ["Real-time web product with QR flow and venue screen display."],
      includesExtra: ["QR upload", "TV / slideshow", "Live sync"],
      primaryCta: "I want a similar project",
    },
    "data-base": {
      slug: "data-base",
      metaTitle: "Work: DataBase Amaliada — MEINDESK Studio",
      metaDescription:
        "Local IT & web services business site in Amaliada. MEINDESK Studio case study.",
      eyebrow: "Case study",
      heading: "DataBase Amaliada",
      intro:
        "A business site for PC/mobile repair and website services in Amaliada.",
      forWho: "Local service businesses that want a clear presence in their city.",
      body: ["Local SEO-friendly site with services and direct contact."],
      includesExtra: ["Services", "Local presence", "Contact"],
      primaryCta: "I want a similar project",
    },
  },
}

// Fix EN demo meta titles properly (the Object.fromEntries above had duplicate keys / messy titles)
en.demos = {
  katalyma: {
    ...el.demos.katalyma,
    metaTitle: "Demo: Guesthouse / Stay — MEINDESK Studio",
    metaDescription:
      "Hospitality demo with rooms, bookings, and a local guide. Adapted to your brand by MEINDESK Studio.",
    eyebrow: "Demo · Hospitality",
    heading: "Guesthouse site that takes direct bookings",
    intro: "Rooms, availability, and a local guide — ready to wear your brand.",
    forWho: "Guesthouses, Airbnb hosts, and small stays that want direct bookings.",
    body: [
      "The demo shows an update and booking-call flow without a heavy platform.",
      "We adapt copy, photos, colors, and forms to your brief.",
    ],
    includesExtra: ["Room pages", "Booking form / flow", "Local guide"],
    primaryCta: "I want this demo",
  },
  ktiniatreio: {
    ...el.demos.ktiniatreio,
    metaTitle: "Demo: Veterinary Clinic — MEINDESK Studio",
    metaDescription: "Veterinary demo with services, trust, and online appointments.",
    eyebrow: "Demo · Health",
    heading: "Veterinary clinic with appointments and trust",
    intro: "Services, team, and appointment booking for pet owners.",
    forWho: "Veterinary clinics that want a clear digital presence.",
    body: ["A structure that answers basics online and drives appointment requests."],
    includesExtra: ["Services & packages", "Appointments", "Trust / reviews block"],
    primaryCta: "I want this demo",
  },
  kommotirio: {
    ...el.demos.kommotirio,
    metaTitle: "Demo: Hair Salon — MEINDESK Studio",
    metaDescription: "Salon demo with price list, services, and online booking.",
    eyebrow: "Demo · Beauty",
    heading: "Hair salon with price list and booking",
    intro: "Services, prices, and easy booking so the calendar fills.",
    forWho: "Salons and beauty studios.",
    body: ["Clear service presentation with CTA to call or form."],
    includesExtra: ["Price list", "Gallery", "Booking"],
    primaryCta: "I want this demo",
  },
  taverna: {
    ...el.demos.taverna,
    metaTitle: "Demo: Restaurant / Tavern — MEINDESK Studio",
    metaDescription: "Restaurant demo with menu, venue story, and table booking.",
    eyebrow: "Demo · Food",
    heading: "Restaurant / tavern that fills tables",
    intro: "Menu, atmosphere, and booking — ready for local dining brands.",
    forWho: "Taverns, restaurants, and cafés that need reservations.",
    body: ["The demo highlights menu and space; booking is the clear CTA."],
    includesExtra: ["Menu", "Table booking", "Map / hours"],
    primaryCta: "I want this demo",
  },
  "enoikiasi-autokiniton": {
    ...el.demos["enoikiasi-autokiniton"],
    metaTitle: "Demo: Car Rental — MEINDESK Studio",
    metaDescription: "Rent-a-car demo with fleet, availability, and booking form.",
    eyebrow: "Demo · Auto",
    heading: "Car rental with fleet and booking",
    intro: "Fleet presentation and booking form for rent-a-car businesses.",
    forWho: "Vehicle rental companies and local fleets.",
    body: ["Clear vehicle cards with CTA to availability / booking."],
    includesExtra: ["Vehicle cards", "Booking form", "Rental terms"],
    primaryCta: "I want this demo",
  },
  "choros-gamou": {
    ...el.demos["choros-gamou"],
    metaTitle: "Demo: Wedding Venue — MEINDESK Studio",
    metaDescription: "Event venue demo with packages, gallery, and availability request.",
    eyebrow: "Demo · Events",
    heading: "Wedding venue with packages and availability",
    intro: "Gallery, packages, and inquiry form for venues.",
    forWho: "Reception venues and wedding spaces.",
    body: ["Visual storytelling plus a clear availability request."],
    includesExtra: ["Gallery", "Packages", "Availability request"],
    primaryCta: "I want this demo",
  },
  odontiatreio: {
    ...el.demos.odontiatreio,
    metaTitle: "Demo: Dental Clinic — MEINDESK Studio",
    metaDescription: "Dental clinic demo with treatments, team, and online booking.",
    eyebrow: "Demo · Health",
    heading: "Dental clinic with treatments and booking",
    intro: "A professional presence that builds trust and drives appointments.",
    forWho: "Dental clinics and practices.",
    body: ["Treatments, team, and booking CTA in one clean flow."],
    includesExtra: ["Treatments", "Team", "Online booking"],
    primaryCta: "I want this demo",
  },
  asfalistiko: {
    ...el.demos.asfalistiko,
    metaTitle: "Demo: Insurance Office — MEINDESK Studio",
    metaDescription: "Insurance office demo with products and inquiry form.",
    eyebrow: "Demo · Services",
    heading: "Insurance office that collects leads",
    intro: "Products and an inquiry form for local insurance offices.",
    forWho: "Agents and offices that want quality inquiries.",
    body: ["Product categories plus a strong contact CTA."],
    includesExtra: ["Products", "Inquiry form", "Trust"],
    primaryCta: "I want this demo",
  },
  pilates: {
    ...el.demos.pilates,
    metaTitle: "Demo: Pilates Studio — MEINDESK Studio",
    metaDescription: "Pilates / fitness demo with classes, schedule, and memberships.",
    eyebrow: "Demo · Fitness",
    heading: "Pilates studio with classes and memberships",
    intro: "Schedule, packages, and signup for studios that grow via members.",
    forWho: "Pilates, yoga, and small fitness studios.",
    body: ["Class structure with CTA to trial / signup."],
    includesExtra: ["Classes", "Schedule", "Memberships"],
    primaryCta: "I want this demo",
  },
  synergeio: {
    ...el.demos.synergeio,
    metaTitle: "Demo: Auto Workshop — MEINDESK Studio",
    metaDescription: "Auto workshop demo with service packages, booking, and contact.",
    eyebrow: "Demo · Auto",
    heading: "Auto workshop with service and booking",
    intro: "Services, trust, and booking for workshops.",
    forWho: "Workshops and auto technicians.",
    body: ["Clear service list with call / form CTA."],
    includesExtra: ["Service packages", "Booking", "Location"],
    primaryCta: "I want this demo",
  },
  "metallika-ktiria": {
    ...el.demos["metallika-ktiria"],
    metaTitle: "Demo: Metal Buildings — MEINDESK Studio",
    metaDescription: "B2B construction demo with projects, specs, and contact form.",
    eyebrow: "Demo · Industry",
    heading: "Metal buildings — B2B project showcase",
    intro: "Projects, specs, and professional contact for builders.",
    forWho: "Construction and industrial businesses.",
    body: ["Project portfolio plus a serious B2B CTA."],
    includesExtra: ["Projects", "Specs", "B2B form"],
    primaryCta: "I want this demo",
  },
  farmakeio: {
    ...el.demos.farmakeio,
    metaTitle: "Demo: Pharmacy — MEINDESK Studio",
    metaDescription: "Pharmacy demo with services, products, and local presence.",
    eyebrow: "Demo · Health",
    heading: "Pharmacy with local presence online",
    intro: "Services, hours, and contact for neighborhood pharmacies.",
    forWho: "Pharmacies that want a clear local presence.",
    body: ["Hours, services, and map on one trust-building page."],
    includesExtra: ["Services", "Hours", "Location"],
    primaryCta: "I want this demo",
  },
}

function enrichFeature(draft: FeatureDraft, lang: StudioLang): StudioSeoFeature {
  const outcomes =
    draft.outcomes && draft.outcomes.length >= 2
      ? draft.outcomes
      : [
          ...(draft.body.length ? draft.body : [draft.intro]),
          draft.forWho,
        ].slice(0, 3)

  while (outcomes.length < 2) {
    outcomes.push(
      lang === "el"
        ? "Καθαρό scope, σταθερή τιμή και γραπτή πρόταση πριν την έναρξη."
        : "Clear scope, fixed price, and a written proposal before kickoff."
    )
  }

  return {
    ...draft,
    heroSupport: draft.heroSupport ?? draft.intro,
    audienceHeading:
      draft.audienceHeading ??
      (lang === "el" ? "Για ποιον είναι" : "Who it’s for"),
    outcomes,
    investmentNote:
      draft.investmentNote ??
      (lang === "el"
        ? "Οι τιμές στην οθόνη είναι χωρίς ΦΠΑ 24%· στο παραστατικό προστίθεται ο ισχύων ΦΠΑ."
        : "On-screen prices are ex-VAT (24%); invoices add the applicable VAT."),
    proofHeading:
      draft.proofHeading ?? (lang === "el" ? "Σχετικές επιλογές" : "Related options"),
    closingHeading:
      draft.closingHeading ??
      (lang === "el" ? "Έτοιμοι να ξεκινήσουμε;" : "Ready to start?"),
    closingBody:
      draft.closingBody ??
      (lang === "el"
        ? "Στείλτε σύντομο brief ή φόρμα — απαντάμε προσωπικά εντός μίας εργάσιμης ημέρας."
        : "Send a short brief or form — we reply personally within one business day."),
  }
}

function enrichHub(draft: HubDraft, lang: StudioLang): StudioSeoHub {
  const outcomes =
    draft.outcomes && draft.outcomes.length >= 2
      ? draft.outcomes
      : draft.body.length >= 2
        ? draft.body.slice(0, 3)
        : [
            draft.intro,
            lang === "el"
              ? "Ξεκινάτε με brief· παίρνετε γραπτή πρόταση πριν πληρώσετε."
              : "Start with a brief; get a written proposal before you pay.",
          ]

  return {
    ...draft,
    forWho:
      draft.forWho ??
      (lang === "el"
        ? "Για επιχειρήσεις και επαγγελματίες που θέλουν καθαρή παρουσία online με σταθερή τιμή."
        : "For businesses and professionals who want a clear online presence at a fixed price."),
    catalogHeading:
      draft.catalogHeading ??
      (lang === "el" ? "Όλες οι επιλογές" : "All options"),
    supportHeading:
      draft.supportHeading ??
      (lang === "el" ? "Πώς προχωράμε" : "How we proceed"),
    supportBody:
      draft.supportBody ??
      (lang === "el"
        ? "Brief → γραπτή πρόταση → design & ανάπτυξη → launch. Χωρίς κρυφές χρεώσεις στο συμφωνημένο εύρος."
        : "Brief → written proposal → design & build → launch. No hidden fees inside the agreed scope."),
    heroSupport: draft.heroSupport ?? draft.intro,
    audienceHeading:
      draft.audienceHeading ??
      (lang === "el" ? "Για ποιον είναι" : "Who it’s for"),
    outcomes,
    investmentNote:
      draft.investmentNote ??
      (lang === "el"
        ? "Οι τιμές στην οθόνη είναι χωρίς ΦΠΑ 24%· στο παραστατικό προστίθεται ο ισχύων ΦΠΑ."
        : "On-screen prices are ex-VAT (24%); invoices add the applicable VAT."),
    proofHeading:
      draft.proofHeading ??
      (lang === "el" ? "Συνέχεια στη διαδρομή" : "Continue the path"),
    closingHeading:
      draft.closingHeading ??
      (lang === "el" ? "Πάμε παρακάτω;" : "Shall we continue?"),
    closingBody:
      draft.closingBody ??
      (lang === "el"
        ? "Επιλέξτε πακέτο ή ξεκινήστε brief — είμαστε στην Αμαλιάδα και απαντάμε γρήγορα."
        : "Pick a package or start a brief — we’re in Amaliada and reply quickly."),
  }
}

function mapRecord<T, U>(
  record: Record<string, T>,
  map: (value: T, key: string) => U
): Record<string, U> {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, map(value, key)])
  )
}

function enrichBundle(draft: StudioSeoBundleDraft, lang: StudioLang): StudioSeoBundle {
  return {
    ui: draft.ui,
    hubs: mapRecord(draft.hubs, (h) => enrichHub(h, lang)) as Record<
      StudioSeoHubKey,
      StudioSeoHub
    >,
    services: mapRecord(draft.services, (f) => enrichFeature(f, lang)),
    packages: mapRecord(draft.packages, (f) => enrichFeature(f, lang)),
    demos: mapRecord(draft.demos, (f) => enrichFeature(f, lang)),
    work: mapRecord(draft.work, (f) => enrichFeature(f, lang)),
  }
}

/** Explicit landing copy for high-traffic services/packages (EL). */
const EL_FEATURE_LANDING: Record<string, Partial<StudioSeoLandingCopy>> = {
  "brand-websites": {
    heroSupport: "Από landing έως εταιρικό site — σταθερή τιμή, πλήρης ιδιοκτησία.",
    outcomes: [
      "Καθαρό μήνυμα και δομή που οδηγεί σε κλήση ή φόρμα.",
      "Mobile-first εμπειρία με βασικό τεχνικό SEO.",
      "Domain δικό σας· κώδικας δικός σας μετά την εξόφληση.",
    ],
    closingHeading: "Θέλετε website που φέρνει αιτήματα;",
    closingBody: "Ξεκινήστε brief για landing ή εταιρικό site — απαντάμε εντός μίας εργάσιμης.",
  },
  "ecommerce-storefronts": {
    heroSupport: "Κατάλογος, checkout και ροές που πουλάνε — από €900 χωρίς ΦΠΑ.",
    outcomes: [
      "Διαδρομή αγοράς χωρίς τρίψιμο μέχρι την πληρωμή ή το αίτημα.",
      "Κατάλογος και ειδοποιήσεις στο συμφωνημένο scope.",
      "Βάση για να μεγαλώσει το κατάστημα αργότερα.",
    ],
  },
  "business-website": {
    heroSupport: "Το πιο δημοφιλές πακέτο — έως ~5 σελίδες, €450 χωρίς ΦΠΑ.",
    outcomes: [
      "Επαγγελματική παρουσία που χτίζει εμπιστοσύνη.",
      "Εύκολη ενημέρωση περιεχομένου και βασικό SEO.",
      "30 ημέρες υποστήριξη μετά τη δημοσίευση.",
    ],
  },
  "pda-services": {
    heroSupport:
      "Εμπορικό PDA για καφέ & εστίαση — τραπέζια, παραγγελίες, πληρωμές, realtime.",
    outcomes: [
      "Γρηγορότερη υπηρεσία χωρίς χαρτί στο πάτωμα.",
      "Καθαρός λογαριασμός και έλεγχος τραπεζιών σε πραγματικό χρόνο.",
      "Go-live με εκπαίδευση προσωπικού και υποστήριξη.",
    ],
    closingHeading: "Θέλετε PDA στο μαγαζί σας;",
    closingBody:
      "Ζητήστε demo — σας δείχνουμε τη ροή υπηρεσίας και προτείνουμε setup για τον χώρο σας.",
  },
}

const EN_FEATURE_LANDING: Record<string, Partial<StudioSeoLandingCopy>> = {
  "brand-websites": {
    heroSupport: "From landing to brand site — fixed price, full ownership.",
    outcomes: [
      "Clear message and structure that drives calls or form fills.",
      "Mobile-first experience with essential technical SEO.",
      "Your domain; your code after payment.",
    ],
    closingHeading: "Want a site that earns inquiries?",
    closingBody: "Start a brief for a landing or brand site — we reply within one business day.",
  },
  "ecommerce-storefronts": {
    heroSupport: "Catalog, checkout, and flows that sell — from €900 ex-VAT.",
    outcomes: [
      "A purchase path with less friction to payment or inquiry.",
      "Catalog and notifications inside the agreed scope.",
      "A foundation to grow the store later.",
    ],
  },
  "business-website": {
    heroSupport: "Our most popular package — up to ~5 pages, €450 ex-VAT.",
    outcomes: [
      "A professional presence that builds trust.",
      "Easy content updates and essential SEO.",
      "30-day support after launch.",
    ],
  },
  "pda-services": {
    heroSupport:
      "Commercial PDA for cafes & restaurants — tables, orders, payments, realtime.",
    outcomes: [
      "Faster floor service without paper tickets.",
      "Clear bills and live table control.",
      "Go-live with staff training and support.",
    ],
    closingHeading: "Want PDA on your floor?",
    closingBody:
      "Request a demo — we’ll walk the service flow and propose a setup for your venue.",
  },
}

function applyFeatureOverrides(
  draft: StudioSeoBundleDraft,
  overrides: Record<string, Partial<StudioSeoLandingCopy>>
) {
  for (const [slug, patch] of Object.entries(overrides)) {
    if (draft.services[slug]) draft.services[slug] = { ...draft.services[slug], ...patch }
    if (draft.packages[slug]) draft.packages[slug] = { ...draft.packages[slug], ...patch }
  }
}

applyFeatureOverrides(el, EL_FEATURE_LANDING)
applyFeatureOverrides(en, EN_FEATURE_LANDING)

export const STUDIO_SEO: Record<StudioLang, StudioSeoBundle> = {
  el: enrichBundle(el, "el"),
  en: enrichBundle(en, "en"),
}

export function getStudioSeo(lang: StudioLang = "el") {
  return STUDIO_SEO[lang]
}

export function getHubMeta(hub: StudioSeoHubKey, lang: StudioLang = "el"): Metadata {
  const h = STUDIO_SEO[lang].hubs[hub]
  return studioPageMeta({
    title: h.metaTitle,
    description: h.metaDescription,
    path: `/${hub}`,
  })
}

export function getFeatureMeta(
  kind: "services" | "packages" | "demos" | "work",
  slug: string,
  lang: StudioLang = "el"
): Metadata | null {
  const feature = STUDIO_SEO[lang][kind][slug]
  if (!feature) return null
  return studioPageMeta({
    title: feature.metaTitle,
    description: feature.metaDescription,
    path: `/${kind}/${slug}`,
  })
}
