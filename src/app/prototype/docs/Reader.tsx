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
import "./guide.css"

export default function Reader({
  docs,
  id,
  pageId,
  children,
  onJump,
  selected,
}: {
  docs: Library
  id: string
  pageId: string
  children?: React.ReactNode
  onJump?: (id: string) => void
  selected?: string
}) {
  const [open, toggle] = useState(false)
  const [active, mark] = useState("start")
  const page = docs[pageId],
    v2 = page.data.sitesGuide === "v2"
  const embedded = !!children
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
      title: "API playground",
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
      <header>
        <div>
          <b>
            <Braces size={18} /> {page.data.guideBrand || "Meindesk"}
          </b>
          <span>{page.data.guideArea || "Developers"}</span>
          <button className="guide-search" onClick={() => toggle(true)} aria-label="Search documentation">
            <Search size={16} /> <span>Search documentation</span>
            <kbd>⌘ K</kbd>
          </button>
          <a
            onClick={(e) => {
              if (embedded) e.preventDefault()
            }}
            href={v2 ? "#try-api" : "https://meindesk.gr/dashboard/" + id + "/projects/settings/api"}
          >
            API Console <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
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
                    if (embedded) {
                      onJump?.(l.layer)
                      return
                    }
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
                      onJump?.(l.layer)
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
          <div className="guide-top">
            <span>Documentation</span>
            <span>/</span>
            <b>{page.data.guideVersion || (v2 ? "REST API v2" : page.title)}</b>
          </div>
          {children || <Sheet docs={docs} page={page} siteId={id} />}
          {id !== "YOUR_SITE_ID" && (
            <div id="try-api">
              {embedded ? (
                <strong>API playground · Open preview to test requests</strong>
              ) : (
                <ApiPlayground siteId={id} preferV2={v2} />
              )}
            </div>
          )}
        </main>
        <aside>
          <b>{page.data.guideTools || "Developer tools"}</b>
          <a
            onClick={(e) => {
              if (embedded) e.preventDefault()
            }}
            href="#try-api"
          >
            <Terminal size={15} /> Try a request
          </a>
          {v2 && (
            <a href={"/api/v2/" + id + "/openapi.json"} download="meindesk.json">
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
