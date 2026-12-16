export type StudioLocationGroup =
  | "ileia"
  | "peloponnese"
  | "attica"
  | "central"
  | "macedonia"
  | "thrace"
  | "epirus"
  | "thessaly"
  | "crete"
  | "islands"

export type StudioLocation = {
  slug: string
  name: string
  nameEn: string
  group: StudioLocationGroup
  prefecture: string
  prefectureEn: string
}

const L = (
  slug: string,
  name: string,
  nameEn: string,
  group: StudioLocationGroup,
  prefecture: string,
  prefectureEn: string
): StudioLocation => ({ slug, name, nameEn, group, prefecture, prefectureEn })

/** Τοπικές περιοχές Ηλείας — πλήρης κάλυψη νομού */
const ILEIA: StudioLocation[] = [
  L("amaliada", "Αμαλιάδα", "Amaliada", "ileia", "Ηλεία", "Elis"),
  L("pyrgos", "Πύργος", "Pyrgos", "ileia", "Ηλεία", "Elis"),
  L("gastouni", "Γαστούνη", "Gastouni", "ileia", "Ηλεία", "Elis"),
  L("lechaina", "Λεχαινά", "Lechaina", "ileia", "Ηλεία", "Elis"),
  L("andravida", "Ανδραβίδα", "Andravida", "ileia", "Ηλεία", "Elis"),
  L("varda", "Βάρδα", "Varda", "ileia", "Ηλεία", "Elis"),
  L("archaia-olympia", "Αρχαία Ολυμπία", "Ancient Olympia", "ileia", "Ηλεία", "Elis"),
  L("zacharo", "Ζαχάρω", "Zacharo", "ileia", "Ηλεία", "Elis"),
  L("krestena", "Κρέστενα", "Krestena", "ileia", "Ηλεία", "Elis"),
  L("andritsaina", "Ανδρίτσαινα", "Andritsaina", "ileia", "Ηλεία", "Elis"),
  L("katakolo", "Κατάκολο", "Katakolo", "ileia", "Ηλεία", "Elis"),
  L("skaflidia", "Σκαφιδιά", "Skafidia", "ileia", "Ηλεία", "Elis"),
  L("tragano", "Τραγανό", "Tragano", "ileia", "Ηλεία", "Elis"),
  L("myrtia", "Μυρτιά", "Myrtia", "ileia", "Ηλεία", "Elis"),
  L("savalia", "Σαβάλια", "Savalia", "ileia", "Ηλεία", "Elis"),
  L("kourouta", "Κουρούτα", "Kourouta", "ileia", "Ηλεία", "Elis"),
  L("neochori-ileias", "Νεοχώρι Ηλείας", "Neochori Elis", "ileia", "Ηλεία", "Elis"),
  L("epitalio", "Επιτάλιο", "Epitalio", "ileia", "Ηλεία", "Elis"),
  L("agoulinitsa", "Αγουλινίτσα", "Agoulinitsa", "ileia", "Ηλεία", "Elis"),
  L("lampeti", "Λαμπέτι", "Lampeti", "ileia", "Ηλεία", "Elis"),
  L("amaliada-kalyvia", "Καλύβια Αμαλιάδας", "Kalyvia Amaliadas", "ileia", "Ηλεία", "Elis"),
  L("chavari", "Χάβαρι", "Chavari", "ileia", "Ηλεία", "Elis"),
  L("simopoulo", "Σιμόπουλο", "Simopoulo", "ileia", "Ηλεία", "Elis"),
  L("vartholomio", "Βαρθολομιό", "Vartholomio", "ileia", "Ηλεία", "Elis"),
  L("kastro-kyllinis", "Κάστρο Κυλλήνης", "Kastro Kyllinis", "ileia", "Ηλεία", "Elis"),
  L("loutra-kyllinis", "Λουτρά Κυλλήνης", "Loutra Kyllinis", "ileia", "Ηλεία", "Elis"),
  L("karatoula", "Καράτουλα", "Karatoula", "ileia", "Ηλεία", "Elis"),
  L("pineia", "Πηνεία", "Pineia", "ileia", "Ηλεία", "Elis"),
]

