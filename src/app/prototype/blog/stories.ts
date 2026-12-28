export const topics = ["Design", "CMS", "Brand", "Strategy"] as const
export const formats = [
  ["Guide", "Οδηγός"],
  ["Checklist", "Λίστα ελέγχου"],
  ["Exercise", "Άσκηση"],
] as const
type Copy = [title: string, intro: string, first: string, second: string, exercise: string]
export type Story = {
  slug: string
  image: string
  topic: (typeof topics)[number]
  format: number
  tool: "builder" | "theme" | "articles"
  en: Copy
  el: Copy
}
export const stories: Story[] = [
  {
    slug: "design-system",
    image: "photos/office-1.webp",
    topic: "Brand",
    format: 0,
    tool: "theme",
    en: [
      "From a visual identity to a working website",
      "Turn a palette and a logo into decisions that hold up across a whole publication.",
      "Start with the busiest page. A long headline, two buttons and an image credit expose problems that a clean homepage can hide.",
      "Give every color a job. Reserve your strongest accent for the action you want readers to take. Let the title, caption and navigation share neutral tones.",
      "Open a second story with a very different cover. If the primary action still stands out, the palette is doing its job.",
    ],
    el: [
      "Από την οπτική ταυτότητα στο site",
      "Πώς γίνεται μια παλέτα και ένα λογότυπο η βάση για μια ολόκληρη έκδοση;",
      "Ξεκινήστε από την πιο φορτωμένη σελίδα. Ένας μεγάλος τίτλος, δύο κουμπιά και μια λεζάντα θα αποκαλύψουν προβλήματα που κρύβει μια λιτή αρχική.",
      "Δώστε έναν ρόλο σε κάθε χρώμα. Κρατήστε το πιο έντονο για την κύρια ενέργεια του αναγνώστη. Για τίτλους, λεζάντες και πλοήγηση διαλέξτε ουδέτερους τόνους.",
      "Ανοίξτε ένα δεύτερο άρθρο με τελείως διαφορετικό εξώφυλλο. Ξεχωρίζει ακόμη το βασικό κουμπί;",
    ],
  },
  {
    slug: "mobile",
    image: "photos/tech-8.webp",
    topic: "Design",
    format: 1,
    tool: "builder",
    en: [
      "A mobile review in three passes",
      "Read, tap and scroll through your layout before publishing.",
      "Read the opening line at phone width. If a single word sits on a line by itself, try a shorter title before decreasing the font size.",
      "Tap the links in the navigation. Check the edges of neighboring buttons and make sure a sticky header leaves anchored titles visible.",
      "Scroll one screen at a time. Look for an image crop that loses the subject or a card that extends beyond the viewport.",
    ],
    el: [
      "Τρεις έλεγχοι για το κινητό",
      "Διαβάστε, πατήστε και κυλήστε τη σελίδα πριν τη δημοσίευση.",
      "Διαβάστε τον τίτλο σε πλάτος κινητού. Αν μένει μία λέξη μόνη της, δοκιμάστε μια πιο σύντομη εκδοχή πριν μικρύνετε τη γραμματοσειρά.",
      "Πατήστε τους συνδέσμους του μενού. Ελέγξτε την απόσταση μεταξύ κουμπιών και αν το σταθερό μενού κρύβει τίτλους ενοτήτων.",
      "Κάντε κύλιση ανά οθόνη. Αναζητήστε εικόνες που χάνουν το θέμα τους ή κάρτες που βγαίνουν από το πλαίσιο.",
    ],
  },
  {
    slug: "headline",
    image: "photos/office-7.webp",
    topic: "CMS",
    format: 2,
    tool: "articles",
    en: [
      "Write a headline that earns its space",
      "Test the promise of a story before choosing its title.",
      "Write the question your reader would ask. Then underline the sentence in the article that answers it. Use the same concrete nouns in your title.",
      "Draft one title as a question and another as a statement. Read them without the introduction to see which makes sense on its own.",
      "Preview both versions next to the cover image. Keep the one that adds something the image cannot say.",
    ],
    el: [
      "Τι υπόσχεται ένας τίτλος;",
      "Βρείτε την υπόσχεση του άρθρου πριν επιλέξετε τίτλο.",
      "Γράψτε την ερώτηση του αναγνώστη. Βρείτε στο κείμενο την πρόταση που την απαντά και κρατήστε τα βασικά ουσιαστικά για τον τίτλο.",
      "Δοκιμάστε μία ερώτηση και μία δήλωση. Διαβάστε τις χωρίς την εισαγωγή για να δείτε ποια στέκεται μόνη της.",
      "Βάλτε τις δύο εκδοχές δίπλα στο εξώφυλλο. Κρατήστε εκείνη που λέει κάτι παραπάνω από την εικόνα.",
    ],
  },
  {
    slug: "first-screen",
    image: "photos/office-4.webp",
    topic: "Strategy",
    format: 0,
    tool: "builder",
    en: [
      "What belongs on the first screen?",
      "Give visitors a reason to keep reading.",
      "Imagine a guest arriving at a hotel site. They need a place, a type of room and a way to check availability. A long welcome can wait.",
      "Pair a specific headline with a picture of the room and a single booking link. Put practical details within easy reach below.",
      "Show the opening screen to someone for five seconds. Ask where they landed and what they would do next.",
    ],
    el: [
      "Τι χωράει στην πρώτη οθόνη;",
      "Δώστε στον επισκέπτη έναν λόγο να συνεχίσει.",
      "Ο επισκέπτης ενός ξενοδοχείου θέλει να δει την περιοχή, τον τύπο δωματίου και τη διαθεσιμότητα. Το εκτενές καλωσόρισμα μπορεί να περιμένει.",
      "Συνδυάστε έναν συγκεκριμένο τίτλο με φωτογραφία δωματίου και έναν σύνδεσμο κράτησης. Βάλτε τις πρακτικές πληροφορίες ακριβώς από κάτω.",
      "Δείξτε την πρώτη οθόνη σε κάποιον για πέντε δευτερόλεπτα. Ρωτήστε πού βρίσκεται και τι θα έκανε μετά.",
    ],
  },
  {
    slug: "covers",
    image: "photos/editorial-5.webp",
    topic: "Brand",
    format: 2,
    tool: "articles",
    en: [
      "One photograph, three crops",
      "Find a cover that works at more than one size.",
      "Choose a photograph with a clear subject and enough space around it. Identify the part that must survive every crop.",
      "Compare a wide hero, a square thumbnail and a narrow card. A face near the edge can vanish when a landscape photo becomes a square.",
      "Try moving the subject off center in one version. Compare the space left for the headline.",
    ],
    el: [
      "Μία φωτογραφία, τρία κάδρα",
      "Βρείτε εξώφυλλο που λειτουργεί σε διαφορετικές διαστάσεις.",
      "Επιλέξτε μια φωτογραφία με σαφές θέμα και χώρο γύρω του. Σημειώστε ποιο σημείο πρέπει να παραμείνει ορατό σε κάθε κάδρο.",
      "Συγκρίνετε μια οριζόντια εικόνα, μια τετράγωνη μικρογραφία και μια στενή κάρτα. Ένα πρόσωπο στην άκρη μπορεί να χαθεί.",
      "Δοκιμάστε να μετακινήσετε το θέμα εκτός κέντρου. Συγκρίνετε πόσος χώρος μένει για τον τίτλο.",
    ],
  },
  {
    slug: "release",
    image: "photos/editorial-7.webp",
    topic: "Strategy",
    format: 1,
    tool: "builder",
    en: [
      "A calm launch day",
      "Agree on what to check before a new site goes live.",
      "Choose one person to make the publishing decision. Give everyone else a short list of pages to review and a place to record issues.",
      "Follow every main call to action. Confirm that the destination matches the label and that the form explains what happens after submission.",
      "After publishing, repeat the journey in a signed-out window. Save a note of anything that changed.",
    ],
    el: [
      "Ο τελευταίος έλεγχος πριν το launch",
      "Συμφωνήστε τι θα ελέγξετε πριν βγει το site στον αέρα.",
      "Ορίστε έναν υπεύθυνο δημοσίευσης. Μοιράστε τις σελίδες στην ομάδα και συγκεντρώστε τις παρατηρήσεις σε ένα κοινό σημείο.",
      "Ακολουθήστε κάθε βασικό κουμπί. Επιβεβαιώστε ότι καταλήγει στον σωστό προορισμό και ότι η φόρμα εξηγεί τι ακολουθεί την αποστολή.",
      "Μετά τη δημοσίευση επαναλάβετε τη διαδρομή χωρίς σύνδεση στον λογαριασμό. Καταγράψτε τις διαφορές.",
    ],
  },
  {
    slug: "reading",
    image: "photos/office-3.webp",
    topic: "Design",
    format: 2,
    tool: "theme",
    en: [
      "Set a rhythm for long reads",
      "Use a real article to tune your typography.",
      "Pick the longest paragraph in the article. Set the width of the column so your eye can find the beginning of each new line easily.",
      "Compare the space above and below each subheading. Bring it closer to the paragraph it introduces.",
      "Read the piece on a phone. Adjust spacing around quotes and captions before changing the body size.",
    ],
    el: [
      "Ρυθμός στην ανάγνωση",
      "Ρυθμίστε την τυπογραφία πάνω σε ένα πραγματικό άρθρο.",
      "Βρείτε τη μεγαλύτερη παράγραφο. Ρυθμίστε το πλάτος της στήλης ώστε το βλέμμα να βρίσκει εύκολα την αρχή της επόμενης γραμμής.",
      "Συγκρίνετε το κενό πάνω και κάτω από κάθε υπότιτλο. Φέρτε τον πιο κοντά στην παράγραφο που εισάγει.",
      "Διαβάστε το άρθρο σε κινητό. Ελέγξτε τις αποστάσεις γύρω από αποσπάσματα και λεζάντες πριν αλλάξετε το μέγεθος των γραμμάτων.",
    ],
  },
  {
    slug: "template",
    image: "photos/editorial-10.webp",
    topic: "CMS",
    format: 0,
    tool: "theme",
    en: [
      "Build an article template that lasts",
      "Design for the stories you have yet to write.",
      "Collect a short update, an interview and a photo essay. List the elements shared by all three and give those a consistent position.",
      "Try the template without a cover or a subtitle. Remove empty spacing wherever an optional field is absent.",
      "Test an unusually long title and a one-line announcement before settling on the layout.",
    ],
    el: [
      "Ένα πρότυπο για πολλά άρθρα",
      "Σχεδιάστε για τις ιστορίες που θα γράψετε στο μέλλον.",
      "Συγκεντρώστε μια σύντομη είδηση, μια συνέντευξη και ένα φωτορεπορτάζ. Δώστε στα κοινά στοιχεία τους σταθερή θέση.",
      "Δοκιμάστε το πρότυπο χωρίς εξώφυλλο ή υπότιτλο. Αφαιρέστε τον κενό χώρο όπου λείπει κάποιο προαιρετικό στοιχείο.",
      "Πριν οριστικοποιήσετε τη διάταξη δοκιμάστε έναν μεγάλο τίτλο και μια ανακοίνωση μίας γραμμής.",
    ],
  },
]
export const storyUrl = (slug: string, en: boolean) => "/prototype/blog/" + slug + (en ? "?lang=en" : "")
