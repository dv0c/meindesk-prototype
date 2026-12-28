"use client"

import Link from "next/link"
import { useState } from "react"
import { Search } from "lucide-react"
import c from "../../resources/guide.module.css"

export function HelpSearch({ en }: { en: boolean }) {
  const [query, setQuery] = useState("")
  const suffix = en ? "?lang=en" : ""
  const items = [
    [
      en ? "Billing" : "Χρέωση",
      en
        ? "Compare the free, professional and enterprise plans."
        : "Συγκρίνετε το δωρεάν πακέτο με το Pro και το Enterprise.",
      "/prototype/explore/pricing" + suffix,
    ],
    [
      en ? "Account" : "Λογαριασμός",
      en ? "Manage your profile and account settings." : "Διαχειριστείτε το προφίλ και τις ρυθμίσεις σας.",
      "/dashboard/account",
    ],
    [
      "Builder",
      en
        ? "Get started with the editor and customize a theme."
        : "Ξεκινήστε με τον editor και προσαρμόστε ένα θέμα.",
      "/resources/documentation" + suffix,
    ],
    [
      "Domain",
      en
        ? "Connect a domain and configure DNS and HTTPS."
        : "Συνδέστε ένα domain και ρυθμίστε DNS και HTTPS.",
      "/resources/documentation/subdomains" + suffix,
    ],
    [
      "RSS",
      en
        ? "Learn about RSS feeds and content imports."
        : "Δείτε πληροφορίες για ροές RSS και εισαγωγή περιεχομένου.",
      "/product/rss",
    ],
    [
      en ? "Privacy" : "Απόρρητο",
      en
        ? "Read our privacy policy and learn how data is handled."
        : "Διαβάστε την πολιτική απορρήτου και δείτε πώς χρησιμοποιούνται τα δεδομένα.",
      "/privacy",
    ],
  ]
  const results = items.filter(([title, desc]) =>
    (title + " " + desc).toLowerCase().includes(query.toLowerCase().trim()),
  )
  return (
    <>
      <label className={c.search}>
        <Search size={20} />
        <input
          aria-label={en ? "Search for answers" : "Αναζήτηση απαντήσεων"}
          type="search"
          value={query}
          placeholder={en ? "Search for answers" : "Αναζήτηση απαντήσεων"}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className={c.cards} aria-live="polite">
        {results.map(([title, desc, href]) => (
          <Link key={href} href={href}>
            <h2>{title} ↗</h2>
            <p>{desc}</p>
          </Link>
        ))}
        {!results.length && (
          <p>
            {en ? "No topics found." : "Δεν βρέθηκαν θέματα."}{" "}
            <button onClick={() => setQuery("")}>{en ? "Clear search" : "Καθαρισμός"}</button>
          </p>
        )}
      </div>
    </>
  )
}
