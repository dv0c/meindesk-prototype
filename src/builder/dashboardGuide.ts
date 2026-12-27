import type { Step } from "./studioGuides"

export function dashboardGuide(el: boolean, existing: boolean): Step[] {
  const l = (en: string, gr: string) => (el ? gr : en)
  return [
    {
      target: "",
      title: l("Welcome to Prototype", "Καλώς ήρθες στο Prototype"),
      body: l(
        "This is your home for every website. We’ll show you where to find your projects and help you start one, from its name to the first design.",
        "Εδώ διαχειρίζεσαι τους ιστοτόπους σου. Θα δούμε πού βρίσκεις τα έργα σου και πώς ξεκινάς έναν ιστότοπο, από το όνομα μέχρι την πρώτη σχεδίαση.",
      ),
      task: l(
        "You can pause at any step or restart from the help button next to your greeting.",
        "Μπορείς να ελαχιστοποιήσεις τον οδηγό ή να τον ξανανοίξεις από το κουμπί βοήθειας δίπλα στον χαιρετισμό.",
      ),
    },
    {
      target: ".pt-resume",
      title: l("Your starting point", "Το σημείο εκκίνησης"),
      body: existing
        ? l(
            "This card takes you straight to the editor for your latest project. Its status tells you whether the site is published.",
            "Η κάρτα ανοίγει τον επεξεργαστή του τελευταίου έργου σου. Η κατάστασή της δείχνει αν ο ιστότοπος έχει δημοσιευτεί.",
          )
        : l(
            "Get started opens the website setup. Once you have a project, this card becomes a shortcut to your editor.",
            "Με το Ξεκίνα ανοίγει η δημιουργία ιστοτόπου. Μόλις αποκτήσεις έργο, η κάρτα γίνεται συντόμευση προς τον επεξεργαστή.",
          ),
      task: l(
        "A draft is private until you publish it.",
        "Το προσχέδιο παραμένει ιδιωτικό μέχρι τη δημοσίευση.",
      ),
    },
    {
      target: existing ? ".pt-list" : ".ws-body .ws-rail",
      title: l("Find your websites", "Βρες τους ιστοτόπους σου"),
      body: l(
        "Websites lists the projects you own or collaborate on. Choose Manage for the overview, content, media usage and domain settings.",
        "Στους Ιστοτόπους βλέπεις τα έργα σου και όσα μοιράστηκαν μαζί σου. Πάτησε Διαχείριση για επισκόπηση, περιεχόμενο, χρήση χώρου και ρυθμίσεις domain.",
      ),
      task: l(
        "On mobile, open the menu at the top left.",
        "Στο κινητό άνοιξε το μενού πάνω αριστερά.",
      ),
    },
    {
      target: ".ws-avatar",
      title: l("Personalize your workspace", "Προσάρμοσε το περιβάλλον"),
      body: l(
        "Your account menu has profile and security settings, language and theme. Tutorials remember your progress across devices when you sign in.",
        "Στο μενού λογαριασμού βρίσκεις προφίλ, ασφάλεια, γλώσσα και θέμα. Οι ξεναγήσεις θυμούνται την πρόοδό σου όταν συνδέεσαι από άλλη συσκευή.",
      ),
      task: l(
        "Each editor has a separate walkthrough.",
        "Κάθε επεξεργαστής έχει δική του ξενάγηση.",
      ),
    },
    {
      target: ".ov-reco",
      title: l("Discover the tools", "Γνώρισε τα εργαλεία"),
      body: l(
        "Browse the recommendations with the arrows. Start with Page Builder for the layout, then use CMS for articles and Store Manager for products.",
        "Δες τις προτάσεις με τα βέλη. Ξεκίνα από το Page Builder για τη διάταξη, συνέχισε στο CMS για άρθρα και στο Store Manager για προϊόντα.",
      ),
      task: l(
        "You can add content and products to the same website.",
        "Το ίδιο έργο μπορεί να φιλοξενεί περιεχόμενο και προϊόντα.",
      ),
    },
    {
      target: "[data-new-site]",
      title: l("Start your website", "Ξεκίνα τον ιστότοπό σου"),
      body: l(
        "Choose a name and address, select a template, then adjust colors and typography. We’ll guide you through each screen.",
        "Διάλεξε όνομα και διεύθυνση, επίλεξε πρότυπο και ρύθμισε χρώματα και γραμματοσειρές. Θα σε καθοδηγήσουμε σε κάθε οθόνη.",
      ),
      task: l(
        "Opening setup creates nothing. You decide when to create the website.",
        "Το άνοιγμα της φόρμας δεν δημιουργεί ιστότοπο. Εσύ επιβεβαιώνεις στο τελευταίο βήμα.",
      ),
    },
  ]
}
