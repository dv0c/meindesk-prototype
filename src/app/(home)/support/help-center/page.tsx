import { metadataFor } from "@/app/prototype/seo"
import Link from "next/link"
import { Guide, type GuideProps } from "../../resources/Guide"
import c from "../../resources/guide.module.css"
import { HelpSearch } from "./HelpSearch"

export const generateMetadata = metadataFor("/support/help-center")
export default async function HelpCenterPage({ searchParams }: GuideProps) {
  const en = (await searchParams).lang === "en"
  return (
    <Guide
      en={en}
      path="/support/help-center"
      intro={
        en
          ? "Find answers about your account, the visual builder and publishing your site."
          : "Βρείτε απαντήσεις για τον λογαριασμό σας, τον builder και τη δημοσίευση του site σας."
      }
    >
      <HelpSearch en={en} />
      <section className={c.note}>
        <h2>{en ? "Still can’t find what you’re looking for?" : "Δεν βρήκατε αυτό που ψάχνετε;"}</h2>
        <p>
          {en
            ? "Describe the issue to our team so we can help you with technical hurdles."
            : "Περιγράψτε το τεχνικό πρόβλημα στην ομάδα μας για να σας βοηθήσουμε."}
        </p>
        <Link href="/contact">{en ? "Contact support" : "Επικοινωνία με υποστήριξη"} ↗</Link>
      </section>
    </Guide>
  )
}
