import { doc, node as n, type Library, type Block } from "./model"

export function routeGuide() {
  const label = n(
    "Text",
    { text: "ΔΙΑΔΡΟΜΗ 01" },
    {
      fontSize: "10px",
      letterSpacing: "1.6px",
      color: "#7a492e",
      fontWeight: "600",
      fontFamily: "system-ui",
      lineHeight: "1.2",
    },
    [],
    "Διαδρομή",
  )
  const head = n(
    "Heading",
    { text: "Από την Πλάκα στο Κλήμα", expose: "Τίτλος διαδρομής" },
    {
      fontFamily: "Georgia, serif",
      fontSize: "clamp(22px,4.9cqw,35px)",
      letterSpacing: "-1px",
      lineHeight: "1.07",
      margin: "9px 0 12px",
    },
    [],
    "Τίτλος διαδρομής",
  )
  const description = n(
    "Text",
    { text: "Με τα πόδια μέχρι τα πολύχρωμα σύρματα του οικισμού.", expose: "Περιγραφή διαδρομής" },
    { fontFamily: "system-ui", fontSize: "clamp(13px,2.1cqw,15px)", lineHeight: "1.48" },
    [],
    "Περιγραφή διαδρομής",
  )
  const copy = n(
    "Stack",
    {},
    { width: "58%", padding: "22px 4.5%", gap: "0", justifyContent: "center" },
    [label, head, description],
    "Κείμενο",
  )
  const picture = n(
    "Image",
    { src: "/images/milos.svg", alt: "Το ηλιοβασίλεμα στη Μήλο" },
    {
      position: "absolute",
      left: "58%",
      top: "0",
      height: "100%",
      width: "42%",
      objectFit: "cover",
    },
    [],
    "Εικόνα",
  )
  return n(
    "Section",
    {},
    {
      background: "#f8eedb",
      color: "#163d34",
      minHeight: "175px",
      maxWidth: "760px",
      margin: "0 auto",
      gap: "0",
    },
    [copy, picture],
    "Οδηγός διαδρομής",
  )
}
export function portfolio(docs: Library, brand: string) {
  const top = n(
    "Stack",
    {},
    {
      position: "absolute",
      top: "0",
      width: "100%",
      flexDirection: "row",
      justifyContent: "space-between",
      padding: "18px 4%",
      zIndex: "2",
      color: "#151515",
    },
    [
      n("Text", { text: brand, href: "/" }, { fontWeight: "600" }, [], "Logo"),
      n(
        "Stack",
        {},
        { flexDirection: "row" },
        [
          n("Text", { text: "About", href: "#about" }),
          n("Text", { text: "Services", href: "#services" }),
          n("Text", { text: "Journal", link: "journal" }),
        ],
        "Navigation",
      ),
    ],
    "Top Bar",
  )
  const title = n(
    "Text",
    { text: "Selected work", href: "#about" },
    { position: "absolute", bottom: "3%", color: "#fff", left: "4%", zIndex: "1" },
    [],
    "Text",
  )
  const image = n(
    "Image",
    { src: "/assets/prototype/studio-portrait.png", alt: "Selected visual projects" },
    { width: "100%", height: "100%", position: "absolute", top: "0", left: "0" },
    [],
    "Image",
  )
  const hero = n(
    "Section",
    {},
    { width: "100%", aspectRatio: "460/574", background: "#eee", gap: "0", overflow: "hidden" },
    [title, image],
    "Hero",
  )
  const about = n(
    "Section",
    { anchor: "about" },
    { background: "#111", color: "#fff", padding: "10% 6%" },
    [n("Heading", { text: "Independent art direction & image making." })],
    "About",
  )
  const services = n(
    "Section",
    { anchor: "services" },
    { padding: "10% 6%" },
    [
      n("Heading", { text: "Services" }),
      n("Text", { text: "Creative direction · Editorial · Stage visuals" }),
    ],
    "Services",
  )
  docs.home.nodes = [
    n(
      "Stack",
      {},
      { gap: "0" },
      [
        top,
        hero,
        about,
        services,
        n("Text", { text: "© " + brand }, { padding: "4% 6%" }, [], "Footer"),
      ],
      "Main",
    ),
  ]
  docs.header.nodes = []
  docs.footer.nodes = []
  docs.site.data.heading = "Arial, sans-serif"
  docs.site.data.font = "Arial, sans-serif"
  const guide = routeGuide()
  docs.guide = doc("widget", "Οδηγός", [guide], {}, "guide")
  const story = doc(
    "article",
    "Η Μήλος μετά το καλοκαίρι",
    [
      n(
        "Text",
        {
          text: "Τα τελευταία καράβια φεύγουν πριν δύσει ο ήλιος. Στο λιμάνι του Αδάμαντα, οι ψαράδες απλώνουν τα δίχτυα τους στα άδεια παγκάκια.",
        },
        {
          fontFamily: "Georgia, serif",
          fontSize: "19px",
          padding: "30px 6%",
          maxWidth: "760px",
          margin: "auto",
        },
        [],
        "Paragraph",
      ),
      n("Widget", { widget: "guide" }, {}, [], "Οδηγός διαδρομής"),
      n(
        "Heading",
        { text: "Λίγο πριν από τη δύση", level: "2" },
        {
          fontSize: "32px",
          fontFamily: "Georgia, serif",
          padding: "24px 6% 12px",
          maxWidth: "760px",
          margin: "auto",
        },
      ),
      n(
        "Text",
        {
          text: "Στην τελευταία στροφή του μονοπατιού ανοίγεται ο κόλπος. Αφήνουμε τα παπούτσια μας στα βράχια και κατεβαίνουμε στην ακτή.",
        },
        {
          fontFamily: "Georgia, serif",
          fontSize: "19px",
          padding: "0 6% 30px",
          maxWidth: "760px",
          margin: "auto",
        },
        [],
        "Paragraph",
      ),
    ],
    {
      cover: "/images/milos.svg",
      template: "articleTemplate",
      date: new Date().toISOString(),
      author: brand,
    },
    "milos",
    "milos",
  )
  docs.milos = story
  return docs
}
export function initialSelection(nodes: Block[], write: boolean) {
  return (
    (write
      ? nodes.find((b) => b.type === "Widget" || b.type === "Section")
      : nodes.flatMap((b) => [b, ...b.children]).find((b) => b.name === "Hero")) || nodes[0]
  )
}
