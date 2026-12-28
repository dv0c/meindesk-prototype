import { metadataFor } from "@/app/prototype/seo"
import { Guide, type GuideProps } from "../Guide"
import c from "../guide.module.css"
export const generateMetadata = metadataFor("/resources/api-reference")
export default async function APIReferencePage({ searchParams }: GuideProps) {
  const en = (await searchParams).lang === "en"
  const endpoints = [
    ["GET", "/v1/sites", en ? "List all sites" : "Λίστα όλων των site"],
    ["POST", "/v1/articles", en ? "Create a new article" : "Δημιουργία άρθρου"],
    ["PUT", "/v1/themes/:id", en ? "Update theme variables" : "Ενημέρωση μεταβλητών θέματος"],
    ["DELETE", "/v1/media/:id", en ? "Remove asset" : "Αφαίρεση αρχείου"],
  ]
  return (
    <Guide
      en={en}
      path="/resources/api-reference"
      intro={
        en
          ? "Connect your application to Prototype with a predictable REST API for custom integrations and publishing workflows."
          : "Συνδέστε την εφαρμογή σας στο Prototype με το REST API για διασυνδέσεις και ροές δημοσίευσης."
      }
    >
      <section className={c.columns}>
        <div>
          <h2>{en ? "Authentication" : "Ταυτοποίηση"}</h2>
          <p>
            {en
              ? "Use Bearer tokens to authenticate your requests. All API requests must be made over HTTPS."
              : "Χρησιμοποιήστε Bearer tokens για ταυτοποίηση. Όλα τα αιτήματα στο API πρέπει να γίνονται μέσω HTTPS."}
          </p>
          <h2>{en ? "Rate limits" : "Όρια αιτημάτων"}</h2>
          <p>
            {en
              ? "Standard rate limits apply based on your plan. High-volume ingestion is supported on the Enterprise tier."
              : "Τα όρια αιτημάτων εξαρτώνται από το πακέτο σας. Το Enterprise υποστηρίζει εισαγωγή μεγάλου όγκου δεδομένων."}
          </p>
        </div>
        <article>
          <h2>Endpoints</h2>
          {endpoints.map(([method, path, description]) => (
            <details key={method}>
              <summary>
                <code>{method}</code>
                {path}
              </summary>
              <div>
                <p>{description}</p>
              </div>
            </details>
          ))}
        </article>
      </section>
    </Guide>
  )
}
