export interface StudioLegalSection {
  heading: string
  paragraphs: string[]
}
export interface StudioLegalDoc {
  slug: "privacy" | "cookies" | "terms"
  eyebrow: string
  title: string
  updatedLabel: string
  updatedDate: string
  intro: string
  disclaimer: string
  sections: StudioLegalSection[]
}
export interface StudioLegalPages {
  backHome: string
  privacyLink: string
  cookiesLink: string
  termsLink: string
  contactLine: string
  cookieBanner: {
    message: string
    acceptLabel: string
    moreLabel: string
  }
  privacy: StudioLegalDoc
  cookies: StudioLegalDoc
  terms: StudioLegalDoc
}
export const STUDIO_LEGAL_PAGES: Record<"el" | "en", StudioLegalPages> = {
  el: {
    backHome: "Αρχική",
    privacyLink: "Απόρρητο",
    cookiesLink: "Cookies",
    termsLink: "Όροι",
    contactLine:
      "Για μια πρώτη συζήτηση χωρίς δέσμευση, γράψτε στο hello@meindesk.gr.",
    cookieBanner: {
      message:
        "Ο ιστότοπος χρησιμοποιεί cookies και τοπική αποθήκευση για λειτουργίες και στατιστικά επισκέψεων.",
      acceptLabel: "Εντάξει",
      moreLabel: "Πολιτική cookies",
    },
    privacy: {
      slug: "privacy",
      eyebrow: "Νομικά",
      title: "Πολιτική απορρήτου",
      updatedLabel: "Τελευταία ενημέρωση",
      updatedDate: "28 Δεκεμβρίου 2026",
      intro:
        "Η παρούσα πολιτική εξηγεί ποιος επεξεργάζεται τα δεδομένα σας όταν επικοινωνείτε μέσω meindesk.gr και πώς τα χρησιμοποιούμε.",
      disclaimer:
        "Για θέματα απορρήτου επικοινωνήστε στο hello@meindesk.gr.",
      sections: [
        {
          heading: "1. Ποιος είναι υπεύθυνος επεξεργασίας",
          paragraphs: [
            "Την επικοινωνία για το meindesk.gr διαχειρίζεται ο Αναστάσιος Μεϊντάνης. Για αιτήματα σχετικά με τα δεδομένα σας μπορείτε να γράψετε στο hello@meindesk.gr.",
          ],
        },
        {
          heading: "2. Τι δεδομένα συλλέγουμε",
          paragraphs: [
            "Στοιχεία επικοινωνίας που μας δίνετε εσείς: ονοματεπώνυμο, τηλέφωνο, email, επωνυμία επιχείρησης, περιεχόμενο μηνύματος ή brief στο /start.",
            "Για τη λειτουργία του ιστοτόπου και τα στατιστικά επισκέψεων χρησιμοποιούνται τεχνικά στοιχεία όπως διεύθυνση IP, τύπος συσκευής, σελίδες που επισκεφθήκατε και αναγνωριστικά επισκέπτη και συνεδρίας.",
            "Δεν ζητάμε ούτε επεξεργαζόμαστε ειδικές κατηγορίες δεδομένων μέσω αυτής της φόρμας.",
          ],
        },
        {
          heading: "3. Σκοποί και νομική βάση",
          paragraphs: [
            "Χρησιμοποιούμε τα στοιχεία που μας στέλνετε για να απαντήσουμε σε ερωτήσεις και να συζητήσουμε πιθανή συνεργασία κατόπιν αιτήματός σας.",
            "Νόμιμο συμφέρον για ασφαλή λειτουργία του ιστότοπου και προστασία από κατάχρηση.",
          ],
        },
        {
          heading: "4. Διατήρηση",
          paragraphs: [
            "Διατηρούμε τα στοιχεία του αιτήματός σας για όσο χρειάζεται για την επικοινωνία μας και για τυχόν νόμιμες υποχρεώσεις διατήρησης.",
            "Μπορείτε να ζητήσετε διαγραφή όταν δεν υπάρχει άλλη νόμιμη υποχρέωση διατήρησης.",
          ],
        },
        {
          heading: "5. Κοινοποιήσεις",
          paragraphs: [
            "Δεν πουλάμε προσωπικά δεδομένα.",
            "Μπορεί να χρησιμοποιηθούν πάροχοι φιλοξενίας/email που ενεργούν ως εκτελούντες την επεξεργασία, μόνο για τη λειτουργία της υπηρεσίας.",
          ],
        },
        {
          heading: "6. Δικαιώματά σας",
          paragraphs: [
            "Έχετε δικαίωμα πρόσβασης, διόρθωσης, διαγραφής, περιορισμού, εναντίωσης και φορητότητας όπου εφαρμόζεται ο GDPR.",
            "Για την άσκηση δικαιωμάτων γράψτε στο hello@meindesk.gr. Μπορείτε επίσης να απευθυνθείτε στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (www.dpa.gr).",
          ],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      eyebrow: "Νομικά",
      title: "Πολιτική cookies",
      updatedLabel: "Τελευταία ενημέρωση",
      updatedDate: "28 Δεκεμβρίου 2026",
      intro:
        "Πληροφορίες για τα cookies, τα στατιστικά επισκέψεων και τα τοπικά προσχέδια του Prototype.",
      disclaimer:
        "Τα προσχέδια των demos αποθηκεύονται στο συγκεκριμένο πρόγραμμα περιήγησης.",
      sections: [
        {
          heading: "1. Τι είναι τα cookies",
          paragraphs: [
            "Τα cookies (και παρόμοια μέσα όπως localStorage) είναι μικρά αρχεία στο πρόγραμμα περιήγησής σας που βοηθούν τον ιστότοπο να θυμάται προτιμήσεις ή να λειτουργεί σωστά.",
          ],
        },
        {
          heading: "2. Τι χρησιμοποιούμε εδώ",
          paragraphs: [
            "Απαραίτητα: αποθήκευση ότι είδατε/αποδεχθήκατε το cookie banner, και (αν υπάρχει) ότι έχει ολοκληρωθεί το intro animation στη σύνοδο.",
            "Στατιστικά επισκέψεων: το cookie _md_vid αναγνωρίζει τον επισκέπτη για έως 365 ημέρες και το _md_sid στο sessionStorage συνδέει τις προβολές της ίδιας συνεδρίας.",
            "Η διαγραφή των δεδομένων του ιστοτόπου διαγράφει επίσης τις τοπικές αλλαγές στα demos του Prototype.",
          ],
        },
        {
          heading: "3. Πώς να αλλάξετε προτίμηση",
          paragraphs: [
            "Μπορείτε να διαγράψετε τα δεδομένα ιστότοπου από τις ρυθμίσεις του browser σας. Στην επόμενη επίσκεψη το banner θα εμφανιστεί ξανά.",
          ],
        },
      ],
    },
    terms: {
      slug: "terms",
      eyebrow: "Νομικά",
      title: "Όροι χρήσης",
      updatedLabel: "Τελευταία ενημέρωση",
      updatedDate: "28 Δεκεμβρίου 2026",
      intro:
        "Εξερευνήστε τα έργα και επικοινωνήστε για να συζητήσουμε μια πιθανή συνεργασία.",
      disclaimer:
        "Η επικοινωνία είναι δωρεάν και δεν σας δεσμεύει.",
      sections: [
        {
          heading: "1. Παρουσίαση έργων",
          paragraphs: ["Το MEINDESK Studio είναι το προσωπικό portfolio του Αναστάσιου Μεϊντάνη. Δεν έχει γίνει έναρξη επιχειρηματικής δραστηριότητας. Μπορείτε να εξερευνήσετε τα έργα και να δοκιμάσετε το Prototype χωρίς χρέωση."],
        },
        {
          heading: "2. Εκδήλωση ενδιαφέροντος",
          paragraphs: ["Μοιραστείτε την ιδέα σας μέσω της φόρμας επικοινωνίας ή του σύντομου ερωτηματολογίου. Μπορούμε να συζητήσουμε τις ανάγκες σας, πιθανές λύσεις και ένα ενδεικτικό χρονοδιάγραμμα. Η επικοινωνία δεν συνιστά παραγγελία, κράτηση ή σύμβαση."],
        },
        {
          heading: "3. Κόστος και επόμενα βήματα",
          paragraphs: ["Τα πακέτα, οι τιμές και οι υπολογισμοί ΦΠΑ είναι ενδεικτικά παραδείγματα για τον προϋπολογισμό σας. Δεν γίνονται δεκτές παραγγελίες, προκαταβολές ή πληρωμές. Αν υπάρχει αμοιβαίο ενδιαφέρον, η ανάθεση έργου μπορεί να προχωρήσει μόνο μετά τη νόμιμη έναρξη δραστηριότητας και με ξεχωριστή γραπτή συμφωνία για αντικείμενο, κόστος, παράδοση και δικαιώματα χρήσης."],
        },
        {
          heading: "4. Δοκιμή του Prototype",
          paragraphs: ["Οι αλλαγές στα δοκιμαστικά έργα αποθηκεύονται στον browser σας. Χρησιμοποιήστε δοκιμαστικό περιεχόμενο χωρίς εμπιστευτικές πληροφορίες."],
        },
      ],
    },
  },
  en: {
    backHome: "Home",
    privacyLink: "Privacy",
    cookiesLink: "Cookies",
    termsLink: "Terms",
    contactLine:
      "For a first conversation with no commitment, email hello@meindesk.gr.",
    cookieBanner: {
      message:
        "This site uses cookies and browser storage for site features and visitor statistics.",
      acceptLabel: "Got it",
      moreLabel: "Cookie policy",
    },
    privacy: {
      slug: "privacy",
      eyebrow: "Legal",
      title: "Privacy policy",
      updatedLabel: "Last updated",
      updatedDate: "28 December 2026",
      intro:
        "This policy explains who processes your data when you contact us via meindesk.gr and how it is used.",
      disclaimer:
        "For privacy questions, email hello@meindesk.gr.",
      sections: [
        {
          heading: "1. Data controller",
          paragraphs: [
            "Anastasios Meintanis manages inquiries for meindesk.gr. For requests about your personal data, email hello@meindesk.gr.",
          ],
        },
        {
          heading: "2. Data we collect",
          paragraphs: [
            "Contact details you submit: name, phone, email, company name, and message/brief content via /start.",
            "Site operation and traffic statistics use technical data such as IP addresses, device type, pages visited and visitor and session identifiers.",
            "We do not request special-category personal data through these forms.",
          ],
        },
        {
          heading: "3. Purposes and legal bases",
          paragraphs: [
            "We use the details you send to respond to questions and discuss potential projects at your request.",
            "Legitimate interest in running a secure website and preventing abuse.",
          ],
        },
        {
          heading: "4. Retention",
          paragraphs: [
            "We retain inquiry details for as long as needed for our correspondence and any applicable legal retention obligations.",
            "You may request deletion when no other legal retention duty applies.",
          ],
        },
        {
          heading: "5. Sharing",
          paragraphs: [
            "We do not sell personal data.",
            "Hosting/email providers may process data as processors solely to operate the service.",
          ],
        },
        {
          heading: "6. Your rights",
          paragraphs: [
            "Under the GDPR you may request access, rectification, erasure, restriction, objection, and portability where applicable.",
            "Email hello@meindesk.gr to exercise your rights. You may also contact the Hellenic Data Protection Authority (www.dpa.gr).",
          ],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      eyebrow: "Legal",
      title: "Cookie policy",
      updatedLabel: "Last updated",
      updatedDate: "28 December 2026",
      intro:
        "Information about cookies, visitor statistics and local Prototype drafts.",
      disclaimer:
        "Demo drafts are saved in this browser.",
      sections: [
        {
          heading: "1. What cookies are",
          paragraphs: [
            "Cookies (and similar storage such as localStorage) are small browser files that help a site remember preferences or function correctly.",
          ],
        },
        {
          heading: "2. What we use here",
          paragraphs: [
            "Necessary: remembering that you accepted the cookie banner, and (if present) that the intro animation has already played in this session.",
            "Visitor statistics: the _md_vid cookie identifies a visitor for up to 365 days. The _md_sid value in sessionStorage links views in the same session.",
            "Clearing site data also deletes local changes to the Prototype demos.",
          ],
        },
        {
          heading: "3. Changing preferences",
          paragraphs: [
            "Clear site data in your browser settings. The banner will show again on the next visit.",
          ],
        },
      ],
    },
    terms: {
      slug: "terms",
      eyebrow: "Legal",
      title: "Terms of use",
      updatedLabel: "Last updated",
      updatedDate: "28 December 2026",
      intro:
        "Explore the portfolio and get in touch about a potential project.",
      disclaimer:
        "Inquiries are free and carry no commitment.",
      sections: [
        {
          heading: "1. Portfolio",
          paragraphs: ["MEINDESK Studio is the personal portfolio of Anastasios Meintanis. Business activity has not yet been registered. You can explore the work and try Prototype at no charge."],
        },
        {
          heading: "2. Getting in touch",
          paragraphs: ["Use the contact form or project brief to share your idea. We can discuss your needs, possible solutions and an estimated timeline. An inquiry does not create an order, reservation or contract."],
        },
        {
          heading: "3. Costs and next steps",
          paragraphs: ["Packages, prices and VAT calculations are examples for budget planning. No orders, deposits or payments are accepted. If there is mutual interest, a project can proceed only after business registration and a separate written agreement covering scope, cost, delivery and usage rights."],
        },
        {
          heading: "4. Prototype demos",
          paragraphs: ["Demo edits are stored in your browser. Use sample content and avoid entering confidential information."],
        },
      ],
    },
  },
}