const PELOPONNESE: StudioLocation[] = [
  L("patra", "Πάτρα", "Patra", "peloponnese", "Αχαΐα", "Achaea"),
  L("aigio", "Αίγιο", "Aigio", "peloponnese", "Αχαΐα", "Achaea"),
  L("kalavryta", "Καλάβρυτα", "Kalavryta", "peloponnese", "Αχαΐα", "Achaea"),
  L("nafplio", "Ναύπλιο", "Nafplio", "peloponnese", "Αργολίδα", "Argolis"),
  L("argos", "Άργος", "Argos", "peloponnese", "Αργολίδα", "Argolis"),
  L("korinthos", "Κόρινθος", "Corinth", "peloponnese", "Κορινθία", "Corinthia"),
  L("loutraki", "Λουτράκι", "Loutraki", "peloponnese", "Κορινθία", "Corinthia"),
  L("kiato", "Κιάτο", "Kiato", "peloponnese", "Κορινθία", "Corinthia"),
  L("tripoli", "Τρίπολη", "Tripoli", "peloponnese", "Αρκαδία", "Arcadia"),
  L("sparti", "Σπάρτη", "Sparti", "peloponnese", "Λακωνία", "Laconia"),
  L("gytheio", "Γύθειο", "Gytheio", "peloponnese", "Λακωνία", "Laconia"),
  L("kalamata", "Καλαμάτα", "Kalamata", "peloponnese", "Μεσσηνία", "Messenia"),
  L("pylos", "Πύλος", "Pylos", "peloponnese", "Μεσσηνία", "Messenia"),
  L("kyparissia", "Κυπαρισσία", "Kyparissia", "peloponnese", "Μεσσηνία", "Messenia"),
  L("nafplaktos", "Ναύπακτος", "Nafpaktos", "peloponnese", "Αιτωλοακαρνανία", "Aetolia-Acarnania"),
  L("agrinio", "Αγρίνιο", "Agrinio", "peloponnese", "Αιτωλοακαρνανία", "Aetolia-Acarnania"),
  L("messolongi", "Μεσολόγγι", "Messolongi", "peloponnese", "Αιτωλοακαρνανία", "Aetolia-Acarnania"),
]

const ATTICA: StudioLocation[] = [
  L("athina", "Αθήνα", "Athens", "attica", "Αττική", "Attica"),
  L("peiraias", "Πειραιάς", "Piraeus", "attica", "Αττική", "Attica"),
  L("glyfada", "Γλυφάδα", "Glyfada", "attica", "Αττική", "Attica"),
  L("voula", "Βούλα", "Voula", "attica", "Αττική", "Attica"),
  L("marousi", "Μαρούσι", "Marousi", "attica", "Αττική", "Attica"),
  L("kifisia", "Κηφισιά", "Kifisia", "attica", "Αττική", "Attica"),
  L("peristeri", "Περιστέρι", "Peristeri", "attica", "Αττική", "Attica"),
  L("nikaia", "Νίκαια", "Nikaia", "attica", "Αττική", "Attica"),
  L("kallithea", "Καλλιθέα", "Kallithea", "attica", "Αττική", "Attica"),
  L("neos-kosmos", "Νέος Κόσμος", "Neos Kosmos", "attica", "Αττική", "Attica"),
]

const CENTRAL: StudioLocation[] = [
  L("chalkida", "Χαλκίδα", "Chalkida", "central", "Εύβοια", "Euboea"),
  L("lamia", "Λαμία", "Lamia", "central", "Φθιώτιδα", "Phthiotis"),
  L("livadeia", "Λιβαδειά", "Livadeia", "central", "Βοιωτία", "Boeotia"),
  L("thiva", "Θήβα", "Thebes", "central", "Βοιωτία", "Boeotia"),
  L("amfissa", "Άμφισσα", "Amfissa", "central", "Φωκίδα", "Phocis"),
  L("karpenisi", "Καρπενήσι", "Karpenisi", "central", "Ευρυτανία", "Evrytania"),
]

