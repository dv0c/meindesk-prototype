"use client"
import { useEffect, useState } from "react"
import { ArrowUpRight, BookOpen, Braces, Search, Terminal, Download, ArrowRight } from "lucide-react"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
  CommandGroup,
} from "@/components/ui/command"
import { Sheet } from "@/builder/view"
import { layout, walk, type Library } from "@/builder/model"
import { ApiPlayground } from "@/components/Settings/ApiPlayground"
import { OfficialDocs } from "@/builder/GuidePart"
import { guideFields, type GuideField } from "@/builder/guideLayout"
import "./guide.css"

export default function Reader(props: React.ComponentProps<typeof LegacyReader> & { official?: boolean }) {
  const page = props.docs[props.pageId]
  if (page.data.guideLayout === "blocks")
    return props.children || <OfficialDocs.Provider value={!!props.official}><Sheet docs={props.docs} page={page} siteId={props.id} /></OfficialDocs.Provider>
  return <LegacyReader {...props} />
}

function LegacyReader({
  docs,
  id,
  pageId,
  children,
  onJump,
  onLayout,
  selected,
}: {
  docs: Library
  id: string
  pageId: string
  children?: React.ReactNode
  onLayout?: (field: GuideField) => void
  onJump?: (id: string) => void
  selected?: string
}) {
  const [open, toggle] = useState(false)
  const [active, mark] = useState("start")
  const page = docs[pageId],
    v2 = page.data.sitesGuide === "v2"
  const embedded = !!children
  const label = (field: GuideField) => page.data[field] || guideFields[field][1]
  function editLayout(event: React.MouseEvent, field: GuideField) {
    if (!embedded) return
    event.preventDefault()
    event.stopPropagation()
    onLayout?.(field)
  }
  const links = layout(page, docs)
    .filter((n) => n.p.anchor)
    .map((n) => ({
      anchor: n.p.anchor,
      layer: n.id,
      method: n.p.docMethod || (n.p.anchor.startsWith("ref-") ? "GET" : ""),
      group: n.p.docGroup,
      selected: !!selected && walk([n]).some((b) => b.id === selected),
      title: n.children.find((c) => c.type === "Heading")?.p.text || n.name,
      keywords: walk([n])
        .flatMap((b) => [b.name, b.p.text, b.p.code, b.p.label])
        .filter(Boolean),
    }))
  if (id !== "YOUR_SITE_ID")
    links.push({
      anchor: "try-api",
      layer: "",
      method: "",
      group: "",
      selected: false,
      title: label("guidePlayground"),
      keywords: ["test", "request", "curl", "console"],
    })
  useEffect(() => {
    if (embedded) return
    const sections = document.querySelectorAll<HTMLElement>(".api-guide .md-Section[id], #try-api")
    const track = () =>
      mark(
        Array.from(sections)
          .filter((el) => el.getBoundingClientRect().top <= (window.innerWidth <= 760 ? 190 : 135))
          .pop()?.id || "start",
      )
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        toggle(true)
      }
    }
    track()
    window.addEventListener("scroll", track, { passive: true })
    window.addEventListener("keydown", key)
    return () => {
      window.removeEventListener("scroll", track)
      window.removeEventListener("keydown", key)
    }
  }, [])
  useEffect(() => {
    if (embedded) return
    const selected = document.querySelector<HTMLElement>(".guide-body nav a[aria-current]")
    const nav = selected?.closest("nav")
    if (
      selected &&
      nav &&
      window.innerWidth > 760 &&
      (selected.offsetTop < nav.scrollTop || selected.offsetTop + 50 > nav.scrollTop + nav.clientHeight)
    )
      nav.scrollTop = selected.offsetTop - nav.clientHeight / 2
  }, [active])
  return (
    <div className="api-guide" data-embedded={embedded || undefined}>
      <header onClick={embedded ? (e) => editLayout(e, "guideBrand") : undefined}>
        <div>
          <b>
            <Braces size={18} /> {label("guideBrand")}
          </b>
          <span onClick={(e) => editLayout(e, "guideArea")}>{label("guideArea")}</span>
          <button
            className="guide-search"
            type="button"
            onClick={(e) => (embedded ? editLayout(e, "guideSearch") : toggle(true))}
            aria-label={label("guideSearch")}
          >
            <Search size={16} /> <span>{label("guideSearch")}</span>
            <kbd>⌘ K</kbd>
          </button>
          <a
            onClick={(e) => editLayout(e, "guideConsole")}
            href={v2 ? "#try-api" : "https://meindesk.gr/dashboard/" + id + "/projects/settings/api"}
          >
            {label("guideConsole")} <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      {!embedded && (
        <CommandDialog
          open={open}
          onOpenChange={toggle}
          title="Search documentation"
          description="Choose a guide or endpoint"
          showCloseButton={false}
        >
          <CommandInput placeholder="Search guides, endpoints or parameters…" />
          <CommandList>
            <CommandEmpty>No matching sections</CommandEmpty>
            <CommandGroup heading="Documentation">
              {links.map((l) => (
                <CommandItem
                  key={l.anchor}
                  value={l.title + " " + l.anchor}
                  keywords={l.keywords}
                  onSelect={() => {
                    toggle(false)
                    requestAnimationFrame(() => {
                      location.hash = l.anchor
                      document.getElementById(l.anchor)?.scrollIntoView()
                    })
                  }}
                >
                  {l.method ? <Terminal /> : <BookOpen />}
                  {l.title}
                  <ArrowRight className="ml-auto" />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      )}
      <div className="guide-body">
        <nav aria-label="API guides">
          <div>
            {links.map((l, i) => (
              <div key={l.anchor}>
                {(l.group || i === 0 || l.anchor === "ref-site" || l.anchor === "errors") && (
                  <strong>
                    {l.group ||
                      (!i ? "Get started" : l.anchor === "errors" ? "Resources" : "API reference")}
                  </strong>
                )}
                <a
                  href={"#" + l.anchor}
                  onClick={(e) => {
                    if (embedded) {
                      e.preventDefault()
                      if (l.layer) onJump?.(l.layer)
                      else editLayout(e, "guidePlayground")
                    }
                  }}
                  aria-current={(embedded ? l.selected : active === l.anchor) ? "location" : undefined}
                >
                  {l.method && <em data-method={l.method}>{l.method}</em>}
                  {l.title}
                </a>
              </div>
            ))}
          </div>
        </nav>
        <main>
          <div className="guide-top" onClick={(e) => editLayout(e, "guideVersion")}>
            <span>Documentation</span>
            <span>/</span>
            <b>{page.data.guideVersion || (v2 ? "REST API v2" : page.title)}</b>
          </div>
          {children || <Sheet docs={docs} page={page} siteId={id} />}
          {id !== "YOUR_SITE_ID" && (
            <div id="try-api">
              {embedded ? (
                <strong onClick={(e) => editLayout(e, "guidePlayground")}>
                  {label("guidePlayground")} · Open preview to test requests
                </strong>
              ) : (
                <ApiPlayground siteId={id} preferV2={v2} />
              )}
            </div>
          )}
        </main>
        <aside>
          <b onClick={(e) => editLayout(e, "guideTools")}>{label("guideTools")}</b>
          <a onClick={(e) => editLayout(e, "guideTry")} href="#try-api">
            <Terminal size={15} /> {label("guideTry")}
          </a>
          {v2 && (
            <a
              onClick={(e) => editLayout(e, "guideTools")}
              href={"/api/v2/" + id + "/openapi.json"}
              download="meindesk.json"
            >
              <Download size={15} /> OpenAPI 3.1
            </a>
          )}
          <hr />
          <small>PROJECT ID</small>
          <code>{id}</code>
        </aside>
      </div>
    </div>
  )
}
