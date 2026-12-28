export type TourArea = "dashboard" | "builder" | "article" | "cms" | "store"
export type Step = {
  target: string
  panel?: string
  title: string
  body: string
  task: string
  open?: string
}

export function studioGuide(
  area: Exclude<TourArea, "builder" | "dashboard">,
  el: boolean,
  local: boolean,
  owner: boolean,
): Step[] {
  const step = (
    target: string,
    en: string,
    gr: string,
    body: string,
    description: string,
    task: string,
    hint: string,
    open?: string,
  ): Step => ({
    target,
    title: el ? gr : en,
    body: el ? description : body,
    task: el ? hint : task,
    open,
  })
  const publish = step(
    owner ? ".ws-head .ms-blue" : ".studio-save",
    "Review before publishing",
    "Έλεγχος πριν τη δημοσίευση",
    owner
      ? "Save your draft. Open Publish and review the selected changes, including any linked pages and content. Confirm only when everything is ready."
      : "Save the draft and ask the owner to review it. Only the owner can publish changes.",
    owner
      ? "Αποθήκευσε το προσχέδιο. Στο Publish έλεγξε τις επιλεγμένες αλλαγές, τις συνδεδεμένες σελίδες και το περιεχόμενο. Επιβεβαίωσε μόνο όταν είσαι έτοιμος."
      : "Αποθήκευσε το προσχέδιο και ζήτησε από τον ιδιοκτήτη να το ελέγξει. Μόνο εκείνος μπορεί να δημοσιεύσει.",
    "Finish closes the guide without publishing.",
    "Η ολοκλήρωση κλείνει την ξενάγηση χωρίς δημοσίευση.",
  )
  if (area === "article")
    return [
      step(
        "",
        "Write your first article",
        "Γράψε το πρώτο σου άρθρο",
        "Build a story from paragraphs, headings and images. You can try each step directly in the editor.",
        "Σύνθεσε την ιστορία σου με παραγράφους, τίτλους και εικόνες. Μπορείς να δοκιμάζεις κάθε βήμα στον επεξεργαστή.",
        "Minimize to write freely. Replay from Options → Article tour.",
        "Ελαχιστοποίησε τον οδηγό για να γράψεις. Επανάληψη από Options → Ξενάγηση άρθρου.",
      ),
      step(
        '[aria-label="Add title"]',
        "Start with a clear title",
        "Δώσε έναν σαφή τίτλο",
        "Click the title and describe what the reader will learn. Press Enter to move into the body.",
        "Πάτησε στον τίτλο και γράψε τι θα μάθει ο αναγνώστης. Πάτησε Enter για να συνεχίσεις στο κείμενο.",
        "Try “A weekend in Milos” and introduce the route in two sentences.",
        "Δοκίμασε «Ένα Σαββατοκύριακο στη Μήλο» και παρουσίασε τη διαδρομή σε δύο προτάσεις.",
      ),
      step(
        "main",
        "Write in blocks",
        "Γράψε σε μπλοκ",
        "Click the writing area and start typing. Enter creates a paragraph. Shift + Enter adds a line inside the same block.",
        "Πάτησε στον χώρο γραφής και ξεκίνα. Με Enter ανοίγεις παράγραφο. Με Shift + Enter αλλάζεις γραμμή μέσα στο ίδιο μπλοκ.",
        "Select a phrase and use Ctrl / ⌘ + B for bold or Ctrl / ⌘ + K for a link.",
        "Επίλεξε μια φράση. Με Ctrl / ⌘ + B βάλε έντονα γράμματα ή με Ctrl / ⌘ + K πρόσθεσε σύνδεσμο.",
      ),
      step(
        "main",
        "Insert with a slash",
        "Γρήγορη εισαγωγή με /",
        "On an empty line type / and search for Heading. Choose it with Enter, then write a section title. Use H2 for sections and H3 for subsections.",
        "Σε κενή γραμμή γράψε / και αναζήτησε Heading. Επίλεξέ το με Enter και γράψε έναν τίτλο ενότητας. Χρησιμοποίησε H2 για ενότητες και H3 για υποενότητες.",
        "Try /quote for a quotation or /list for a checklist of places.",
        "Δοκίμασε /quote για παράθεμα ή /list για μια λίστα με μέρη.",
      ),
      step(
        ".add-block",
        "Add a photograph",
        "Πρόσθεσε φωτογραφία",
        "Use the plus button to browse blocks. Insert Image, choose a photograph and add a caption that explains where it was taken.",
        "Με το + άνοιξε τη βιβλιοθήκη μπλοκ. Βάλε Image, διάλεξε φωτογραφία και γράψε μια λεζάντα για το μέρος.",
        local
          ? "The demo has no project Media Bucket."
          : "Reuse site images from Media Bucket. Describe meaningful images in the alt field.",
        local
          ? "Η δοκιμή δεν διαθέτει Media Bucket έργου."
          : "Χρησιμοποίησε εικόνες από το Media Bucket. Συμπλήρωσε εναλλακτικό κείμενο για τις εικόνες με πληροφορία.",
      ),
      step(
        '[aria-label="Document overview"]',
        "Organize the story",
        "Οργάνωσε την αφήγηση",
        "Open Document overview to find blocks in a long post. Select a block and use its toolbar to move it. Check the outline for skipped heading levels.",
        "Άνοιξε το Document overview για να βρεις μπλοκ σε μεγάλο άρθρο. Επίλεξε ένα μπλοκ και μετακίνησέ το από την εργαλειοθήκη του. Έλεγξε τη σειρά των επικεφαλίδων.",
        "Use Undo if you move a paragraph to the wrong place.",
        "Πάτησε Undo αν μετακινήσεις μια παράγραφο σε λάθος θέση.",
      ),
      step(
        '[aria-label="Settings"]',
        "Prepare the article card",
        "Ετοίμασε την κάρτα του άρθρου",
        "Open Settings. The Article tab controls post details such as the excerpt. The Block tab edits the selected paragraph or image.",
        "Άνοιξε το Settings. Στο Article ρύθμισε στοιχεία του άρθρου όπως την περίληψη. Στο Block επεξεργάσου την επιλεγμένη παράγραφο ή εικόνα.",
        "Write a short excerpt for the blog listing and check the article path.",
        "Γράψε σύντομη περίληψη για τη λίστα του blog και έλεγξε τη διαδρομή του άρθρου.",
      ),
      step(
        ".save",
        "Keep a draft",
        "Κράτησε προσχέδιο",
        "Save before leaving. Wait for the saved status. A draft can be revised before it goes live.",
        "Αποθήκευσε πριν φύγεις και περίμενε την ένδειξη αποθήκευσης. Μπορείς να αλλάξεις το προσχέδιο πριν δημοσιευτεί.",
        local
          ? "This example is stored in this browser only."
          : "Open Options → Version history to review earlier drafts.",
        local
          ? "Το παράδειγμα αποθηκεύεται μόνο σε αυτόν τον browser."
          : "Από Options → Version history δες παλιότερες εκδόσεις.",
      ),
      step(
        '[aria-label="Preview"]',
        "Read as a visitor",
        "Διάβασε ως επισκέπτης",
        "Preview the article with its layout. Check headings, photos and links, then close Preview to return here.",
        "Άνοιξε το Preview για να δεις το άρθρο με τη διάταξή του. Έλεγξε τίτλους, φωτογραφίες και συνδέσμους και κλείσε την προεπισκόπηση.",
        "Check the first paragraph on a narrow screen.",
        "Έλεγξε την πρώτη παράγραφο σε στενή οθόνη.",
      ),
      step(
        local || !owner ? ".top" : ".publish",
        "Bring it to the blog",
        "Από το άρθρο στο blog",
        local
          ? "Use a website project to publish. The demo keeps your article local."
          : owner
            ? "Choose Publish or Update. Review the article and include the blog index if it is new. Check the published article from the blog page."
            : "Ask your site owner to publish the saved article and check its blog listing.",
        local
          ? "Για δημοσίευση άνοιξε άρθρο σε πραγματικό έργο. Η δοκιμή το κρατά τοπικά."
          : owner
            ? "Πάτησε Publish ή Update. Έλεγξε το άρθρο και συμπερίλαβε τη σελίδα του blog αν είναι νέα. Άνοιξε το δημοσιευμένο άρθρο από τη λίστα του blog."
            : "Ζήτησε από τον ιδιοκτήτη να δημοσιεύσει το άρθρο και να ελέγξει την εμφάνισή του στο blog.",
        "Finish only closes this guide.",
        "Η ολοκλήρωση κλείνει μόνο τον οδηγό.",
      ),
    ]
  if (area === "cms")
    return [
      step(
        "",
        "Your content workspace",
        "Οργάνωσε το περιεχόμενό σου",
        "Manage website pages, blog articles and structured collections here. Start with one article, then decide where it appears.",
        "Εδώ διαχειρίζεσαι σελίδες, άρθρα και συλλογές. Ξεκίνα με ένα άρθρο και διάλεξε πού θα εμφανίζεται.",
        "The help button beside the title reopens this tour.",
        "Το κουμπί βοήθειας δίπλα στον τίτλο ανοίγει ξανά τον οδηγό.",
      ),
      step(
        '[data-guide="Articles"]',
        "Start a blog",
        "Ξεκίνα το blog",
        "Choose Articles for posts that share a layout. Each article has a title, an address and its own draft.",
        "Διάλεξε Articles για αναρτήσεις με κοινή διάταξη. Κάθε άρθρο έχει δικό του τίτλο, διεύθυνση και προσχέδιο.",
        "Open Articles to follow the next steps.",
        "Άνοιξε τα Άρθρα για τα επόμενα βήματα.",
        "Articles",
      ),
      step(
        ".ps-toolbar .ms-blue",
        "Create a draft",
        "Δημιούργησε προσχέδιο",
        "On Articles, choose New article. Enter a recognizable title and check the URL slug before creating the draft.",
        "Στα Άρθρα πάτησε Νέο άρθρο. Γράψε έναν αναγνωρίσιμο τίτλο και έλεγξε το τμήμα του URL πριν δημιουργήσεις το προσχέδιο.",
        "Use a short slug such as milos-guide. Choose Write on the row to edit blocks.",
        "Δώσε σύντομο slug όπως milos-guide. Με Σύνταξη στη γραμμή ανοίγεις τον επεξεργαστή.",
      ),
      step(
        ".ps-toolbar",
        "Find unfinished work",
        "Βρες εκκρεμότητες",
        "Search by title and filter by draft changes. Select an entry to review its details before editing.",
        "Αναζήτησε τον τίτλο και φίλτραρε τις αλλαγές προσχεδίων. Επίλεξε εγγραφή για να ελέγξεις τα στοιχεία της.",
        "Clear search and reset the status filter to see every entry.",
        "Καθάρισε την αναζήτηση και επανάφερε όλες τις καταστάσεις για να δεις κάθε εγγραφή.",
      ),
      step(
        ".bucket-launch",
        "Reuse media",
        "Οργάνωσε τα πολυμέσα",
        "Open Media Bucket to inspect uploaded images and remaining project space. Reuse an existing file instead of uploading duplicates.",
        "Άνοιξε το Media Bucket για να δεις εικόνες και διαθέσιμο χώρο έργου. Χρησιμοποίησε ένα υπάρχον αρχείο για να αποφύγεις διπλά αντίγραφα.",
        "Check the image description before inserting it in an article.",
        "Έλεγξε την περιγραφή εικόνας πριν τη βάλεις στο άρθρο.",
      ),
      step(
        ".ps-heading .act-trigger",
        "Connect your blog",
        "Σύνδεσε το blog",
        "On Articles, open CMS tools. Create the blog page if it is missing, or open the existing index and customize its article list.",
        "Στα Άρθρα άνοιξε τα εργαλεία CMS. Δημιούργησε τη σελίδα blog αν λείπει ή άνοιξε την υπάρχουσα για να προσαρμόσεις τη λίστα άρθρων.",
        "Make the blog page reachable from your site navigation.",
        "Πρόσθεσε σύνδεσμο προς το blog στο μενού του ιστοτόπου.",
      ),
      step(
        '[data-guide="Pages"]',
        "Design permanent pages",
        "Σχεδίασε σταθερές σελίδες",
        "Use Pages for Home, About and Contact. Open Design to arrange a page in the visual builder.",
        "Στις Σελίδες οργάνωσε την αρχική, την παρουσίαση και την επικοινωνία. Με Σχεδίαση ανοίγεις τον καμβά.",
        "Check that each page has a distinct path.",
        "Έλεγξε ότι κάθε σελίδα έχει διαφορετική διαδρομή.",
        "Pages",
      ),
      step(
        '[data-guide="New collection"]',
        "Create a collection",
        "Δημιούργησε συλλογή",
        "For repeated content like destinations, choose New collection beside the content tabs. Define the shared fields and add one item per destination.",
        "Για επαναλαμβανόμενο περιεχόμενο όπως προορισμούς, διάλεξε Νέα συλλογή δίπλα στις καρτέλες περιεχομένου. Όρισε κοινά πεδία και πρόσθεσε μία εγγραφή ανά προορισμό.",
        "Design the collection page once and check it with different items.",
        "Σχεδίασε τη σελίδα συλλογής μία φορά και έλεγξέ τη με διάφορες εγγραφές.",
      ),
      publish,
    ]
  const store = (tab: string, ...args: [string, string, string, string, string, string]) =>
    step('[data-guide="' + tab + '"]', ...args, tab)
  return [
    step(
      "",
      "Set up your store",
      "Στήσε το κατάστημά σου",
      "Follow a product from the catalog to checkout and fulfillment. The tour never submits orders, changes inventory or sends messages.",
      "Ακολούθησε ένα προϊόν από τον κατάλογο μέχρι την αποστολή. Η ξενάγηση δεν υποβάλλει παραγγελίες, δεν αλλάζει απόθεμα και δεν στέλνει μηνύματα.",
      "Use the help button next to Store Manager to replay.",
      "Για επανάληψη πάτησε τη βοήθεια δίπλα στον τίτλο του καταστήματος.",
    ),
    store(
      "Catalog",
      "Start with one product",
      "Ξεκίνα με ένα προϊόν",
      "In Catalog choose New product. Enter a name, price and the correct delivery type. Use physical for shipped items and digital for downloadable files.",
      "Στον Κατάλογο επίλεξε Νέο προϊόν. Δώσε όνομα, τιμή και τύπο παράδοσης. Διάλεξε φυσικό για αποστολή ή ψηφιακό για λήψη αρχείου.",
      "Open the product to complete its images and description.",
      "Άνοιξε το προϊόν και συμπλήρωσε φωτογραφίες και περιγραφή.",
    ),
    store(
      "Catalog",
      "Check stock and variants",
      "Έλεγξε απόθεμα και παραλλαγές",
      "Use a separate SKU for each size or color. Review available units before you save a stock change.",
      "Χρησιμοποίησε ξεχωριστό SKU ανά μέγεθος ή χρώμα. Έλεγξε τις διαθέσιμες μονάδες πριν αποθηκεύσεις αλλαγή αποθέματος.",
      "For a download, verify the correct private file is attached.",
      "Για ψηφιακό προϊόν έλεγξε ότι έχει συνδεθεί το σωστό ιδιωτικό αρχείο.",
    ),
    store(
      "Storefront",
      "Connect the storefront",
      "Σύνδεσε τη βιτρίνα",
      "Check the shop and cart pages. Set up storefront adds missing store blocks to the draft. Edit layout opens the page designer.",
      "Έλεγξε τις σελίδες καταστήματος και καλαθιού. Η ρύθμιση βιτρίνας προσθέτει τα απαραίτητα μπλοκ στο προσχέδιο. Από την επεξεργασία διάταξης ανοίγεις τον καμβά.",
      "Preview a product card and its path to the cart.",
      "Δοκίμασε την κάρτα προϊόντος και τη διαδρομή προς το καλάθι.",
    ),
    store(
      "Settings",
      "Set prices and delivery",
      "Τιμές και αποστολή",
      "Review currency, tax settings and shipping rates for each destination you serve. Check a physical product and a download separately.",
      "Έλεγξε νόμισμα, φόρους και μεταφορικά ανά προορισμό που εξυπηρετείς. Δοκίμασε χωριστά φυσικό προϊόν και ψηφιακό αρχείο.",
      "Check the total before taking real orders.",
      "Έλεγξε το σύνολο πριν δεχτείς παραγγελίες.",
    ),
    store(
      "Settings",
      "Check payment readiness",
      "Ετοιμότητα πληρωμών",
      "Check Payment accounts. A provider must be enabled for checkout. Server credentials and live approval are managed separately.",
      "Έλεγξε τους λογαριασμούς πληρωμών. Το checkout χρειάζεται ενεργό πάροχο. Τα διαπιστευτήρια του server και η έγκριση λειτουργίας ρυθμίζονται ξεχωριστά.",
      "Verify the provider mode before sharing your store.",
      "Έλεγξε τη λειτουργία του παρόχου πριν κοινοποιήσεις το κατάστημα.",
    ),
    store(
      "Orders",
      "Handle an order",
      "Διαχειρίσου παραγγελία",
      "Filter orders by status and open a record. Verify payment and delivery details before confirming shipment. Enter a tracking reference for shipped goods.",
      "Φίλτραρε τις παραγγελίες και άνοιξε μια εγγραφή. Έλεγξε πληρωμή και στοιχεία παράδοσης πριν επιβεβαιώσεις αποστολή. Συμπλήρωσε αριθμό παρακολούθησης.",
      "Only mark items shipped after dispatch.",
      "Σημείωσε αποστολή μόνο αφού φύγει το δέμα.",
    ),
    store(
      "Customers",
      "Find a customer",
      "Βρες πελάτη",
      "Search the customer list and use View orders to find the relevant purchase.",
      "Αναζήτησε πελάτη και πάτησε Προβολή παραγγελιών για να εντοπίσεις την αγορά.",
      "Match the email and order before handling a request.",
      "Ταύτισε email και παραγγελία πριν χειριστείς αίτημα.",
    ),
    store(
      "Inbox",
      "Follow store activity",
      "Παρακολούθησε το κατάστημα",
      "Open Inbox for store events and messages. Read the history before deciding whether a notification is needed.",
      "Άνοιξε τα Εισερχόμενα για συμβάντα και μηνύματα. Διάβασε το ιστορικό πριν αποφασίσεις αν χρειάζεται ειδοποίηση.",
      "Check the recipient and message before sending.",
      "Έλεγξε παραλήπτη και μήνυμα πριν την αποστολή.",
    ),
    publish,
  ]
}