const MACEDONIA: StudioLocation[] = [
  L("thessaloniki", "Θεσσαλονίκη", "Thessaloniki", "macedonia", "Θεσσαλονίκη", "Thessaloniki"),
  L("kavala", "Καβάλα", "Kavala", "macedonia", "Καβάλα", "Kavala"),
  L("serres", "Σέρρες", "Serres", "macedonia", "Σέρρες", "Serres"),
  L("drama", "Δράμα", "Drama", "macedonia", "Δράμα", "Drama"),
  L("veria", "Βέροια", "Veria", "macedonia", "Ημαθία", "Imathia"),
  L("katerini", "Κατερίνη", "Katerini", "macedonia", "Πιερία", "Pieria"),
  L("kozani", "Κοζάνη", "Kozani", "macedonia", "Κοζάνη", "Kozani"),
  L("florina", "Φλώρινα", "Florina", "macedonia", "Φλώρινα", "Florina"),
  L("kastoria", "Καστοριά", "Kastoria", "macedonia", "Καστοριά", "Kastoria"),
  L("edessa", "Έδεσσα", "Edessa", "macedonia", "Πέλλα", "Pella"),
  L("giannitsa", "Γιαννιτσά", "Giannitsa", "macedonia", "Πέλλα", "Pella"),
  L("kilkis", "Κιλκίς", "Kilkis", "macedonia", "Κιλκίς", "Kilkis"),
  L("polygyros", "Πολύγυρος", "Polygyros", "macedonia", "Χαλκιδική", "Chalkidiki"),
]

const THRACE: StudioLocation[] = [
  L("alexandroupoli", "Αλεξανδρούπολη", "Alexandroupoli", "thrace", "Έβρος", "Evros"),
  L("komotini", "Κομοτηνή", "Komotini", "thrace", "Ροδόπη", "Rhodope"),
  L("xanthi", "Ξάνθη", "Xanthi", "thrace", "Ξάνθη", "Xanthi"),
  L("orestiada", "Ορεστιάδα", "Orestiada", "thrace", "Έβρος", "Evros"),
]

const EPIRUS: StudioLocation[] = [
  L("ioannina", "Ιωάννινα", "Ioannina", "epirus", "Ιωάννινα", "Ioannina"),
  L("arta", "Άρτα", "Arta", "epirus", "Άρτα", "Arta"),
  L("preveza", "Πρέβεζα", "Preveza", "epirus", "Πρέβεζα", "Preveza"),
  L("igoumenitsa", "Ηγουμενίτσα", "Igoumenitsa", "epirus", "Θεσπρωτία", "Thesprotia"),
]

const THESSALY: StudioLocation[] = [
  L("larisa", "Λάρισα", "Larisa", "thessaly", "Λάρισα", "Larisa"),
  L("volos", "Βόλος", "Volos", "thessaly", "Μαγνησία", "Magnesia"),
  L("trikala", "Τρίκαλα", "Trikala", "thessaly", "Τρίκαλα", "Trikala"),
  L("karditsa", "Καρδίτσα", "Karditsa", "thessaly", "Καρδίτσα", "Karditsa"),
]

const CRETE: StudioLocation[] = [
  L("irakleio", "Ηράκλειο", "Heraklion", "crete", "Ηράκλειο", "Heraklion"),
  L("chania", "Χανιά", "Chania", "crete", "Χανιά", "Chania"),
  L("rethymno", "Ρέθυμνο", "Rethymno", "crete", "Ρέθυμνο", "Rethymno"),
  L("agios-nikolaos", "Άγιος Νικόλαος", "Agios Nikolaos", "crete", "Λασίθι", "Lasithi"),
  L("ierapetra", "Ιεράπετρα", "Ierapetra", "crete", "Λασίθι", "Lasithi"),
]

