import { metadataFor } from "@/app/prototype/seo"
import { Guide, type GuideProps } from "../../Guide"
import c from "../../guide.module.css"
export const generateMetadata = metadataFor("/resources/documentation/subdomains")
export default async function DomainDocsPage({ searchParams }: GuideProps) {
  const en = (await searchParams).lang === "en"
  return (
    <Guide
      en={en}
      path="/resources/documentation/subdomains"
      intro={
        en
          ? "Connect your custom domain to your Prototype site. We support both root domains (example.com) and subdomains (blog.example.com)."
          : "Συνδέστε το δικό σας domain (example.com) ή subdomain (blog.example.com) στο site σας."
      }
    >
      <section className={c.columns}>
        <div>
          <h2>01 / {en ? "Add your domain" : "Προσθήκη domain"}</h2>
          <p>
            {en ? "In your project dashboard, navigate to" : "Από το dashboard του project μεταβείτε στα"}{" "}
            <strong>Settings → Domains</strong>.{" "}
            {en
              ? "Click Add Domain and enter your desired domain name."
              : "Πατήστε Add Domain και συμπληρώστε το όνομα του domain."}
          </p>
          <h2>02 / {en ? "Configure DNS" : "Ρύθμιση DNS"}</h2>
          <p>
            {en
              ? "Copy the unique TXT value from your dashboard to"
              : "Αντιγράψτε τη μοναδική τιμή TXT από το dashboard στο"}{" "}
            <code>_meindesk.example.com</code> {en ? "or" : "ή"} <code>_meindesk.blog.example.com</code>.{" "}
            {en
              ? "Keep it in place. Add the matching A record with DNS proxying disabled."
              : "Διατηρήστε την εγγραφή. Προσθέστε την αντίστοιχη εγγραφή A με απενεργοποιημένο DNS proxy."}
          </p>
          <p>
            {en
              ? "For Cloudflare, enable proxying with Full (strict) after HTTPS is ready. Allow /.well-known/ requests through to the origin."
              : "Στο Cloudflare ενεργοποιήστε το proxy με Full (strict) όταν είναι έτοιμο το HTTPS. Επιτρέψτε στα αιτήματα /.well-known/ να φτάνουν στον αρχικό server."}
          </p>
        </div>
        <article>
          <h2>{en ? "DNS records" : "Εγγραφές DNS"}</h2>
          {[
            ["example.com", "@"],
            ["blog.example.com", "blog"],
          ].map(([host, name]) => (
            <table key={host}>
              <caption>{host}</caption>
              <thead>
                <tr>
                  <th>{en ? "Type" : "Τύπος"}</th>
                  <th>{en ? "Name" : "Όνομα"}</th>
                  <th>{en ? "Value" : "Τιμή"}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>A</td>
                  <td>{name}</td>
                  <td>{en ? "IP shown in Domains" : "IP από το Domains"}</td>
                </tr>
              </tbody>
            </table>
          ))}
        </article>
      </section>
      <section className={c.note}>
        <h2>03 / {en ? "Verification" : "Επαλήθευση"}</h2>
        <p>
          {en
            ? "DNS changes can take up to 48 hours to propagate. Ownership, DNS and HTTPS are checked automatically in your dashboard. Once verified, your site will be accessible via your custom domain."
            : "Η διάδοση των αλλαγών DNS μπορεί να διαρκέσει έως 48 ώρες. Το dashboard ελέγχει αυτόματα την ιδιοκτησία, το DNS και το HTTPS. Μετά την επαλήθευση το site θα είναι διαθέσιμο στο domain σας."}
        </p>
      </section>
    </Guide>
  )
}
