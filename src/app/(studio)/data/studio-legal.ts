export interface StudioLegalEntity {
  brandName: string
  brandRole: string
  operatorName: string
  operatorRole: string
  afm: string
  doy: string
  addressLine: string
  city: string
  postalCode: string
  email: string
  phoneLandline: string
  phoneMobile: string
  website: string
  operatorWebsite: string
}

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
  partnershipLine: string
  cookieBanner: {
    message: string
    acceptLabel: string
    moreLabel: string
  }
  privacy: StudioLegalDoc
  cookies: StudioLegalDoc
  terms: StudioLegalDoc
}

export const STUDIO_LEGAL_ENTITY: StudioLegalEntity = {
  brandName: "MEINDESK Studio",
  brandRole: "brand",
  operatorName: "ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ | DATA BASE",
  operatorRole: "operator",
  afm: "150274194",
  doy: "ΔΟΥ Αμαλιάδας",
  addressLine: "25ης Μαρτίου 24",
  city: "Αμαλιάδα",
  postalCode: "272 00",
  email: "database.amal@gmail.com",
  phoneLandline: "+30 2622 027902",
  phoneMobile: "+30 698 687 1900",
  website: "https://meindesk.gr",
  operatorWebsite: "https://data-base.gr",
}

export const STUDIO_LEGAL_PAGES: Record<"el" | "en", StudioLegalPages> = {
  el: {
    backHome: "Αρχική",
    privacyLink: "Απόρρητο",
    cookiesLink: "Cookies",
    termsLink: "Όροι",
    partnershipLine:
      "Το MEINDESK Studio είναι εμπορικό brand. Έργα, παραστατικά και επεξεργασία δεδομένων γίνονται προς το παρόν μέσω DataBase (ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ).",
    cookieBanner: {
      message:
        "Χρησιμοποιούμε απαραίτητα cookies για τη λειτουργία του ιστότοπου. Μάθετε περισσότερα στην πολιτική cookies.",
      acceptLabel: "Εντάξει",
      moreLabel: "Πολιτική cookies",
    },
    privacy: {
      slug: "privacy",
      eyebrow: "Νομικά",
      title: "Πολιτική απορρήτου",
      updatedLabel: "Τελευταία ενημέρωση",
      updatedDate: "16 Δεκεμβρίου 2026",
      intro:
        "Η παρούσα πολιτική εξηγεί ποιος επεξεργάζεται τα δεδομένα σας όταν επικοινωνείτε μέσω meindesk.gr και πώς τα χρησιμοποιούμε.",
      disclaimer:
        "Το κείμενο είναι ενημερωτικό πρότυπο για τον ιστότοπο και δεν αποτελεί νομική συμβουλή.",
      sections: [
        {
          heading: "1. Ποιος είναι υπεύθυνος επεξεργασίας",
          paragraphs: [
            "Το MEINDESK Studio είναι εμπορικό brand παρουσίασης υπηρεσιών σχεδιασμού και ανάπτυξης.",
            "Υπεύθυνος επεξεργασίας, προς το παρόν, είναι η επιχείρηση ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ | DATA BASE, 25ης Μαρτίου 24, Αμαλιάδα 272 00, ΑΦΜ 150274194, ΔΟΥ Αμαλιάδας.",
            "Επικοινωνία για θέματα δεδομένων: database.amal@gmail.com ή hello@meindesk.gr.",
          ],
        },
        {
          heading: "2. Τι δεδομένα συλλέγουμε",
          paragraphs: [
            "Στοιχεία επικοινωνίας που μας δίνετε εσείς: ονοματεπώνυμο, τηλέφωνο, email, επωνυμία επιχείρησης, περιεχόμενο μηνύματος ή brief στο /start.",
            "Τεχνικά απαραίτητα δεδομένα λειτουργίας (π.χ. βασικά logs διακομιστή, προτίμηση cookie banner στο πρόγραμμα περιήγησής σας).",
            "Δεν ζητάμε ούτε επεξεργαζόμαστε ειδικές κατηγορίες δεδομένων μέσω αυτής της φόρμας.",
          ],
        },
        {
          heading: "3. Σκοποί και νομική βάση",
          paragraphs: [
            "Απάντηση σε αιτήματα και προετοιμασία προσφοράς έργου (προσυμβατική επικοινωνία).",
            "Εκτέλεση σύμβασης όταν προχωρήσετε σε συνεργασία.",
            "Νόμιμο συμφέρον για ασφαλή λειτουργία του ιστότοπου και προστασία από κατάχρηση.",
          ],
        },
        {
          heading: "4. Διατήρηση",
          paragraphs: [
            "Τα στοιχεία αιτημάτων διατηρούνται όσο χρειάζεται για επικοινωνία και ολοκλήρωση της συνεργασίας, και στη συνέχεια για όσο επιβάλλουν φορολογικές/λογιστικές υποχρεώσεις όπου εφαρμόζονται.",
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
            "Για άσκηση δικαιωμάτων γράψτε στο database.amal@gmail.com. Μπορείτε επίσης να απευθυνθείτε στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (www.dpa.gr).",
          ],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      eyebrow: "Νομικά",
      title: "Πολιτική cookies",
      updatedLabel: "Τελευταία ενημέρωση",
      updatedDate: "16 Δεκεμβρίου 2026",
      intro:
        "Ο ιστότοπος meindesk.gr χρησιμοποιεί ελάχιστα cookies/τοπική αποθήκευση για βασική λειτουργία.",
      disclaimer:
        "Το κείμενο είναι ενημερωτικό πρότυπο για τον ιστότοπο και δεν αποτελεί νομική συμβουλή.",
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
            "Δεν φορτώνουμε αυτή τη στιγμή διαφημιστικά ή third-party analytics cookies από το Studio homepage.",
            "Αν στο μέλλον προστεθούν προαιρετικά cookies μέτρησης, θα ζητηθεί ξεχωριστή συναίνεση.",
          ],
        },
        {
          heading: "3. Πώς να αλλάξετε προτίμηση",
          paragraphs: [
            "Μπορείτε να διαγράψετε τα δεδομένα ιστότοπου από τις ρυθμίσεις του browser σας. Στην επόμενη επίσκεψη το banner θα εμφανιστεί ξανά.",
            "Για τη σχετική επιχείρηση DataBase δείτε επίσης το data-base.gr.",
          ],
        },
      ],
    },
    terms: {
      slug: "terms",
      eyebrow: "Νομικά",
      title: "Όροι χρήσης & συνεργασίας",
      updatedLabel: "Τελευταία ενημέρωση",
      updatedDate: "16 Δεκεμβρίου 2026",
      intro:
        "Οι παρόντες όροι περιγράφουν πώς παρουσιάζονται οι υπηρεσίες στο MEINDESK Studio και ποιος εκτελεί/τιμολογεί τα έργα.",
      disclaimer:
        "Το κείμενο είναι ενημερωτικό πρότυπο για τον ιστότοπο και δεν αποτελεί νομική συμβουλή.",
      sections: [
        {
          heading: "1. Brand και φορέας",
          paragraphs: [
            "Το MEINDESK Studio είναι εμπορικό brand για παρουσίαση και προώθηση υπηρεσιών ιστοσελίδων, e-shop, εφαρμογών και ψηφιακής προώθησης.",
            "Προς το παρόν, η εκτέλεση έργων, η συμβατική σχέση και η έκδοση παραστατικών γίνονται από την επιχείρηση ΛΥΚΟΥΣΗΣ ΓΕΩΡΓΙΟΣ | DATA BASE (ΑΦΜ 150274194, ΔΟΥ Αμαλιάδας, 25ης Μαρτίου 24, Αμαλιάδα).",
            "Αιτήματα μέσω meindesk.gr /start αποτελούν ενδιαφέρον συνεργασίας που χειρίζεται ο παραπάνω φορέας, έως ότου υπάρξει ξεχωριστή νομική οντότητα MEINDESK.",
          ],
        },
        {
          heading: "2. Υπηρεσίες και τιμές",
          paragraphs: [
            "Οι τιμές στον ιστότοπο (ενδεικτικά από €150 έως €900 για τα τρία βασικά πακέτα sites) εμφανίζονται χωρίς ΦΠΑ 24%, εκτός αν επιλέξετε εμφάνιση με ΦΠΑ.",
            "Κατά τη χρέωση προστίθεται ΦΠΑ 24% (ή ο εκάστοτε ισχύων συντελεστής). Μεγαλύτερα ή ειδικά έργα και ψηφιακή προώθηση τιμολογούνται κατόπιν συνεννόησης / γραπτής προσφοράς.",
          ],
        },
        {
          heading: "3. Πληρωμές και παράδοση",
          paragraphs: [
            "Για σταθερά έργα συνηθίζεται 50% στην έναρξη και 50% στην έγκριση παράδοσης, ή πληρωμές ανά ορόσημο.",
            "Η πλήρης ιδιοκτησία κώδικα/παραδοτέων μεταβιβάζεται μετά την εξόφληση, εκτός αν συμφωνηθεί διαφορετικά γραπτώς.",
          ],
        },
        {
          heading: "4. Υποστήριξη",
          paragraphs: [
            "Τα custom έργα περιλαμβάνουν συνήθως 30 ημέρες υποστήριξης μετά τη δημοσίευση, όπως αναφέρεται στην προσφορά.",
          ],
        },
        {
          heading: "5. Ευθύνη",
          paragraphs: [
            "Καταβάλλουμε προσπάθεια για ακρίβεια περιεχομένου στον ιστότοπο. Δεν ευθυνόμαστε για έμμεσες ζημίες από χρήση πληροφοριών του site χωρίς συμβατική σχέση.",
            "Η συμβατική ευθύνη για παραδοτέα έργου ορίζεται στην αντίστοιχη προσφορά/σύμβαση με τον φορέα DataBase.",
          ],
        },
        {
          heading: "6. Δίκαιο",
          paragraphs: [
            "Εφαρμοστέο δίκαιο είναι το ελληνικό. Αρμόδια είναι τα δικαστήρια της περιοχής Αμαλιάδας / Ηλείας, εκτός αν ο νόμος ορίζει διαφορετικά.",
          ],
        },
      ],
    },
  },
  en: {
    backHome: "Home",
    privacyLink: "Privacy",
    cookiesLink: "Cookies",
    termsLink: "Terms",
    partnershipLine:
      "MEINDESK Studio is a commercial brand. Projects, invoicing, and data processing currently run through DataBase (LYKOUSIS GEORGIOS).",
    cookieBanner: {
      message:
        "We use necessary cookies for site operation. Learn more in our cookie policy.",
      acceptLabel: "Got it",
      moreLabel: "Cookie policy",
    },
    privacy: {
      slug: "privacy",
      eyebrow: "Legal",
      title: "Privacy policy",
      updatedLabel: "Last updated",
      updatedDate: "16 December 2026",
      intro:
        "This policy explains who processes your data when you contact us via meindesk.gr and how it is used.",
      disclaimer:
        "This is an informational website template and is not legal advice.",
      sections: [
        {
          heading: "1. Data controller",
          paragraphs: [
            "MEINDESK Studio is a commercial brand used to present design and development services.",
            "The data controller, for now, is LYKOUSIS GEORGIOS | DATA BASE, 25is Martiou 24, Amaliada 272 00, VAT 150274194, Tax Office of Amaliada.",
            "Privacy contact: database.amal@gmail.com or hello@meindesk.gr.",
          ],
        },
        {
          heading: "2. Data we collect",
          paragraphs: [
            "Contact details you submit: name, phone, email, company name, and message/brief content via /start.",
            "Necessary technical data for site operation (e.g. basic server logs, cookie-banner preference in your browser).",
            "We do not request special-category personal data through these forms.",
          ],
        },
        {
          heading: "3. Purposes and legal bases",
          paragraphs: [
            "Responding to inquiries and preparing project quotes (pre-contractual steps).",
            "Contract performance when you proceed with a project.",
            "Legitimate interest in running a secure website and preventing abuse.",
          ],
        },
        {
          heading: "4. Retention",
          paragraphs: [
            "Inquiry data is kept as long as needed for communication and delivery, then as required by accounting/tax rules where applicable.",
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
            "Contact database.amal@gmail.com. You may also contact the Hellenic DPA (www.dpa.gr).",
          ],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      eyebrow: "Legal",
      title: "Cookie policy",
      updatedLabel: "Last updated",
      updatedDate: "16 December 2026",
      intro:
        "meindesk.gr uses minimal cookies/local storage needed for basic operation.",
      disclaimer:
        "This is an informational website template and is not legal advice.",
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
            "We do not currently load advertising or third-party analytics cookies on the Studio homepage.",
            "If optional measurement cookies are added later, separate consent will be requested.",
          ],
        },
        {
          heading: "3. Changing preferences",
          paragraphs: [
            "Clear site data in your browser settings. The banner will show again on the next visit.",
            "See also data-base.gr for the operating business.",
          ],
        },
      ],
    },
    terms: {
      slug: "terms",
      eyebrow: "Legal",
      title: "Terms of use & engagement",
      updatedLabel: "Last updated",
      updatedDate: "16 December 2026",
      intro:
        "These terms describe how services are presented under MEINDESK Studio and who delivers/invoices the work.",
      disclaimer:
        "This is an informational website template and is not legal advice.",
      sections: [
        {
          heading: "1. Brand and operator",
          paragraphs: [
            "MEINDESK Studio is a commercial brand for presenting websites, storefronts, apps, and digital promotion services.",
            "For now, project delivery, contracting, and invoicing are handled by LYKOUSIS GEORGIOS | DATA BASE (VAT 150274194, Tax Office of Amaliada, 25is Martiou 24, Amaliada).",
            "Inquiries via meindesk.gr /start are handled by that operator until a separate MEINDESK legal entity exists.",
          ],
        },
        {
          heading: "2. Services and pricing",
          paragraphs: [
            "Site prices on this website (typically €150–€900 for the three main packages) are shown ex-VAT (24%), unless you switch the toggle to include VAT.",
            "Invoices add 24% VAT (or the then-applicable rate). Larger/custom work and digital promotion are confirmed in a written quote.",
          ],
        },
        {
          heading: "3. Payment and delivery",
          paragraphs: [
            "Fixed projects usually use 50% at kickoff and 50% on delivery approval, or milestone billing.",
            "Full ownership of code/deliverables transfers after full payment unless otherwise agreed in writing.",
          ],
        },
        {
          heading: "4. Support",
          paragraphs: [
            "Custom builds usually include 30 days of post-launch support as stated in the quote.",
          ],
        },
        {
          heading: "5. Liability",
          paragraphs: [
            "We aim for accurate site content. We are not liable for indirect damages from relying on site information without a contract.",
            "Contractual liability for deliverables is defined in the quote/agreement with DataBase.",
          ],
        },
        {
          heading: "6. Governing law",
          paragraphs: [
            "Greek law applies. Courts in the Amaliada / Ilia area have jurisdiction unless mandatory law says otherwise.",
          ],
        },
      ],
    },
  },
}
