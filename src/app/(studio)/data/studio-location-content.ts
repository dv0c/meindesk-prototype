import type { StudioLocation, StudioLocationGroup } from "./studio-locations"
import { getAreaCoveragePhrase } from "./studio-locations"
import { STUDIO_SITE_URL } from "../lib/studio-seo-meta"

export type LocationPageCopy = {
  metaTitle: string
  metaDescription: string
  keywords: string[]
  eyebrow: string
  heading: string
  support: string
  introParagraphs: string[]
  primaryCta: string
  secondaryCta: string
  stats: { value: string; label: string }[]
  whyTitle: string
  whyBody: string
  whyPoints: { title: string; body: string }[]
  audiencesTitle: string
  audiencesIntro: string
  audiences: { title: string; body: string }[]
  servicesTitle: string
  servicesIntro: string
  services: { title: string; body: string; href: string }[]
  processTitle: string
  processIntro: string
  process: { title: string; body: string }[]
  localTitle: string
  localBody: string
  localPoints: string[]
  intentsTitle: string
  intentsIntro: string
  intents: string[]
  packagesTitle: string
  packagesIntro: string
  packages: { title: string; price: string; body: string; href: string }[]
  faqTitle: string
  faqs: { q: string; a: string }[]
  nearbyTitle: string
  closingTitle: string
  closingBody: string
  hubTitle: string
  hubIntro: string
  groupBlurb: string
}

const GROUP_BLURBS: Record<StudioLocationGroup, string> = {
  ileia:
    "Η Ηλεία είναι η έδρα μας. Γνωρίζουμε την τοπική αγορά — από τουρισμό και αγροτικές επιχειρήσεις μέχρι καταστήματα και επαγγελματίες σε Αμαλιάδα, Πύργο και γύρω οικισμούς.",
  peloponnese:
    "Στην Πελοπόννησο και τη Δυτική Ελλάδα οι πελάτες συγκρίνουν online πριν καλέσουν. Χτίζουμε sites με καθαρό μήνυμα, ταχύτητα και τοπικό SEO για Google και Maps.",
  attica:
    "Στην Αττική ο ανταγωνισμός είναι υψηλός. Χτίζουμε sites με ισχυρό μήνυμα, Core Web Vitals και δομή που αντέχει σε SEO και paid campaigns.",
  central:
    "Στη Στερεά Ελλάδα δουλεύουμε με τοπικές επιχειρήσεις που θέλουν επαγγελματική παρουσία χωρίς περιττή πολυπλοκότητα — ξεκάθαρο scope και σταθερή τιμή.",
  macedonia:
    "Στη Μακεδονία εξυπηρετούμε πόλεις με δυναμική αγορά υπηρεσιών. Online συνεργασία, γρήγορη παράδοση και τεχνικό SEO για τοπικές αναζητήσεις.",
  thrace:
    "Στη Θράκη στηρίζουμε επιχειρήσεις που θέλουν σύγχρονο site και καθαρή επικοινωνία με πελάτες — από εταιρική παρουσία μέχρι e-shop.",
  epirus:
    "Στην Ήπειρο συνδυάζουμε τουριστικές και τοπικές ανάγκες: κρατήσεις, παρουσίαση υπηρεσιών και τοπικό SEO για να σας βρίσκουν οι σωστοί πελάτες.",
  thessaly:
    "Στη Θεσσαλία φτιάχνουμε websites για εμπόριο, υπηρεσίες και παραγωγή — με έμφαση σε ταχύτητα, κινητό και μετατροπές.",
  crete:
    "Στην Κρήτη δουλεύουμε συχνά με τουρισμό, εστίαση και τοπικά brands: πολυγλωσσία όπου χρειάζεται, κρατήσεις και ισχυρή εμφάνιση στο Google.",
  islands:
    "Στα νησιά μετράει η ταχύτητα σε κινητό και η καθαρή παρουσία για επισκέπτες και ντόπιους. Στήνουμε sites έτοιμα για σεζόν και Google Business.",
}

function uniqueList(items: string[]): string[] {
  return [...new Set(items)]
}

