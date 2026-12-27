"use client"

import { useState } from "react"
import { ArrowUpRight, Cpu, ChevronRight, X } from "lucide-react"
import { usePreferences } from "./Preferences"
import "./promotions.css"

export function Promotions({ sidebar = false }: { sidebar?: boolean }) {
  const { lang } = usePreferences()
  const el = lang === "el"
  const [index, show] = useState(0)
  const [hidden, hide] = useState(false)
  const offers = [
    {
      name: "MEINDESK Studio",
      url: "https://www.meindesk.gr/",
      title: el ? "Σχεδιάζουμε το επόμενο site σου" : "Design your next website",
      cta: el ? "Δες τα έργα μας" : "Explore our work",
    },
    {
      name: "DataBase",
      url: "https://www.data-base.gr/",
      title: el ? "Επισκευές υπολογιστών και κινητών" : "Computer and phone repairs",
      cta: el ? "Δες υπηρεσίες" : "View services",
    },
  ]
  if (hidden) return null
  return (
    <aside
      className={sidebar ? "ws-promos ws-promos-side" : "ws-promos"}
      aria-label={el ? "Προτάσεις" : "Promotions"}
    >
      {offers.map(({ name, url, title, cta }, i) =>
        sidebar && i !== index ? null : (
          <a key={url} data-offer={i} href={url} target="_blank" rel="noopener noreferrer">
            <div className="offer-name">
              {i ? <Cpu /> : <img src="/meindesk-mark.svg" width="18" height="18" alt="" />}
              {name}
            </div>
            <div className="offer-title">{title}</div>
            <div className="offer-action">
              {cta}
              <ArrowUpRight />
            </div>
          </a>
        ),
      )}
      {sidebar && (
        <div className="offer-controls">
          <button
            aria-label={el ? "Επόμενη πρόταση" : "Next promotion"}
            onClick={() => show((index + 1) % offers.length)}
          >
            <ChevronRight />
          </button>
          <button
            aria-label={el ? "Κλείσιμο προτάσεων" : "Dismiss promotions"}
            onClick={() => hide(true)}
          >
            <X />
          </button>
        </div>
      )}
    </aside>
  )
}
