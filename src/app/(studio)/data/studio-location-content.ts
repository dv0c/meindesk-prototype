import type { StudioLocation, StudioLocationGroup } from "./studio-locations"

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
    "Στην Πελοπόννησο και τη Δυτική Ελλάδα καλύπτουμε πόλεις με έντονο ανταγωνισμό online: καθαρό branding, ταχύτητα και τοπικό SEO για να ξεχωρίζετε σε Google και Maps.",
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

function uniqueKeywords(location: StudioLocation): string[] {
  const { name, nameEn, prefecture, prefectureEn } = location
  return [
    `κατασκευή ιστοσελίδας ${name}`,
    `δημιουργία ιστοσελίδας ${name}`,
    `web design ${name}`,
    `ιστοσελίδα ${name}`,
    `e-shop ${name}`,
    `κατασκευή website ${name}`,
    `SEO ${name}`,
    `ψηφιακό μάρκετινγκ ${name}`,
    `κατασκευή ιστοσελίδας ${prefecture}`,
    `web design ${prefecture}`,
    `website development ${nameEn}`,
    `web design ${nameEn}`,
    `website ${prefectureEn}`,
    "MEINDESK Studio",
    "Αμαλιάδα",
    "Ηλεία",
  ]
}

export function buildLocationPageCopy(location: StudioLocation): LocationPageCopy {
  const { name, nameEn, prefecture, prefectureEn, group } = location
  const area = `την περιοχή ${name}`
  const inArea = `στην περιοχή ${name}`
  const groupBlurb = GROUP_BLURBS[group]

  return {
    metaTitle: `Κατασκευή Ιστοσελίδας ${name} | Web Design ${prefecture} | MEINDESK`,
    metaDescription: `Κατασκευή ιστοσελίδας ${name} (${prefecture}). Web design, e-shop, SEO και hosting από το MEINDESK Studio — σταθερή τιμή, γρήγορη παράδοση, εξυπηρέτηση σε όλη την ${prefecture} και online σε όλη την Ελλάδα.`,
    keywords: uniqueKeywords(location),
    eyebrow: `ΚΑΤΑΣΚΕΥΗ ΙΣΤΟΣΕΛΙΔΑΣ · ${name.toUpperCase()} · ${prefecture.toUpperCase()}`,
    heading: `Κατασκευή ιστοσελίδας ${name}`,
    support: `Επαγγελματικό web design και ανάπτυξη για επιχειρήσεις ${inArea} και την ${prefecture}. Websites, e-shops και ψηφιακά προϊόντα με μετρήσιμο αποτέλεσμα — από το brief μέχρι το launch.`,
    introParagraphs: [
      `Αν ψάχνετε κατασκευή ιστοσελίδας ${inArea}, το MEINDESK Studio σχεδιάζει και αναπτύσσει sites που φορτώνουν γρήγορα, φαίνονται επαγγελματικά και οδηγούν σε κλήσεις, φόρμες ή πωλήσεις. Η έδρα μας είναι στην Αμαλιάδα Ηλείας· εξυπηρετούμε ${area} και όλη την ${prefecture} με online συνεργασία.`,
      `${groupBlurb}`,
      `Δουλεύουμε με καθαρό scope: γραπτή πρόταση, σταθερή τιμή στο συμφωνημένο εύρος και τεχνικό SEO (titles, sitemap, schema, Core Web Vitals) ώστε η παρουσία σας ${inArea} να είναι έτοιμη για Google και Google Business Profile. Website development για ${nameEn}, ${prefectureEn} — χωρίς έτοιμα θέματα που μοιάζουν σε όλους.`,
    ],
    primaryCta: "Ξεκινήστε brief",
    secondaryCta: "Δείτε πακέτα",
    stats: [
      { value: "5+", label: "Live έργα πελατών" },
      { value: "24h", label: "Πρώτη απάντηση" },
      { value: "100%", label: "Σταθερή τιμή στο scope" },
    ],
    whyTitle: `Γιατί ιστοσελίδα ${inArea};`,
    whyBody: `Οι πελάτες ${inArea} και στην ${prefecture} ψάχνουν online πριν καλέσουν. Μια καθαρή, γρήγορη ιστοσελίδα χτίζει εμπιστοσύνη, δείχνει τις υπηρεσίες σας και οδηγεί σε κλήσεις ή κρατήσεις — χωρίς να εξαρτάστε μόνο από social media.`,
    whyPoints: [
      {
        title: `Τοπική εμφάνιση στο Google — ${name}`,
        body: `Σωστή δομή, ταχύτητα και τοπικό SEO ώστε να σας βρίσκουν σε αναζητήσεις τύπου «υπηρεσία ${name}» ή «${name} ${prefecture}».`,
      },
      {
        title: "Επαγγελματική εικόνα",
        body: `Σύγχρονο design για επιχειρήσεις ${inArea} — όχι generic templates που μοιάζουν σε ανταγωνιστές.`,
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
    audiencesTitle: `Για ποιους φτιάχνουμε site ${inArea}`,
    audiencesIntro: `Κατασκευή ιστοσελίδας και e-shop για διαφορετικούς κλάδους ${inArea} και την ${prefecture} — με μήνυμα και δομή προσαρμοσμένα στον στόχο σας.`,
    audiences: [
      {
        title: "Καταστήματα & λιανική",
        body: `Κατάλογος, ωράριο, χάρτης και call-to-action για πελάτες ${inArea}.`,
      },
      {
        title: "Επαγγελματίες & υπηρεσίες",
        body: "Ξεκάθαρη παρουσίαση υπηρεσιών, αξιοπιστία και φόρμα/τηλέφωνο σε κάθε σελίδα.",
      },
      {
        title: "Εστίαση & τουρισμός",
        body: "Menu, κρατήσεις, γκαλερί και — όπου χρειάζεται — PDA παραγγελιοληψία.",
      },
      {
        title: "E-shop & παραγωγή",
        body: "Κατάλογος προϊόντων, πληρωμές και ροή παραγγελίας για τοπικές ή πανελλαδικές πωλήσεις.",
      },
    ],
    servicesTitle: `Υπηρεσίες κατασκευής ιστοσελίδας ${inArea}`,
    servicesIntro: `Από εταιρική παρουσία μέχρι e-shop ή retainer — επιλέγουμε stack και δομή με βάση τον στόχο σας ${inArea} (${nameEn}).`,
    services: [
      {
        title: `Εταιρικές ιστοσελίδες ${name}`,
        body: `Landing και πολυσελίδα παρουσίαση υπηρεσιών για ${area} — γρήγορη, SEO-ready, έτοιμη για Google Business.`,
        href: "/services/brand-websites",
      },
      {
        title: `E-shop ${name}`,
        body: `Κατάλογος, καλάθι και πληρωμές με καθαρή ροή αγοράς για επιχειρήσεις ${inArea}.`,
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
        body: `Google & Meta campaigns που φέρνουν επισκέψεις και leads ${inArea} και στην ${prefecture}.`,
        href: "/services/digital-ads",
      },
      {
        title: "Hosting & φροντίδα",
        body: "Ασφαλής φιλοξενία, SSL, backups και συντήρηση μετά την παράδοση.",
        href: "/hosting",
      },
    ],
    processTitle: `Πώς δουλεύουμε για έργα ${inArea}`,
    processIntro: `Ίδια διαδικασία για κάθε κατασκευή ιστοσελίδας ${inArea}: καθαρά βήματα, γραπτά παραδοτέα και χωρίς ασαφείς χρόνους.`,
    process: [
      {
        title: "1. Brief",
        body: `Σύντομη φόρμα ή κλήση. Καταλαβαίνουμε στόχο, κοινό και τι πρέπει να πουλάει η σελίδα σας ${inArea}.`,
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
        body: "Domain, SSL, sitemap, schema, training και παράδοση με checklist.",
      },
    ],
    localTitle: `Τοπικό SEO ${name} — ${prefecture}`,
    localBody: `Η ιστοσελίδα δεν αρκεί από μόνη της. Τη στήνουμε ώστε να «μιλάει» ${inArea} και την ${prefecture}: σωστά titles, δομή υπηρεσιών, ταχύτητα και συμβατότητα με Google Business Profile. Στόχος: να σας βρίσκουν όταν ψάχνουν σχετικές υπηρεσίες ${inArea}.`,
    localPoints: [
      `Βελτιστοποίηση για «κατασκευή ιστοσελίδας ${name}», «web design ${name}» και κλαδικές αναζητήσεις`,
      `Τοπικά σήματα: πόλη ${name}, νομός ${prefecture}, NAP και call-to-action`,
      "Γρήγορη φόρτωση σε κινητό — κρίσιμο για τοπικούς πελάτες",
      "Τεχνικό SEO: sitemap, canonicals, schema.org, Core Web Vitals",
      "Έτοιμη βάση για Google Ads όταν θέλετε να επιταχύνετε leads",
      `Εσωτερικοί σύνδεσμοι προς υπηρεσίες και πακέτα — ισχυρότερο topical coverage για ${name}`,
    ],
    intentsTitle: `Τι ψάχνουν οι επιχειρήσεις ${inArea}`,
    intentsIntro: `Καλύπτουμε τις συχνότερες αναζητήσεις γύρω από κατασκευή ιστοσελίδας και digital παρουσία ${inArea} (${nameEn}, ${prefectureEn}).`,
    intents: [
      `κατασκευή ιστοσελίδας ${name}`,
      `δημιουργία ιστοσελίδας ${name}`,
      `web design ${name}`,
      `e-shop ${name}`,
      `φτιάξε ιστοσελίδα ${name}`,
      `SEO ${name}`,
      `Google Business ${name}`,
      `κατασκευή ιστοσελίδας ${prefecture}`,
      `website ${nameEn}`,
      `web design ${prefectureEn}`,
    ],
    packagesTitle: `Πακέτα ιστοσελίδας για ${name}`,
    packagesIntro: `Διαφανή πακέτα για να ξεκινήσετε γρήγορα ${inArea}. Το τελικό scope επιβεβαιώνεται στη γραπτή πρόταση.`,
    packages: [
      {
        title: "Start Landing",
        price: "από €150",
        body: `Μια δυνατή σελίδα με καθαρό μήνυμα, φόρμα και βασικό SEO — ιδανική για γρήγορη είσοδο online ${inArea}.`,
        href: "/packages/start-landing",
      },
      {
        title: "Business Website",
        price: "από €450",
        body: `Πολυσελίδα παρουσίαση υπηρεσιών και SEO foundation για επιχειρήσεις ${inArea}.`,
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
        q: `Κάνετε κατασκευή ιστοσελίδας ${inArea};`,
        a: `Ναι. Εξυπηρετούμε επιχειρήσεις ${inArea} και σε όλη την ${prefecture}, με έδρα την Αμαλιάδα Ηλείας. Η συνεργασία γίνεται online ή με ραντεβού όπου χρειάζεται.`,
      },
      {
        q: `Πόσο κοστίζει μια ιστοσελίδα ${inArea};`,
        a: "Εξαρτάται από scope. Ξεκινάμε από πακέτα τύπου Start Landing και δίνουμε σταθερή τιμή στη γραπτή πρόταση πριν την έναρξη.",
      },
      {
        q: `Πόσος χρόνος χρειάζεται για website ${inArea};`,
        a: "Ένα απλό website συνήθως ολοκληρώνεται σε λίγες εβδομάδες μετά το approved brief και τα υλικά σας (κείμενα, φωτογραφίες, λογότυπο).",
      },
      {
        q: `Θα φαίνομαι στο Google από ${name};`,
        a: `Στήνουμε τεχνικό SEO και δομή για τοπικές αναζητήσεις στην περιοχή ${name} και την ${prefecture}. Η κατάταξη εξαρτάται και από ανταγωνισμό/περιεχόμενο — σας εξηγούμε ρεαλιστικά τι να περιμένετε.`,
      },
      {
        q: `Κάνετε και e-shop ${inArea};`,
        a: `Ναι. Σχεδιάζουμε e-shop με κατάλογο, καλάθι και πληρωμές — κατάλληλο για τοπικές ή πανελλαδικές πωλήσεις από επιχειρήσεις ${inArea}.`,
      },
      {
        q: "Χρειάζομαι δικό μου domain;",
        a: "Το domain μένει πάντα δικό σας. Μπορούμε να το αγοράσουμε/συνδέσουμε εμείς ή να το φέρετε έτοιμο.",
      },
      {
        q: `Εξυπηρετείτε μόνο ${name} ή όλη την ${prefecture};`,
        a: `Εξυπηρετούμε ${area}, όλη την ${prefecture} και πανελλαδικά μέσω online συνεργασίας. Η φυσική μας έδρα είναι στην Αμαλιάδα.`,
      },
      {
        q: "Περιλαμβάνεται hosting και SSL;",
        a: "Μπορούμε να αναλάβουμε hosting, SSL, backups και βασική συντήρηση μετά το launch — με ξεκάθαρο μηνιαίο ή ετήσιο πλάνο.",
      },
    ],
    nearbyTitle: `Κατασκευή ιστοσελίδας κοντά στην ${name}`,
    closingTitle: `Έτοιμοι για κατασκευή ιστοσελίδας ${inArea};`,
    closingBody: `Στείλτε σύντομο brief ή καλέστε μας. Απαντάμε εντός μίας εργάσιμης ημέρας με επόμενο βήμα και ενδεικτικό εύρος για έργο ${inArea} (${prefecture}).`,
    hubTitle: "Κατασκευή ιστοσελίδας σε όλη την Ελλάδα",
    hubIntro:
      "Επιλέξτε την περιοχή σας. Κάθε σελίδα στοχεύει τοπικές αναζητήσεις — με την ίδια ποιότητα παράδοσης από το MEINDESK Studio.",
    groupBlurb,
  }
}

export function buildLocationHubCopy() {
  return {
    metaTitle:
      "Κατασκευή Ιστοσελίδας ανά Περιοχή | Web Design Ελλάδα | MEINDESK",
    metaDescription:
      "Κατασκευή ιστοσελίδας σε Αμαλιάδα, Πύργο, Πάτρα, Αθήνα, Ιωάννινα, Θεσσαλονίκη και σε όλη την Ελλάδα. Τοπικά SEO landings — web design, e-shop και hosting από το MEINDESK Studio.",
    keywords: [
      "κατασκευή ιστοσελίδας Ελλάδα",
      "web design Ελλάδα",
      "κατασκευή ιστοσελίδας Αμαλιάδα",
      "κατασκευή ιστοσελίδας Πάτρα",
      "κατασκευή ιστοσελίδας Αθήνα",
      "κατασκευή ιστοσελίδας Ιωάννινα",
      "κατασκευή ιστοσελίδας Θεσσαλονίκη",
      "δημιουργία ιστοσελίδας Ηλεία",
      "MEINDESK Studio",
    ],
    eyebrow: "ΤΟΠΙΚΑ SEO LANDINGS · ΕΛΛΑΔΑ",
    heading: "Κατασκευή ιστοσελίδας ανά περιοχή",
    support:
      "Επιλέξτε πόλη ή περιοχή. Κάθε σελίδα καλύπτει τοπικές λέξεις-κλειδιά (κατασκευή ιστοσελίδας, web design, e-shop) με πλήρη πρόταση υπηρεσιών από το MEINDESK Studio.",
    introParagraphs: [
      "Το MEINDESK Studio προσφέρει κατασκευή ιστοσελίδας και web design σε όλη την Ελλάδα, με έδρα την Αμαλιάδα Ηλείας. Από τον νομό Ηλείας μέχρι Αθήνα, Πάτρα, Ιωάννινα και Θεσσαλονίκη — κάθε τοπική σελίδα στοχεύει τις αναζητήσεις της περιοχής.",
      "Επιλέξτε την πόλη σας παρακάτω για πλήρη ενημέρωση: υπηρεσίες, διαδικασία, τοπικό SEO, πακέτα και FAQ. Αν δεν βλέπετε την περιοχή σας, ξεκινήστε brief — εξυπηρετούμε πανελλαδικά.",
    ],
  }
}

export function buildLocationJsonLd(location: StudioLocation, copy: LocationPageCopy) {
  const url = `https://meindesk.gr/kataskevi-istoselidas/${location.slug}`
  const provider = {
    "@type": "ProfessionalService" as const,
    "@id": "https://meindesk.gr/#organization",
    name: "MEINDESK Studio",
    url: "https://meindesk.gr",
    telephone: ["+302622027902", "+306986871900"],
    email: "hello@meindesk.gr",
    image: "https://meindesk.gr/studio/og-default.png",
    logo: "https://meindesk.gr/studio/logo-light.svg",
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
      longitude: 21.35,
    },
    areaServed: [
      {
        "@type": "City",
        name: location.name,
      },
      {
        "@type": "AdministrativeArea",
        name: location.prefecture,
      },
      {
        "@type": "Country",
        name: "Greece",
      },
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
        isPartOf: { "@id": "https://meindesk.gr/#website" },
        about: { "@id": `${url}#service` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: "https://meindesk.gr/studio/og-default.png",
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
          "@type": "Place",
          name: location.name,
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
          url: "https://meindesk.gr/packages",
        },
      },
      {
        "@type": "HowTo",
        name: `Πώς γίνεται η κατασκευή ιστοσελίδας στην περιοχή ${location.name}`,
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
            item: "https://meindesk.gr/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Κατασκευή ιστοσελίδας",
            item: "https://meindesk.gr/kataskevi-istoselidas",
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
          url: `https://meindesk.gr${service.href}`,
        })),
      },
    ],
  }
}