function uniqueKeywords(location: StudioLocation): string[] {
  const { name, nameEn, prefecture, prefectureEn, locative } = location
  return uniqueList([
    `κατασκευή ιστοσελίδας ${locative}`,
    `κατασκευή ιστοσελίδας ${name}`,
    `κατασκευή ιστοσελίδων ${name}`,
    `δημιουργία ιστοσελίδας ${name}`,
    `web design ${name}`,
    `ιστοσελίδα ${name}`,
    `e-shop ${name}`,
    `SEO ${name}`,
    `κατασκευή ιστοσελίδας ${prefecture}`,
    `website development ${nameEn}`,
    `web design ${prefectureEn}`,
    "MEINDESK Studio",
  ])
}

function clipDescription(text: string, max = 155): string {
  if (text.length <= max) return text
  const sliced = text.slice(0, max - 1)
  const lastSpace = sliced.lastIndexOf(" ")
  return `${(lastSpace > 110 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

function locationMetaTitle(location: StudioLocation): string {
  const base = `Κατασκευή ιστοσελίδας ${location.locative}`
  const branded = `${base} | MEINDESK Studio`
  if (branded.length > 60) return `${base} | MEINDESK`
  if (branded.length >= 50) return branded
  const region =
    location.name === location.prefecture ? "Ελλάδα" : location.prefecture
  const padded = `${base} | ${region} | MEINDESK Studio`
  if (padded.length <= 60) return padded
  const compact = `${base} | ${region} | MEINDESK`
  return compact.length <= 60 ? compact : branded
}

export function buildLocationPageCopy(location: StudioLocation): LocationPageCopy {
  const { name, nameEn, prefecture, prefectureEn, group, locative, focus } = location
  const groupBlurb = GROUP_BLURBS[group]
  const area = getAreaCoveragePhrase(location)
  const andArea = area === "πανελλαδικά" ? "και πανελλαδικά" : `και ${area}`
  const metaTitle = locationMetaTitle(location)
  const metaDescription = clipDescription(
    `Κατασκευή ιστοσελίδας ${locative}. Web design, e-shop και SEO από το MEINDESK Studio — σταθερή τιμή και εξυπηρέτηση ${area === "πανελλαδικά" ? `${locative} και πανελλαδικά` : area}.`
  )

  return {
    metaTitle,
    metaDescription,
    keywords: uniqueKeywords(location),
    eyebrow: `ΚΑΤΑΣΚΕΥΗ ΙΣΤΟΣΕΛΙΔΑΣ · ${name.toUpperCase()} · ${prefecture.toUpperCase()}`,
    heading: `Κατασκευή ιστοσελίδας ${locative}`,
    support: `Επαγγελματικό web design για επιχειρήσεις ${locative} ${andArea}. Websites, e-shops και ψηφιακά προϊόντα με μετρήσιμο αποτέλεσμα.`,
    introParagraphs: [
      `Αν ψάχνετε κατασκευή ιστοσελίδας ${locative}, το MEINDESK Studio σχεδιάζει sites που φορτώνουν γρήγορα, φαίνονται επαγγελματικά και οδηγούν σε κλήσεις, φόρμες ή πωλήσεις. Η τοπική αγορά κινείται γύρω από ${focus}.`,
      `${groupBlurb} Η έδρα μας είναι στην Αμαλιάδα Ηλείας και συνεργαζόμαστε online με επιχειρήσεις ${locative} και πανελλαδικά.`,
      `Κάθε έργο ${locative} ξεκινά με γραπτή πρόταση, σταθερή τιμή στο συμφωνημένο εύρος και τεχνικό SEO: titles, sitemap, schema και Core Web Vitals. Στόχος είναι η σελίδα σας να είναι έτοιμη για Google και Google Business Profile.`,
    ],
    primaryCta: "Ξεκινήστε brief",
    secondaryCta: "Δείτε πακέτα",
    stats: [
      { value: "5+", label: "Live έργα πελατών" },
      { value: "24h", label: "Πρώτη απάντηση" },
      { value: "100%", label: "Σταθερή τιμή στο scope" },
    ],
    whyTitle: `Γιατί ιστοσελίδα ${locative};`,
    whyBody: `Οι πελάτες ${locative} ${andArea} ψάχνουν online πριν καλέσουν. Μια καθαρή, γρήγορη ιστοσελίδα χτίζει εμπιστοσύνη, δείχνει τις υπηρεσίες σας και οδηγεί σε κλήσεις ή κρατήσεις.`,
    whyPoints: [
      {
        title: `Τοπική εμφάνιση στο Google — ${name}`,
        body: `Σωστή δομή, ταχύτητα και τοπικό SEO ώστε να σας βρίσκουν σε αναζητήσεις τύπου «υπηρεσία ${name}» ή «${name} ${prefecture}».`,
      },
      {
        title: "Επαγγελματική εικόνα",
        body: `Σύγχρονο design για επιχειρήσεις ${locative} — χωρίς έτοιμα θέματα που μοιάζουν σε όλους.`,
      },
      {
        title: "Σταθερό κόστος",
        body: "Γραπτή πρόταση με scope και τιμή πριν ξεκινήσουμε. Χωρίς κρυφές χρεώσεις στο συμφωνημένο εύρος.",
      },
      {
        title: "Υποστήριξη μετά το launch",
        body: "Hosting, ενημερώσεις και μικρές αλλαγές όταν τις χρειάζεστε — με ξεκάθαρη επικοινωνία από την Αμαλιάδα προς όλη την Ελλάδα.",
      },
    ],
    audiencesTitle: `Για ποιους φτιάχνουμε site ${locative}`,
    audiencesIntro: `Κατασκευή ιστοσελίδας και e-shop για διαφορετικούς κλάδους ${locative} — με μήνυμα και δομή προσαρμοσμένα στον στόχο σας.`,
    audiences: [
      {
        title: "Καταστήματα & λιανική",
        body: `Κατάλογος, ωράριο, χάρτης και call-to-action για πελάτες ${locative}.`,
      },
      {
        title: "Επαγγελματίες & υπηρεσίες",
        body: "Ξεκάθαρη παρουσίαση υπηρεσιών, αξιοπιστία και φόρμα ή τηλέφωνο σε κάθε σελίδα.",
      },
      {
        title: "Εστίαση & τουρισμός",
        body: "Μενού, κρατήσεις, γκαλερί και — όπου χρειάζεται — PDA παραγγελιοληψία.",
      },
      {
        title: "E-shop & παραγωγή",
        body: "Κατάλογος προϊόντων, πληρωμές και ροή παραγγελίας για τοπικές ή πανελλαδικές πωλήσεις.",
      },
    ],
    servicesTitle: `Υπηρεσίες κατασκευής ιστοσελίδας ${locative}`,
    servicesIntro: `Από εταιρική παρουσία μέχρι e-shop ή retainer — επιλέγουμε stack και δομή με βάση τον στόχο σας ${locative} (${nameEn}).`,
    services: [
      {
        title: `Εταιρικές ιστοσελίδες ${name}`,
        body: `Landing και πολυσελίδα παρουσίαση υπηρεσιών ${locative} — γρήγορη, SEO-ready, έτοιμη για Google Business.`,
        href: "/services/brand-websites",
      },
      {
        title: `E-shop ${name}`,
        body: `Κατάλογος, καλάθι και πληρωμές με καθαρή ροή αγοράς για επιχειρήσεις ${locative}.`,
        href: "/services/ecommerce-storefronts",
      },
      {
        title: "Retainer & υποστήριξη",
        body: "Συνεχής φροντίδα, μικρές εξελίξεις και προτεραιότητα όταν η επιχείρηση μεγαλώνει.",
        href: "/services/studio-retainer",
      },
      {
        title: "PDA / παραγγελιοληψία",
        body: "Για εστίαση και χώρους με τραπέζια — παραγγελίες από tablet με ροή κουζίνας.",
        href: "/services/pda-services",
      },
      {
        title: `Digital ads ${name}`,
        body: `Google και Meta campaigns που φέρνουν επισκέψεις και leads ${locative} ${andArea}.`,
        href: "/services/digital-ads",
      },
      {
        title: "Hosting & φροντίδα",
        body: "Ασφαλής φιλοξενία, SSL, backups και συντήρηση μετά την παράδοση.",
        href: "/hosting",
      },
    ],
    processTitle: `Πώς δουλεύουμε για έργα ${locative}`,
    processIntro: `Ίδια διαδικασία για κάθε κατασκευή ιστοσελίδας ${locative}: καθαρά βήματα, γραπτά παραδοτέα και χωρίς ασαφείς χρόνους.`,
    process: [
      {
        title: "1. Brief",
        body: `Σύντομη φόρμα ή κλήση. Καταλαβαίνουμε στόχο, κοινό και τι πρέπει να πουλάει η σελίδα σας ${locative}.`,
      },
      {
        title: "2. Πρόταση",
        body: "Scope, ενδεικτικά screens, χρόνος και σταθερή τιμή — πριν δεσμευτείτε.",
      },
      {
        title: "3. Design & ανάπτυξη",
        body: "Design στο browser, αναθεωρήσεις στο συμφωνημένο εύρος, σύγχρονο stack (Next.js όπου ταιριάζει).",
      },
      {
        title: "4. Launch & SEO basics",
        body: "Domain, SSL, sitemap, schema, εκπαίδευση και παράδοση με checklist.",
      },
    ],
    localTitle: `Τοπικό SEO ${name} — ${prefecture}`,
    localBody: `Η ιστοσελίδα δεν αρκεί από μόνη της. Τη στήνουμε ώστε να μιλάει στην αγορά ${locative}: σωστά titles, δομή υπηρεσιών, ταχύτητα και συμβατότητα με Google Business Profile.`,
    localPoints: [
      `Στόχευση για «κατασκευή ιστοσελίδας ${name}», «web design ${name}» και κλαδικές αναζητήσεις`,
      `Τοπικά σήματα: πόλη ${name}, νομός ${prefecture}, NAP και call-to-action`,
      "Γρήγορη φόρτωση σε κινητό — κρίσιμο για τοπικούς πελάτες",
      "Τεχνικό SEO: sitemap, canonicals, schema.org, Core Web Vitals",
      "Έτοιμη βάση για Google Ads όταν θέλετε να επιταχύνετε leads",
      "Εσωτερικοί σύνδεσμοι προς υπηρεσίες, πακέτα και γειτονικές περιοχές",
    ],
    intentsTitle: `Τι ψάχνουν οι επιχειρήσεις ${locative}`,
    intentsIntro: `Καλύπτουμε τις συχνότερες αναζητήσεις γύρω από κατασκευή ιστοσελίδας και ψηφιακή παρουσία ${locative} (${nameEn}, ${prefectureEn}).`,
    intents: uniqueList([
      `κατασκευή ιστοσελίδας ${name}`,
      `κατασκευή ιστοσελίδων ${name}`,
      `δημιουργία ιστοσελίδας ${name}`,
      `web design ${name}`,
      `e-shop ${name}`,
      `SEO ${name}`,
      `Google Business ${name}`,
      `κατασκευή ιστοσελίδας ${prefecture}`,
      `website ${nameEn}`,
      `web design ${prefectureEn}`,
    ]),
    packagesTitle: `Πακέτα ιστοσελίδας για ${name}`,
    packagesIntro: `Διαφανή πακέτα για να ξεκινήσετε γρήγορα ${locative}. Το τελικό scope επιβεβαιώνεται στη γραπτή πρόταση.`,
    packages: [
      {
        title: "Start Landing",
        price: "από €150",
        body: `Μια δυνατή σελίδα με καθαρό μήνυμα, φόρμα και βασικό SEO — ιδανική για γρήγορη είσοδο online ${locative}.`,
        href: "/packages/start-landing",
      },
      {
        title: "Business Website",
        price: "από €450",
        body: `Πολυσελίδα παρουσίαση υπηρεσιών και SEO foundation για επιχειρήσεις ${locative}.`,
        href: "/packages/business-website",
      },
      {
        title: "Commerce Full",
        price: "κατόπιν brief",
        body: "Κατάλογος, πληρωμές και ροή παραγγελίας προσαρμοσμένη στο προϊόν σας.",
        href: "/packages/commerce-full",
      },
    ],
    faqTitle: `Συχνές ερωτήσεις — κατασκευή ιστοσελίδας ${name}`,
    faqs: [
      {
        q: `Κάνετε κατασκευή ιστοσελίδας ${locative};`,
        a: `Ναι. Εξυπηρετούμε επιχειρήσεις ${locative} ${andArea}, με έδρα την Αμαλιάδα Ηλείας. Η συνεργασία γίνεται online ή με ραντεβού όπου χρειάζεται.`,
      },
      {
        q: `Πόσο κοστίζει μια ιστοσελίδα ${locative};`,
        a: "Εξαρτάται από το scope. Ξεκινάμε από πακέτα τύπου Start Landing και δίνουμε σταθερή τιμή στη γραπτή πρόταση πριν την έναρξη.",
      },
      {
        q: `Πόσος χρόνος χρειάζεται για website ${locative};`,
        a: "Ένα απλό website συνήθως ολοκληρώνεται σε λίγες εβδομάδες μετά το εγκεκριμένο brief και τα υλικά σας (κείμενα, φωτογραφίες, λογότυπο).",
      },
      {
        q: `Θα φαίνομαι στο Google ${locative};`,
        a: `Στήνουμε τεχνικό SEO και δομή για τοπικές αναζητήσεις ${locative} ${andArea}. Η κατάταξη εξαρτάται και από ανταγωνισμό και περιεχόμενο — σας εξηγούμε ρεαλιστικά τι να περιμένετε.`,
      },
      {
        q: `Κάνετε και e-shop ${locative};`,
        a: `Ναι. Σχεδιάζουμε e-shop με κατάλογο, καλάθι και πληρωμές — κατάλληλο για τοπικές ή πανελλαδικές πωλήσεις από επιχειρήσεις ${locative}.`,
      },
      {
        q: "Χρειάζομαι δικό μου domain;",
        a: "Το domain μένει πάντα δικό σας. Μπορούμε να το αγοράσουμε ή να το συνδέσουμε εμείς, ή να το φέρετε έτοιμο.",
      },
      {
        q: `Εξυπηρετείτε μόνο ${name} ή και άλλες περιοχές;`,
        a: `Εξυπηρετούμε επιχειρήσεις ${locative} ${andArea} και πανελλαδικά μέσω online συνεργασίας. Η φυσική μας έδρα είναι στην Αμαλιάδα.`,
      },
      {
        q: "Περιλαμβάνεται hosting και SSL;",
        a: "Μπορούμε να αναλάβουμε hosting, SSL, backups και βασική συντήρηση μετά το launch — με ξεκάθαρο μηνιαίο ή ετήσιο πλάνο.",
      },
    ],
    nearbyTitle: `Κατασκευή ιστοσελίδας κοντά σε ${name}`,
    closingTitle: `Έτοιμοι για κατασκευή ιστοσελίδας ${locative};`,
    closingBody: `Στείλτε σύντομο brief ή καλέστε μας. Απαντάμε εντός μίας εργάσιμης ημέρας με επόμενο βήμα και ενδεικτικό εύρος για έργο ${locative} (${prefecture}).`,
    hubTitle: "Κατασκευή ιστοσελίδας σε όλη την Ελλάδα",
    hubIntro:
      "Επιλέξτε την περιοχή σας. Κάθε σελίδα στοχεύει τοπικές αναζητήσεις — με την ίδια ποιότητα παράδοσης από το MEINDESK Studio.",
    groupBlurb,
  }
}

export function buildLocationHubCopy() {
  return {
    metaTitle:
      "Κατασκευή ιστοσελίδας ανά περιοχή | Ελλάδα | MEINDESK Studio",
    metaDescription:
      "Κατασκευή ιστοσελίδας σε Αμαλιάδα, Πάτρα, Αθήνα, Θεσσαλονίκη, Ιωάννινα και σε όλη την Ελλάδα. Τοπικά SEO landings για web design, e-shop και hosting.",
    keywords: [
      "κατασκευή ιστοσελίδας Ελλάδα",
      "κατασκευή ιστοσελίδων",
      "web design Ελλάδα",
      "κατασκευή ιστοσελίδας Αμαλιάδα",
      "κατασκευή ιστοσελίδας Πάτρα",
      "κατασκευή ιστοσελίδας Αθήνα",
      "κατασκευή ιστοσελίδας Θεσσαλονίκη",
      "MEINDESK Studio",
    ],
    eyebrow: "ΤΟΠΙΚΑ SEO LANDINGS · ΕΛΛΑΔΑ",
    heading: "Κατασκευή ιστοσελίδας ανά περιοχή",
    support:
      "Επιλέξτε πόλη ή περιοχή. Κάθε σελίδα καλύπτει τοπικές αναζητήσεις για κατασκευή ιστοσελίδας, web design και e-shop από το MEINDESK Studio.",
    introParagraphs: [
      "Το MEINDESK Studio προσφέρει κατασκευή ιστοσελίδας και web design σε όλη την Ελλάδα, με έδρα την Αμαλιάδα Ηλείας. Από τον νομό Ηλείας μέχρι Αθήνα, Πάτρα, Θεσσαλονίκη, Ιωάννινα, Κρήτη και νησιά — κάθε τοπική σελίδα στοχεύει τις αναζητήσεις της περιοχής.",
      "Επιλέξτε την πόλη σας παρακάτω για υπηρεσίες, διαδικασία, τοπικό SEO, πακέτα και FAQ. Αν δεν βλέπετε την περιοχή σας, ξεκινήστε brief — εξυπηρετούμε πανελλαδικά.",
    ],
  }
}

export function buildLocationJsonLd(location: StudioLocation, copy: LocationPageCopy) {
  const url = `${STUDIO_SITE_URL}/kataskevi-istoselidas/${location.slug}`
  const provider = {
    "@type": "ProfessionalService" as const,
    "@id": `${STUDIO_SITE_URL}/#organization`,
    name: "MEINDESK Studio",
    url: STUDIO_SITE_URL,
    telephone: ["+302622027902", "+306986871900"],
    email: "hello@meindesk.gr",
    image: `${STUDIO_SITE_URL}/studio/og-default.png`,
    logo: `${STUDIO_SITE_URL}/studio/logo-light.svg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "25ης Μαρτίου 24",
      addressLocality: "Αμαλιάδα",
      postalCode: "272 00",
      addressRegion: "Ηλεία",
      addressCountry: "GR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 37.798,
      longitude: 21.351,
    },
    areaServed: [
      { "@type": "City", name: location.name },
      { "@type": "AdministrativeArea", name: location.prefecture },
      { "@type": "Country", name: "Greece" },
    ],
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: copy.metaTitle,
        description: copy.metaDescription,
        inLanguage: "el-GR",
        isPartOf: { "@id": `${STUDIO_SITE_URL}/#website` },
        about: { "@id": `${url}#service` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${STUDIO_SITE_URL}/studio/og-default.png`,
        },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: copy.heading,
        alternateName: [
          `Web design ${location.name}`,
          `Website development ${location.nameEn}`,
          `Δημιουργία ιστοσελίδας ${location.name}`,
          `Κατασκευή ιστοσελίδων ${location.name}`,
        ],
        description: copy.metaDescription,
        serviceType: [
          "Website design",
          "Website development",
          "E-commerce",
          "Local SEO",
        ],
        provider,
        areaServed: {
          "@type": "City",
          name: location.name,
          geo: {
            "@type": "GeoCoordinates",
            latitude: location.lat,
            longitude: location.lng,
          },
          address: {
            "@type": "PostalAddress",
            addressLocality: location.name,
            addressRegion: location.prefecture,
            addressCountry: "GR",
          },
        },
        url,
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "EUR",
          lowPrice: "150",
          offerCount: "3",
          availability: "https://schema.org/InStock",
          url: `${STUDIO_SITE_URL}/packages`,
        },
      },
      {
        "@type": "HowTo",
        name: `Πώς γίνεται η κατασκευή ιστοσελίδας ${location.locative}`,
        description: copy.processIntro,
        step: copy.process.map((step, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: step.title,
          text: step.body,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: copy.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Αρχική",
            item: `${STUDIO_SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Κατασκευή ιστοσελίδας",
            item: `${STUDIO_SITE_URL}/kataskevi-istoselidas`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: location.name,
            item: url,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: `Υπηρεσίες κατασκευής ιστοσελίδας ${location.name}`,
        itemListElement: copy.services.map((service, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: service.title,
          url: `${STUDIO_SITE_URL}${service.href}`,
        })),
      },
    ],
  }
}
