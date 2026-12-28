"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import s from "../landing.module.css"
import c from "./source.module.css"

const art = ["editor", "articles", "theme"]
const names = ["Visual Builder", "Article Editor", "Theme Builder"]
function shot(index: number) {
  return "/studio/prototype-" + art[index % 3] + ".webp"
}

export function Walkthrough({ en }: { en: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, set] = useState(0)
  return (
    <>
      <button
        className={s.primary}
        onClick={() => {
          set(0)
          dialog.current?.showModal()
        }}
      >
        ▶ {en ? "Product tour" : "Ξενάγηση"}
      </button>
      <dialog
        ref={dialog}
        className={c.dialog}
        aria-label="Prototype"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <button onClick={() => dialog.current?.close()} aria-label={en ? "Close" : "Κλείσιμο"}>
            ✕
          </button>
          <Image key={index} src={shot(index)} alt={names[index]} width={1440} height={900} />
          <div>
            <button disabled={index === 0} onClick={() => set(index - 1)} aria-label={en ? "Back" : "Πίσω"}>
              ←
            </button>
            <Link href={"/prototype/try/" + ["builder", "articles", "theme"][index]}>{names[index]} ↗</Link>
            <button
              disabled={index === 2}
              onClick={() => set(index + 1)}
              aria-label={en ? "Next" : "Επόμενο"}
            >
              →
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}

export function Roles({ en }: { en: boolean }) {
  const [active, set] = useState(0)
  const roles = en
    ? ["Marketers", "Agencies", "Designers", "Developers", "Editors"]
    : ["Marketing", "Agencies", "Designers", "Developers", "Συντάκτες"]
  const rows = [
    [
      "Campaign landing pages",
      "Σελίδες καμπάνιας",
      "Give each campaign a dedicated page with one clear action.",
      "Δώστε σε κάθε καμπάνια τη δική της σελίδα με μια σαφή προτροπή.",
      0,
    ],
    [
      "Editorial calendar",
      "Ροή περιεχομένου",
      "Prepare stories for the next launch in the CMS.",
      "Ετοιμάστε στο CMS τα άρθρα της επόμενης καμπάνιας.",
      1,
    ],
    [
      "Brand consistency",
      "Ενιαίο στιλ",
      "Apply the same typography and layout across articles.",
      "Εφαρμόστε κοινή τυπογραφία και διάταξη σε όλα τα άρθρα.",
      2,
    ],
    [
      "Project review",
      "Έλεγχος έργου",
      "Preview each client site before sharing it.",
      "Ελέγξτε κάθε site πριν την παρουσίαση στον πελάτη.",
      0,
    ],
    [
      "Reusable themes",
      "Κοινά θέματα",
      "Change the structure of every story with a shared template.",
      "Αλλάξτε τη δομή των άρθρων από ένα κοινό πρότυπο.",
      2,
    ],
    [
      "Design details",
      "Λεπτομέρειες σχεδιασμού",
      "Refine spacing, hierarchy and alignment on the canvas.",
      "Ρυθμίστε αποστάσεις, ιεραρχία και στοίχιση στον καμβά.",
      0,
    ],
    [
      "Responsive preview",
      "Προεπισκόπηση",
      "Compare your design at different viewport widths.",
      "Συγκρίνετε το σχέδιο σε διαφορετικά πλάτη οθόνης.",
      0,
    ],
    [
      "Content API",
      "Content API",
      "Plan how to connect CMS content to your frontend.",
      "Σχεδιάστε πώς θα συνδέσετε το CMS με το frontend σας.",
      1,
    ],
    [
      "A focused editor",
      "Σύνταξη χωρίς περισπασμούς",
      "Write the story and choose its cover before publication.",
      "Γράψτε το κείμενο και διαλέξτε το εξώφυλλο πριν τη δημοσίευση.",
      1,
    ],
  ] as const
  return (
    <>
      <div className={c.roles}>
        {roles.map((name, i) => (
          <button aria-pressed={i === active} key={name} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <div key={active} className={c.rows}>
        {[
          [0, 1, 2],
          [3, 4, 0],
          [5, 6, 2],
          [7, 6, 3],
          [8, 1, 4],
        ][active].map((i) => {
          const row = rows[i]
          return (
            <article key={i}>
              <div>
                <Image
                  src={
                    "/studio/" +
                    [
                      "photos/layouts",
                      "photos/office-3",
                      "photos/type",
                      "photos/tech-5",
                      "prototype-theme",
                      "photos/libraries",
                      "photos/responsive",
                      "photos/api",
                      "prototype-articles",
                    ][i] +
                    ".webp"
                  }
                  width={410}
                  height={250}
                  alt=""
                />
              </div>
              <div>
                <h3>{row[en ? 0 : 1]}</h3>
                <p>{row[en ? 2 : 3]}</p>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

export function Inquiry({ en }: { en: boolean }) {
  const [status, set] = useState("idle")
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    set("pending")
    try {
      const res = await fetch("/api/studio/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.first + " " + data.last,
          email: data.email,
          company: data.company,
          phone: data.phone,
          source: "contact",
          interest: "Prototype Source",
          preferredContact: "email",
          message:
            "Source demo request / " +
            [data.team, data.role, data.size, data.country].filter(Boolean).join(" / "),
        }),
      })
      set(res.ok ? "sent" : "error")
    } catch {
      set("error")
    }
  }
  return (
    <section className={c.request} id="request">
      <div>
        <i />
        <h2>{en ? "Request a demo" : "Ζητήστε παρουσίαση"}</h2>
        <p>
          {en
            ? "Tell Meindesk about your team and what you want to explore. We’ll follow up by email."
            : "Πείτε στη Meindesk λίγα λόγια για την ομάδα σας και τι θέλετε να δείτε. Θα επικοινωνήσουμε μαζί σας με email."}
        </p>
      </div>
      {status === "sent" ? (
        <p role="status">
          {en ? "Thanks. Your request was received." : "Ευχαριστούμε. Λάβαμε το αίτημά σας."}
        </p>
      ) : (
        <form onSubmit={send}>
          <label>
            Email *
            <input type="email" name="email" autoComplete="email" placeholder="you@company.com" required />
          </label>
          {[
            [
              "team",
              en ? "Building for" : "Για ποιον δημιουργείτε",
              ...(en ? ["Clients", "My company", "Myself"] : ["Πελάτες", "Την εταιρεία μου", "Εμένα"]),
            ],
            [
              "role",
              en ? "Role" : "Ρόλος",
              "Marketing",
              "Design",
              "Development",
              en ? "Publishing" : "Έκδοση",
              en ? "Other" : "Άλλο",
            ],
            ["size", en ? "Team size" : "Μέγεθος ομάδας", "1–10", "11–50", "51–200", "201+"],
          ].map(([name, label, ...options]) => (
            <label key={name}>
              {label}
              {name !== "size" ? " *" : ""}
              <select name={name} required={name !== "size"} defaultValue="">
                <option value="">{en ? "Select…" : "Επιλογή…"}</option>
                {options.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          ))}
          {[
            ["first", "given-name", en ? "First name" : "Όνομα"],
            ["last", "family-name", en ? "Last name" : "Επώνυμο"],
            ["company", "organization", en ? "Company" : "Εταιρεία"],
            ["country", "country-name", en ? "Country" : "Χώρα"],
            ["phone", "tel", en ? "Phone" : "Τηλέφωνο"],
          ].map(([name, complete, label], i) => (
            <label key={name}>
              {label}
              {i < 2 ? " *" : ""}
              <input
                name={name}
                autoComplete={complete}
                type={name === "phone" ? "tel" : "text"}
                required={i < 2}
                placeholder={label}
              />
            </label>
          ))}
          <label>
            <input type="checkbox" required /> {en ? "I accept the" : "Αποδέχομαι τους"}{" "}
            <Link href="/terms">{en ? "terms" : "όρους"}</Link> {en ? "and the" : "και την"}{" "}
            <Link href="/privacy">{en ? "privacy policy" : "πολιτική απορρήτου"}</Link>.
          </label>
          <button className={s.primary} disabled={status === "pending"}>
            {status === "pending" ? "…" : en ? "Send request" : "Αποστολή"}
          </button>
          {status === "error" && (
            <p role="alert">
              {en ? "Check the form and try again." : "Ελέγξτε τα στοιχεία και δοκιμάστε ξανά."}
            </p>
          )}
        </form>
      )}
    </section>
  )
}

export function Index({ en }: { en: boolean }) {
  const [current, set] = useState(0)
  useEffect(() => {
    const sections = [...document.querySelectorAll("section[id]")].filter((el) =>
      ["build", "agents", "workspace", "stack"].includes(el.id),
    )
    function update() {
      let index = 0
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= innerHeight * 0.45) index = i
      })
      set(index)
    }
    update()
    addEventListener("scroll", update, { passive: true })
    return () => removeEventListener("scroll", update)
  }, [])
  return (
    <aside>
      {["build", "agents", "workspace", "stack"].map((id, i) => (
        <a key={id} href={"#" + id} aria-current={current === i ? "location" : undefined}>
          {(en ? ["Build", "Agents", "Workspace", "Stack"] : ["Καμβάς", "Βοηθοί", "Εργαλεία", "API"])[i]}
        </a>
      ))}
    </aside>
  )
}
export function Views({ en }: { en: boolean }) {
  const [active, set] = useState(0)
  return (
    <div className={c.views}>
      {[...names, "Studio", "Portfolio", "Design"].map((name, i) => (
        <button
          key={name}
          aria-label={name}
          aria-pressed={i === active}
          onClick={() => set(i)}
          onMouseEnter={() => set(i)}
        >
          {active === i ? (
            <Image
              src={
                i < 3
                  ? shot(i)
                  : "/studio/work/" + ["greece-tours", "sophia-platanisioti", "lifesquare"][i - 3] + ".jpg"
              }
              alt={en ? "Preview" : "Προεπισκόπηση"}
              width={840}
              height={560}
            />
          ) : (
            <span>{name}</span>
          )}
        </button>
      ))}
    </div>
  )
}
export function Stories({ en }: { en: boolean }) {
  const [index, set] = useState(0)
  const copy = en
    ? [
        "Select a heading, change its size and check how the page reads on a phone. Make one small change and see the result straight away.",
        "Draft the opening paragraph and choose a cover image. Preview them together before moving on to the full story.",
        "Change the shared title style, then see how the same design works with a different story.",
      ]
    : [
        "Επιλέξτε έναν τίτλο, αλλάξτε το μέγεθος και ελέγξτε τη σελίδα στο κινητό. Κάντε μία μικρή αλλαγή και δείτε αμέσως το αποτέλεσμα.",
        "Γράψτε την πρώτη παράγραφο και επιλέξτε ένα εξώφυλλο. Δείτε πώς δείχνουν μαζί πριν συνεχίσετε με το υπόλοιπο άρθρο.",
        "Αλλάξτε το κοινό στιλ των τίτλων και δείτε πώς λειτουργεί το ίδιο σχέδιο με ένα διαφορετικό άρθρο.",
      ]
  return (
    <section className={c.stories}>
      <button disabled={!index} aria-label={en ? "Previous" : "Προηγούμενο"} onClick={() => set(index - 1)}>
        ←
      </button>
      <button disabled={index === 2} aria-label={en ? "Next" : "Επόμενο"} onClick={() => set(index + 1)}>
        →
      </button>
      <article key={index}>
        <Link href={"/prototype/try/" + ["builder", "articles", "theme"][index]}>
          0{index + 1} / {names[index]} ↗
        </Link>
        <p>{copy[index]}</p>
      </article>
    </section>
  )
}
