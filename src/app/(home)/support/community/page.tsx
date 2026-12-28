import { metadataFor } from "@/app/prototype/seo"
import Link from "next/link"
import { Guide, type GuideProps } from "../../resources/Guide"
import c from "../../resources/guide.module.css"
export const generateMetadata = metadataFor("/support/community")
export default async function CommunityPage({ searchParams }: GuideProps) {
  const en = (await searchParams).lang === "en"
  return (
    <Guide
      en={en}
      path="/support/community"
      intro={
        en
          ? "Meet the Prototype creators. Publishers, developers and designers share templates, workflows and insights."
          : "Γνωρίστε τους δημιουργούς του Prototype. Εκδότες, προγραμματιστές και σχεδιαστές μοιράζονται πρότυπα, ιδέες και τρόπους εργασίας."
      }
    >
      <section className={c.columns}>
        <div>
          <h2>Discord Guild</h2>
          <p>
            {en
              ? "Ask the team about joining the Discord channel for real-time collaboration."
              : "Ρωτήστε την ομάδα πώς μπορείτε να συμμετάσχετε στο κανάλι Discord για συνεργασία σε πραγματικό χρόνο."}
          </p>
          <Link href="/contact">{en ? "Request an invitation" : "Ζητήστε πρόσκληση"} ↗</Link>
          <h2>Marketplace</h2>
          <p>
            {en
              ? "Explore custom themes and snippets from Prototype creators."
              : "Ανακαλύψτε θέματα και snippets από δημιουργούς του Prototype."}
          </p>
          <Link href="/dashboard/marketplace">{en ? "Visit store" : "Άνοιγμα καταστήματος"} ↗</Link>
        </div>
        <article>
          <h2>{en ? "Community activity" : "Δραστηριότητα κοινότητας"}</h2>
          <p>{en ? "Example updates" : "Παραδείγματα ενημερώσεων"}</p>
          {[
            ["alex_v", en ? "Published theme ‘GHOST’" : "Δημοσίευσε το θέμα ‘GHOST’"],
            ["marina.s", en ? "Solved query #422" : "Έλυσε το ερώτημα #422"],
            ["dev_hq", en ? "Updated core build v2.5" : "Ενημέρωσε τον πυρήνα στην έκδοση v2.5"],
          ].map(([user, message]) => (
            <p key={user}>
              <code>{user}</code> · {message}
            </p>
          ))}
        </article>
      </section>
    </Guide>
  )
}
