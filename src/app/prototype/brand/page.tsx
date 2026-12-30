import { metadataFor } from "@/app/prototype/seo"
import Image from "next/image"
import Link from "next/link"
import { Layers, Type, Palette } from "lucide-react"
import { MarketingHeader, MarketingFooter } from "../Marketing"
import { Examples } from "../Sections"
import { End, type Props } from "../blog/IndexView"
import { topicUrl } from "../topics"
import s from "../landing.module.css"
import b from "./brand.module.css"

export const generateMetadata = metadataFor("/prototype/brand")
export default async function Brand({ searchParams }: Props) {
  const en = (await searchParams).lang === "en"
  const steps = [
    {
      slug: "design",
      image: "editor",
      title: en ? "Design and build" : "Σχεδιασμός στον καμβά",
      body: en
        ? "Pair a headline with a cover. Adjust spacing between sections, then preview the same composition on a phone."
        : "Συνδυάστε τίτλο και εξώφυλλο. Ρυθμίστε τις αποστάσεις ανάμεσα στις ενότητες και ελέγξτε την ίδια σύνθεση στο κινητό.",
    },
    {
      slug: "cms",
      image: "articles",
      title: en ? "Write and revise" : "Γραφή και επιμέλεια",
      body: en
        ? "Work on the story in the article editor. Replace a cover, revise a headline and check that your introduction still fits."
        : "Στον editor άρθρων αλλάξτε εξώφυλλο, δοκιμάστε έναν νέο τίτλο και δείτε αν η εισαγωγή εξακολουθεί να ταιριάζει.",
    },
    {
      slug: "themes",
      image: "theme",
      title: en ? "Set a shared style" : "Κοινό στιλ για την έκδοση",
      body: en
        ? "Choose the type, cover arrangement and related stories once in the theme builder. Apply the same structure across articles."
        : "Επιλέξτε τυπογραφία, θέση εξωφύλλου και σχετικά άρθρα στο κοινό πρότυπο. Κρατήστε ενιαία δομή σε όλα τα κείμενα.",
    },
  ]
  return (
    <main className={s.page} lang={en ? "en" : "el"}>
      <MarketingHeader en={en} path="/prototype/brand" />
      <div className={b.brand}>
        <header>
          <span>Brand & Creative</span>
          <div>
            <h1>{en ? "Bring your brand to life on the web" : "Η ταυτότητά σας στο web"}</h1>
            <p>
              {en
                ? "Give designers and editors a shared place to shape the look and voice of your website."
                : "Δώστε στους σχεδιαστές και τους συντάκτες σας έναν κοινό χώρο για να διαμορφώσουν την εικόνα και τη φωνή του site."}
            </p>
            <Link href="/contact">{en ? "Contact sales" : "Επικοινωνία"}</Link>
          </div>
        </header>
        <figure>
          <Image priority quality={65} sizes="(max-width: 1600px) 90vw, 1440px" src="/studio/photos/office-0.webp" alt="" width={1440} height={900} />
        </figure>
        <nav>
          {steps.map((step) => (
            <Link key={step.slug} href={"#" + step.slug}>
              {step.title} ↓
            </Link>
          ))}
        </nav>
        <section>
          <h2>{en ? "What holds your brand together?" : "Τι δίνει συνοχή στο brand σας;"}</h2>
          <p>
            {en
              ? "A visitor can arrive through an article, a portfolio or the homepage. Repeated choices in type, spacing and photography help them recognize your brand on every page."
              : "Ένας επισκέπτης μπορεί να φτάσει από ένα άρθρο, το portfolio ή την αρχική σας. Η τυπογραφία, οι αποστάσεις και το ύφος των φωτογραφιών τον βοηθούν να αναγνωρίζει την ταυτότητά σας σε κάθε σελίδα."}
          </p>
        </section>
        <div className={b.pair}>
          <Image src="/studio/photos/editorial-2.webp" width={600} height={600} alt="" />
          <div>
            <h2>{en ? "A single visual story" : "Μία ενιαία οπτική αφήγηση"}</h2>
            <p>
              {en
                ? "Turn your color palette into a set of design decisions. Test those choices on the busiest page first."
                : "Μετατρέψτε την παλέτα σας σε συγκεκριμένες σχεδιαστικές επιλογές. Δοκιμάστε τις πρώτα στη σελίδα με το περισσότερο περιεχόμενο."}
            </p>
            <Link href={"/prototype/blog/design-system" + (en ? "?lang=en" : "")}>
              {en ? "Read the guide" : "Διαβάστε τον οδηγό"} ↗
            </Link>
          </div>
        </div>
        <h2>{en ? "How Prototype works for creative teams" : "Το Prototype για δημιουργικές ομάδες"}</h2>
        {steps.map((step) => (
          <section className={b.step} key={step.slug} id={step.slug}>
            <div>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
              <Link href={topicUrl(step.slug, en)}>{en ? "Explore" : "Περισσότερα"} ↗</Link>
            </div>
            <Image
              src={"/studio/prototype-" + step.image + ".webp"}
              alt={step.title}
              width={1440}
              height={900}
            />
          </section>
        ))}
        <div className={b.pair}>
          <div>
            <h2>{en ? "Planning a redesign?" : "Σχεδιάζετε αλλαγή ταυτότητας;"}</h2>
            <p>
              {en
                ? "Pick an existing article and recreate its layout in the demo before changing the rest of your site."
                : "Δοκιμάστε μια νέα διάταξη σε ένα υπάρχον άρθρο μέσα στο demo πριν αλλάξετε το υπόλοιπο site."}
            </p>
            <Link href="/prototype/try/theme" prefetch={false}>
              {en ? "Try the theme builder" : "Δοκιμή θέματος"} ↗
            </Link>
          </div>
          <Image src="/studio/photos/editorial-11.webp" width={600} height={600} alt="" />
        </div>
      </div>
      <Examples en={en} />
      <div className={b.brand}>
        <section className={b.sticky}>
          <h2>{en ? "Build a visual language" : "Δημιουργήστε μια οπτική γλώσσα"}</h2>
          <div>
            {[
              [
                Layers,
                en ? "Structure" : "Δομή",
                en
                  ? "Group related sections together and repeat the same spacing between groups."
                  : "Ομαδοποιήστε τις σχετικές ενότητες και κρατήστε σταθερές αποστάσεις μεταξύ τους.",
              ],
              [
                Type,
                en ? "Typography" : "Τυπογραφία",
                en
                  ? "Try your longest headline at mobile width before deciding on a type scale."
                  : "Δοκιμάστε τον μεγαλύτερο τίτλο σε κινητό πριν οριστικοποιήσετε τα μεγέθη γραμμάτων.",
              ],
              [
                Palette,
                en ? "Color" : "Χρώμα",
                en
                  ? "Give one accent color to the primary action and test it against different cover images."
                  : "Δώστε ένα έντονο χρώμα στη βασική ενέργεια και ελέγξτε το με διαφορετικά εξώφυλλα.",
              ],
            ].map(
              ([Icon, title, body]) =>
                typeof Icon !== "string" && (
                  <article key={String(title)}>
                    <Icon size={64} />
                    <h3>{String(title)}</h3>
                    <p>{String(body)}</p>
                  </article>
                ),
            )}
          </div>
        </section>
        <section>
          <h2>{en ? "Frequently asked questions" : "Συχνές ερωτήσεις"}</h2>
          <div>
            {[
              [
                en ? "Can I try the editor without an account?" : "Χρειάζομαι εγγραφή για τη δοκιμή;",
                en
                  ? "The public demo opens without an account. Edits remain in your browser."
                  : "Το demo ανοίγει χωρίς εγγραφή. Οι αλλαγές αποθηκεύονται στον browser σας.",
              ],
              [
                en ? "How do I keep articles consistent?" : "Πώς διατηρώ ενιαία εμφάνιση άρθρων;",
                steps[2].body,
              ],
              [
                en ? "Where can I check the layout on mobile?" : "Πού ελέγχω τη διάταξη σε κινητό;",
                en
                  ? "Use the device preview controls above the builder canvas."
                  : "Χρησιμοποιήστε την επιλογή συσκευής πάνω από τον καμβά του builder.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
      <End en={en} />
      <MarketingFooter en={en} path="/prototype/brand" />
    </main>
  )
}
