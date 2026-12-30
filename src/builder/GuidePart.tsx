"use client"
import { createContext, useContext, useEffect, useRef, useState } from "react"
import { guidePreset } from "./guidePresets"
import {
  Menu,
  Search,
  ArrowRight,
  BookOpen,
  ChevronDown,
  FileText,
  CornerDownLeft,
  Terminal,
  X,
  Clock3,
} from "lucide-react"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ApiPlayground } from "@/components/Settings/ApiPlayground"
import { walk, type Dict, type Doc } from "./model"
import "./native-guide.css"
import "./guide-skins.css"

export const OfficialDocs = createContext(false)

export function GuidePart({
  drawer = false,
  trying,
  p,
  page,
  siteId,
  editing,
  preview,
}: {
  drawer?: boolean
  trying?:boolean
  p: Dict
  page: Doc
  siteId: string
  editing: boolean
  preview: boolean
}) {
  const official = useContext(OfficialDocs) && !editing && !preview
  const ref = useRef<HTMLDivElement>(null)
  const [open, toggle] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!drawer || !open || !ref.current) return
    const trigger = ref.current
    const observer = new ResizeObserver(() => {
      if (!trigger.getClientRects().length) toggle(false)
    })
    observer.observe(trigger)
    return () => observer.disconnect()
  }, [drawer, open])
  const [active, mark] = useState("")
  const search = p.component === "GuideSearch"
  const navigation = p.component === "GuideNavigation"
  const preset = guidePreset(p.component, p.guidePreset)
  const [query, filter] = useState("")
  const [facet, show] = useState("All")
  const [recent, remember] = useState<string[]>([])
  const [closed, fold] = useState<string[]>([])
  const rich = preset === "Explorer" || preset === "Spotlight"
  let group = ""
  const links = walk(page.nodes)
    .filter((n) => n.type === "Section" && n.p.anchor)
    .map((n, i) => {
      const section =
        n.p.docGroup ||
        (!i
          ? p.label
          : n.p.anchor === "ref-site"
            ? p.reference
            : n.p.anchor === "errors"
              ? p.resources
              : "")
      if (section) group = section
      return {
        section,
        anchor: n.p.anchor,
        title: n.children.find((c) => c.type === "Heading")?.p.text || n.name,
        method: n.p.docMethod,
        group,
        description: n.children
          .find((c) => c.type === "Text" && !c.p.text?.startsWith("**GET**"))
          ?.p.text?.replaceAll("**", ""),
        keywords: search
          ? walk([n])
              .flatMap((b) => [
                b.name,
                b.p.text,
                b.p.code,
                b.p.code2,
                b.p.code3,
                b.p.label,
                b.p.label2,
                b.p.label3,
              ])
              .filter(Boolean)
          : [],
      }
    })
  useEffect(() => {
    if (!open) {
      filter("")
      show("All")
    }
  }, [open])
  useEffect(() => {
    if (editing || !search) return
    const key = (e: KeyboardEvent) => {
      if (
        !e.defaultPrevented &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        ref.current?.getClientRects().length
      ) {
        e.preventDefault()
        toggle(true)
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [editing, search])
  useEffect(() => {
    if ((drawer && !open) || editing || (!navigation && p.component !== "GuideContents")) return
    const root = ref.current?.closest(".md-site")
    if (!root) return
    const sections = Array.from(root.querySelectorAll(".md-Section[id]"))
    const track = () => {
      const y = (root.closest(".pv-frame")?.getBoundingClientRect().top || 0) + 145
      mark((sections.filter((n) => n.getBoundingClientRect().top <= y).pop() || sections[0])?.id || "")
    }
    track()
    document.addEventListener("scroll", track, true)
    return () => document.removeEventListener("scroll", track, true)
  }, [editing, navigation, page, p.component, drawer, open])
  useEffect(() => {
    if (!active) return
    if (drawer) {
      menu.current?.querySelector("a[aria-current]")?.scrollIntoView({block:"nearest"})
      return
    }
    const link = ref.current?.querySelector("a[aria-current]")
    const box = ref.current?.parentElement
    if (!box || !link) return
    const nav = link.closest("nav")
    if (nav && nav.scrollWidth > nav.clientWidth)
      nav.scrollLeft += link.getBoundingClientRect().left - nav.getBoundingClientRect().left - 12
    const a = link.getBoundingClientRect(),
      b = box.getBoundingClientRect()
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - box.clientHeight / 2
  }, [active, drawer, open])
  function jump(id: string) {
    const target = ref.current?.closest(".md-site")?.querySelector("#" + CSS.escape(id))
    if (!target) return
    if (!preview) location.hash = id
    target.scrollIntoView({ block: "start" })
  }
  const facets = ["All", ...new Set(links.map((l) => l.method || "Guides"))]
  const terms = query.toLowerCase().trim().split(/\s+/)
  const results = links.filter((l) => {
    if (rich && facet !== "All" && (l.method || "Guides") !== facet) return false
    if (terms.length === 1) return true
    const text = [l.title, l.anchor, l.method || "Guides", ...l.keywords].join(" ").toLowerCase()
    return terms.every((t) => text.includes(t))
  })
  if (!query && rich) results.sort((a, b) => recent.indexOf(b.anchor) - recent.indexOf(a.anchor))
  function highlight(text: string) {
    const value = query.trim()
    const pos = text.toLowerCase().indexOf(value.toLowerCase())
    if (!value || pos < 0) return text
    return (
      <>
        {text.slice(0, pos)}
        <mark>{text.slice(pos, pos + value.length)}</mark>
        {text.slice(pos + value.length)}
      </>
    )
  }
  const body = () => {
    if (search)
      return (
        <>
          <button className="guide-search" type="button" aria-label={p.label} onClick={() => toggle(true)}>
            {preset === "Terminal" ? <Terminal size={16} /> : <Search size={16} />}
            <span>{p.label}</span>
            {p.shortcut !== "Hide" && <kbd>⌘ K</kbd>}
          </button>
          {trying && <div className={"guide-search-demo guide-"+preset} aria-hidden="true">
            <strong><Search size={15}/>{p.placeholder||p.label}</strong>
            {rich&&<div>{facets.map(f=><em key={f}>{f}</em>)}</div>}
            {links.slice(0,3).map(l=><div key={l.anchor}>{l.title}{rich&&p.excerpts!=="Hide"&&<small>{l.description}</small>}</div>)}
          </div>}
          {!editing && (
            <CommandDialog
              open={open}
              onOpenChange={toggle}
              title={p.label}
              description={p.placeholder}
              className={"guide-dialog guide-" + preset}
              showCloseButton={false}
            >
              <CommandInput value={query} onValueChange={filter} placeholder={p.placeholder} />
              <button
                type="button"
                aria-label="Close search"
                className="guide-close"
                onClick={() => toggle(false)}
              >
                <X size={16} />
              </button>
              {rich && (
                <div className="guide-facets">
                  {facets.map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={f === facet}
                      onClick={(e) => {
                        show(f)
                        e.currentTarget
                          .closest("[cmdk-root]")
                          ?.querySelector<HTMLInputElement>("input")
                          ?.focus()
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
              <CommandList>
                <CommandEmpty>{p.emptyLabel || "No matching sections"}</CommandEmpty>
                {results.map((l) => (
                  <CommandItem
                    key={l.anchor}
                    value={l.title + " " + l.anchor}
                    keywords={[...l.keywords, l.method || "Guides"]}
                    onSelect={() => {
                      remember((ids) => [...ids.filter((id) => id !== l.anchor), l.anchor].slice(-4))
                      toggle(false)
                      requestAnimationFrame(() => jump(l.anchor))
                    }}
                  >
                    {rich && (
                      <span className="guide-result-icon">
                        {!query && recent.includes(l.anchor) ? (
                          <Clock3 />
                        ) : l.method ? (
                          <FileText />
                        ) : (
                          <BookOpen />
                        )}
                      </span>
                    )}
                    <span className="guide-match">
                      <b>
                        {l.method && <em data-method={l.method}>{l.method}</em>}
                        {highlight(l.title)}
                      </b>
                      {rich && p.excerpts !== "Hide" && l.description && (
                        <small>{highlight(l.description)}</small>
                      )}
                    </span>
                    <ArrowRight className="ml-auto" />
                  </CommandItem>
                ))}
              </CommandList>
              <div className="guide-keys">
                <span>↑ ↓ Navigate</span>
                <span>
                  <CornerDownLeft size={12} /> Open
                </span>
                <span>Esc Close</span>
              </div>
            </CommandDialog>
          )}
        </>
      )
    if (p.component === "GuidePlayground")
      return <ApiPlayground publicDocs={official} allowWrites={official} siteId={siteId} title={p.label} preferV2={p.versionApi !== "v1"} />
    if (p.component === "GuideSchema")
      return (
        <a href={"/api/v2/" + siteId + "/openapi.json"} download="meindesk.json">
          {p.label}
        </a>
      )
    if (p.component === "GuideProject")
      return (
        <>
          <strong>{p.label}</strong>
          <code>{siteId}</code>
        </>
      )
    return (
      <nav aria-label={p.label}>
        {(navigation ? links : links.slice(0, Math.max(1, Number(p.limit) || links.length))).map((l, i) => {
          const group = navigation ? l.section : !i ? p.label : ""
          const accordion = navigation && preset === "Accordion"
          const collapsed = accordion && closed.includes(l.group)
          return (
            <div key={l.anchor} data-folded={collapsed || undefined}>
              {group &&
                (accordion ? (
                  <button
                    className="guide-fold"
                    type="button"
                    aria-expanded={!collapsed}
                    onClick={() =>
                      fold((prev) =>
                        prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
                      )
                    }
                  >
                    {group}
                    <ChevronDown size={14} />
                  </button>
                ) : (
                  <strong>{group}</strong>
                ))}
              <a
                href={"#" + l.anchor}
                aria-current={active === l.anchor ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  if (drawer) toggle(false)
                  jump(l.anchor)
                }}
              >
                {preset === "Numbered" && <small>{String(i + 1).padStart(2, "0")}</small>}
                {preset === "Cards" && !l.method && <BookOpen size={13} />}
                {navigation && p.badges !== "Hide" && l.method && (
                  <em data-method={l.method}>{l.method}</em>
                )}
                {l.title}
              </a>
            </div>
          )
        })}
      </nav>
    )
  }
  if (drawer) return (
    <div className="guide-menu" ref={ref}>
      <Sheet open={open} onOpenChange={toggle}>
        <SheetTrigger aria-label="Open documentation menu"><Menu size={20} /></SheetTrigger>
        <SheetContent side="left" aria-describedby={undefined}
          className="w-[min(88vw,340px)] gap-0 bg-white text-zinc-900 [&>button]:p-2 [&>button]:top-3 [&>button]:right-3">
          <SheetTitle className="border-b px-5 py-4 text-base text-zinc-900">Documentation</SheetTitle>
          <div className="overflow-y-auto overscroll-contain p-3 pb-10" ref={menu}>
            <div className="native-part guide-drawer" data-preset={preset}>{body()}</div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
  return (
    <div
      className="native-part"
      ref={ref}
      inert={editing}
      data-part={p.component}
      data-preset={preset}
      data-density={p.density}
    >
      {body()}
    </div>
  )
}
