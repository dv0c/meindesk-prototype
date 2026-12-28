import { metadataFor } from "@/app/prototype/seo"
import Link from "next/link"
import { Guide, type GuideProps } from "../Guide"
import c from "../guide.module.css"

export const generateMetadata = metadataFor("/resources/documentation")
export default async function DocumentationPage({ searchParams }: GuideProps) {
  const en = (await searchParams).lang === "en"
  const steps = [
    [
      en ? "Installation" : "Εγκατάσταση",
      en
        ? "Try the builder in your browser without installing software. Demo changes stay on this device."
        : "Δοκιμάστε τον builder στον browser χωρίς εγκατάσταση. Οι αλλαγές του demo μένουν στη συσκευή σας.",
      "/prototype/try/builder",
    ],
    [
      en ? "Project setup" : "Ρύθμιση project",
      en
        ? "Open the dashboard and select the website you want to work on."
        : "Ανοίξτε το dashboard και επιλέξτε το site στο οποίο θέλετε να εργαστείτε.",
      "/dashboard",
    ],
    [
      en ? "Creating your first blog" : "Δημιουργία πρώτου blog",
      en
        ? "Open the article editor to try a headline, a cover and an opening paragraph."
        : "Ανοίξτε τον editor άρθρων για να δοκιμάσετε τίτλο, εξώφυλλο και εισαγωγή.",
      "/prototype/try/articles",
    ],
    [
      en ? "Theme customization" : "Προσαρμογή θέματος",
      en
        ? "Change the typography and cover arrangement in the shared template."
        : "Αλλάξτε την τυπογραφία και τη θέση του εξωφύλλου στο κοινό πρότυπο.",
      "/prototype/try/theme",
    ],
  ]
  return (
    <Guide
      en={en}
      path="/resources/documentation"
      intro={
        en
          ? "Master the Prototype platform with guides and developer resources for building, scaling and optimizing your site."
          : "Οδηγοί και εργαλεία για τη δημιουργία, την ανάπτυξη και τη βελτίωση του site σας."
      }
    >
      <section className={c.columns}>
        <div>
          <h2>{en ? "Quick start" : "Πρώτα βήματα"}</h2>
          {steps.map(([title, text, url]) => (
            <details key={title}>
              <summary>{title}</summary>
              <div>
                <p>{text}</p>
                <Link href={url} prefetch={false}>
                  {en ? "Open" : "Άνοιγμα"} ↗
                </Link>
              </div>
            </details>
          ))}
        </div>
        <article>
          <h2>Developer SDK</h2>
          <p>
            {en
              ? "Our SDK is built for modern environments, providing type safety and edge-ready performance."
              : "Το SDK υποστηρίζει σύγχρονα περιβάλλοντα με έλεγχο τύπων και εκτέλεση στο edge."}
          </p>
          <pre>
            <code>{`// Initialize Prototype
const prototype = new Prototype({
  apiKey: process.env.PROTOTYPE_KEY,
  siteId: "site_alpha_92"
});

// Fetch all articles
const articles = await prototype.articles.list();`}</code>
          </pre>
          <Link href={"/resources/api-reference" + (en ? "?lang=en" : "")}>
            {en ? "API reference" : "Οδηγός API"} ↗
          </Link>
        </article>
      </section>
    </Guide>
  )
}
