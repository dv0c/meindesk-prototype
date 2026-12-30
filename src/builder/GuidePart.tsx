"use client"
import { useEffect, useRef, useState } from "react"
import { Search, ArrowRight } from "lucide-react"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command"
import { ApiPlayground } from "@/components/Settings/ApiPlayground"
import { walk, type Dict, type Doc } from "./model"
import "./native-guide.css"

export function GuidePart({
  p,
  page,
  siteId,
  editing,
  preview,
}: {
  p: Dict
  page: Doc
  siteId: string
  editing: boolean
  preview: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [open, toggle] = useState(false)
  const [active, mark] = useState("")
  const search = p.component === "GuideSearch"
  const navigation = p.component === "GuideNavigation"
  const links = walk(page.nodes)
    .filter((n) => n.type === "Section" && n.p.anchor)
    .map((n) => ({
      anchor: n.p.anchor,
      title: n.children.find((c) => c.type === "Heading")?.p.text || n.name,
      method: n.p.docMethod,
      group: n.p.docGroup,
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
    }))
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
    if (editing || !navigation) return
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
  }, [editing, navigation, page])
  useEffect(() => {
    if (!active) return
    const link = ref.current?.querySelector("a[aria-current]")
    const box = ref.current?.parentElement
    if (!box || !link) return
    const a = link.getBoundingClientRect(),
      b = box.getBoundingClientRect()
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - box.clientHeight / 2
  }, [active])
  function jump(id: string) {
    const target = ref.current?.closest(".md-site")?.querySelector("#" + CSS.escape(id))
    if (!target) return
    if (!preview) location.hash = id
    target.scrollIntoView({ block: "start" })
  }
  const body = () => {
    if (search)
      return (
        <>
          <button className="guide-search" type="button" aria-label={p.label} onClick={() => toggle(true)}>
            <Search size={16} />
            <span>{p.label}</span>
            <kbd>⌘ K</kbd>
          </button>
          {!editing && (
            <CommandDialog
              open={open}
              onOpenChange={toggle}
              title={p.label}
              description={p.placeholder}
              showCloseButton={false}
            >
              <CommandInput placeholder={p.placeholder} />
              <CommandList>
                <CommandEmpty>No matching sections</CommandEmpty>
                {links.map((l) => (
                  <CommandItem
                    key={l.anchor}
                    value={l.title + " " + l.anchor}
                    keywords={l.keywords}
                    onSelect={() => {
                      toggle(false)
                      requestAnimationFrame(() => jump(l.anchor))
                    }}
                  >
                    {l.method} {l.title}
                    <ArrowRight className="ml-auto" />
                  </CommandItem>
                ))}
              </CommandList>
            </CommandDialog>
          )}
        </>
      )
    if (p.component === "GuidePlayground")
      return <ApiPlayground siteId={siteId} title={p.label} preferV2={p.versionApi !== "v1"} />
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
          const group = navigation
            ? l.group ||
              (!i
                ? p.label
                : l.anchor === "ref-site"
                  ? p.reference
                  : l.anchor === "errors"
                    ? p.resources
                    : "")
            : !i
              ? p.label
              : ""
          return (
            <div key={l.anchor}>
              {group && <strong>{group}</strong>}
              <a
                href={"#" + l.anchor}
                aria-current={active === l.anchor ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  jump(l.anchor)
                }}
              >
                {navigation && l.method && <em data-method={l.method}>{l.method}</em>}
                {l.title}
              </a>
            </div>
          )
        })}
      </nav>
    )
  }
  return (
    <div className="native-part" ref={ref} inert={editing} data-part={p.component}>
      {body()}
    </div>
  )
}