const ISLANDS: StudioLocation[] = [
  L("kerkyra", "Κέρκυρα", "Corfu", "islands", "Κέρκυρα", "Corfu"),
  L("zakynthos", "Ζάκυνθος", "Zakynthos", "islands", "Ζάκυνθος", "Zakynthos"),
  L("kefalonia", "Κεφαλονιά", "Kefalonia", "islands", "Κεφαλονιά", "Kefalonia"),
  L("lefkada", "Λευκάδα", "Lefkada", "islands", "Λευκάδα", "Lefkada"),
  L("rodos", "Ρόδος", "Rhodes", "islands", "Δωδεκάνησα", "Dodecanese"),
  L("kos", "Κως", "Kos", "islands", "Δωδεκάνησα", "Dodecanese"),
  L("mykonos", "Μύκονος", "Mykonos", "islands", "Κυκλάδες", "Cyclades"),
  L("santorini", "Σαντορίνη", "Santorini", "islands", "Κυκλάδες", "Cyclades"),
  L("syros", "Σύρος", "Syros", "islands", "Κυκλάδες", "Cyclades"),
  L("paros", "Πάρος", "Paros", "islands", "Κυκλάδες", "Cyclades"),
  L("naxos", "Νάξος", "Naxos", "islands", "Κυκλάδες", "Cyclades"),
  L("mytilini", "Μυτιλήνη", "Mytilene", "islands", "Λέσβος", "Lesbos"),
  L("chios", "Χίος", "Chios", "islands", "Χίος", "Chios"),
  L("samos", "Σάμος", "Samos", "islands", "Σάμος", "Samos"),
]

export const STUDIO_LOCATIONS: StudioLocation[] = [
  ...ILEIA,
  ...PELOPONNESE,
  ...ATTICA,
  ...CENTRAL,
  ...MACEDONIA,
  ...THRACE,
  ...EPIRUS,
  ...THESSALY,
  ...CRETE,
  ...ISLANDS,
]

export const LOCATION_SLUGS = STUDIO_LOCATIONS.map((l) => l.slug)

export const LOCATION_GROUP_LABELS: Record<
  StudioLocationGroup,
  { el: string; en: string }
> = {
  ileia: { el: "Νομός Ηλείας", en: "Elis Prefecture" },
  peloponnese: { el: "Πελοπόννησος & Δυτική Ελλάδα", en: "Peloponnese & Western Greece" },
  attica: { el: "Αττική", en: "Attica" },
  central: { el: "Στερεά Ελλάδα", en: "Central Greece" },
  macedonia: { el: "Μακεδονία", en: "Macedonia" },
  thrace: { el: "Θράκη", en: "Thrace" },
  epirus: { el: "Ήπειρος", en: "Epirus" },
  thessaly: { el: "Θεσσαλία", en: "Thessaly" },
  crete: { el: "Κρήτη", en: "Crete" },
  islands: { el: "Νησιά", en: "Islands" },
}

const bySlug = new Map(STUDIO_LOCATIONS.map((l) => [l.slug, l]))

export function getStudioLocation(slug: string): StudioLocation | undefined {
  return bySlug.get(slug)
}

export function getLocationsByGroup(): {
  group: StudioLocationGroup
  label: { el: string; en: string }
  locations: StudioLocation[]
}[] {
  const order: StudioLocationGroup[] = [
    "ileia",
    "peloponnese",
    "attica",
    "central",
    "thessaly",
    "epirus",
    "macedonia",
    "thrace",
    "crete",
    "islands",
  ]
  return order.map((group) => ({
    group,
    label: LOCATION_GROUP_LABELS[group],
    locations: STUDIO_LOCATIONS.filter((l) => l.group === group),
  }))
}

export function getNearbyLocations(slug: string, limit = 8): StudioLocation[] {
  const current = bySlug.get(slug)
  if (!current) return STUDIO_LOCATIONS.slice(0, limit)
  const sameGroup = STUDIO_LOCATIONS.filter(
    (l) => l.group === current.group && l.slug !== slug
  )
  if (sameGroup.length >= limit) return sameGroup.slice(0, limit)
  const rest = STUDIO_LOCATIONS.filter(
    (l) => l.group !== current.group && l.slug !== slug
  )
  return [...sameGroup, ...rest].slice(0, limit)
}

export function locationPath(slug: string): string {
  return `/kataskevi-istoselidas/${slug}`
}
