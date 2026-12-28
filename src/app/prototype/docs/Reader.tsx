"use client"
import { useEffect, useState } from "react"
import { ArrowLeft, Search } from "lucide-react"
import { Sheet } from "@/builder/view"
import { layout, walk, type Library } from "@/builder/model"
import { ApiPlayground } from "@/components/Settings/ApiPlayground"
import "./guide.css"

export default function Reader({
  docs,
  id,
  pageId,
}: {
  docs: Library
  id: string
  pageId: string
}) {
  const [q, search] = useState("")
  const [active, mark] = useState("start")
  const site = id !== "YOUR_SITE_ID"
  const page = docs[pageId]
  const links = layout(page, docs)
    .filter((n) => n.p.anchor)
    .filter((n) =>
      walk([n]).some((b) =>
        [b.name, b.p.text, b.p.code, b.p.label, b.p.properties]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
      ),
    )
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>(".api-guide .md-Section, #try-api")
    const track = () =>
      mark(
        Array.from(sections)
          .filter((el) => el.getBoundingClientRect().top <= (window.innerWidth <= 760 ? 190 : 135))
          .pop()?.id || "start",
      )
    track()
    window.addEventListener("scroll", track, { passive: true })
    return () => window.removeEventListener("scroll", track)
  }, [])
  return (
    <div className="api-guide">
      <header>
        <div>
          <b>Prototype</b> / {page.title}
          <a href={site ? "/dashboard/" + id + "/projects/settings/api" : "/dashboard"}>
            <ArrowLeft size={14} />
            {site ? "API Console" : "Dashboard"}
          </a>
        </div>
      </header>
      <div className="guide-body">
        <nav aria-label="API guides">
          <label>
            <Search size={16} />
            <input
              aria-label="Search documentation"
              type="search"
              value={q}
              placeholder="Search docs"
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <div>
            {links.map((n) => (
              <a
                key={n.id}
                aria-current={active === n.p.anchor ? "location" : undefined}
                href={"#" + n.p.anchor}
              >
                {n.children.find((child) => child.type === "Heading")?.p.text || n.name}
              </a>
            ))}
            {!links.length && <small>No matching sections</small>}
            {site && !q && (
              <a href="#try-api" aria-current={active === "try-api" ? "location" : undefined}>
                Try it live
              </a>
            )}
          </div>
        </nav>
        <main>
          <Sheet docs={docs} page={page} siteId={id} />
          {site && (
            <div id="try-api">
              <ApiPlayground siteId={id} />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
