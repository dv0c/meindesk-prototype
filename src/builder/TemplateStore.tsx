"use client"

import { marketSite, type MarketTemplate } from "./marketTemplate"
import { useInstallations } from "./useInstallations"
import { Ui, useText } from "./Preferences"
import { BuilderSelect } from "./BuilderSelect"
import { useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Maximize2,
  Monitor,
  RotateCcw,
  Search,
  Smartphone,
  Tablet,
  X,
  Plus,
} from "lucide-react"
import { starter, starters } from "./starters"
import { recommended } from "./fullSites"
import { Sheet } from "./view"
import { PreviewCart } from "./Shop"
import { applyStyle, type StyleChoice } from "./setup"
import type { Doc } from "./model"
import "./template-store.css"

const categories: Record<string, string[]> = {
  "E-commerce": ["Stride", "Store"],
  SaaS: ["Pulse"],
  Agency: ["Offset", "Business"],
  Restaurant: ["Luna"],
  Travel: ["Cove", "Ridge", "Directory", "Landing"],
  Portfolio: ["Frame", "Studio", "Portfolio"],
  Editorial: ["Blog", "Directory"],
}
const filters = ["All", "Installed", "Full sites", ...Object.keys(categories), "Starters"]
const widths = [0, 768, 390]
const devices = ["Desktop", "Tablet", "Phone"]
const visible = (d: Doc) => !["site", "widget", "template"].includes(d.kind)
export function LiveSite({
  template,
  name,
  brand,
  style,
  close,
  action = "Use template",
  useTemplate,
}: {
  template?: MarketTemplate
  name: string
  brand: string
  style: StyleChoice
  close: () => void
  action?: string
  useTemplate: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const [available, measure] = useState(0)
  const [device, setDevice] = useState(() => (window.innerWidth < 700 ? 2 : 0))
  const [id, open] = useState("home")
  const [revision, replay] = useState(0)
  const docs = useMemo(() => {
    const library = template ? marketSite(template) : starter(name, brand || name)
    applyStyle(library.site.data, style)
    return library
  }, [name, brand, style, template])
  const pages = Object.values(docs).filter(visible)
  const page = docs[id] || docs.home
  useLayoutEffect(() => {
    const modal = dialog.current!,
      area = viewport.current!
    modal.showModal()
    const resize = () => measure(area.clientWidth)
    const observer = new ResizeObserver(resize)
    observer.observe(area)
    resize()
    return () => {
      observer.disconnect()
      modal.close()
    }
  }, [])
  const width = widths[device] || Math.max(available, 1200)
  const zoom = Math.min(1, available / width)
  return (
    <dialog
      ref={dialog}
      className="catalog-live"
      aria-label={name + " live preview"}
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        close()
      }}
    >
      <header className="catalog-bar">
        <button type="button" onClick={close} aria-label="Back to templates">
          <ArrowLeft />
          <span>{name}</span>
        </button>
        <BuilderSelect
          aria-label="Preview page"
          value={page.id}
          onChange={(e) => open(e.target.value)}
        >
          {pages.map((d) => (
            <option key={d.id} value={d.id}>
              {d.kind === "page" ? "" : d.kind + " · "}
              {d.title}
            </option>
          ))}
        </BuilderSelect>
        <div className="catalog-devices">
          {[Monitor, Tablet, Smartphone].map((Icon, i) => (
            <button
              type="button"
              aria-label={devices[i] + " preview"}
              title={devices[i]}
              aria-pressed={device === i}
              key={i}
              onClick={() => setDevice(i)}
            >
              <Icon />
            </button>
          ))}
        </div>
        <button
          type="button"
          title="Replay animations"
          aria-label="Replay animations"
          onClick={() => replay((v) => v + 1)}
        >
          <RotateCcw />
        </button>
        <button type="button" className="catalog-use" onClick={useTemplate}>
          {action} <ArrowRight />
        </button>
      </header>
      <PreviewCart>
        <div className="catalog-screen" ref={viewport}>
          <div
            key={page.id + ":" + revision + ":" + device}
            className="catalog-scroll"
            style={{ width: width * zoom }}
            tabIndex={0}
            aria-label="Live site"
          >
            {available > 0 && (
              <div style={{ zoom, minHeight: "100%" }}>
                <Sheet siteId="" docs={docs} page={page} preview open={open} />
              </div>
            )}
          </div>
        </div>
      </PreviewCart>
    </dialog>
  )
}

export function TemplateStore({
  selected,
  choose,
  proceed,
  back,
  brand,
  style,
}: {
  selected: string
  choose: (name: string) => void
  proceed: () => void
  back?: () => void
  brand: string
  style: StyleChoice
}) {
  const { ids } = useInstallations()
  const [category, filter] = useState("All")
  const [query, search] = useState("")
  const t = useText()
  const [preview, show] = useState("")
  const area = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => heading.current?.focus({ preventScroll: true }), [])
  const items = starters.filter((name) => {
    const site = recommended.find((entry) => entry.name === name)
    const groups = Object.keys(categories).filter((k) => categories[k].includes(name))
    return (
      (category === "All" ||
        (category === "Installed" && ids.includes("template:" + name)) ||
        category === (site ? "Full sites" : "Starters") ||
        groups.includes(category)) &&
      [name, site?.category, ...groups].join(" ").toLowerCase().includes(query.trim().toLowerCase())
    )
  })
  function reset() {
    search("")
    filter("All")
  }
  return (
    <div className="pt-create catalog">
      <div className="catalog-tools">
        <div className="catalog-title">
          <h2 ref={heading} tabIndex={-1}>
            <Ui text="Template Store" />
          </h2>
          <label>
            <Search />
            <input
              type="search"
              aria-label="Search templates"
              placeholder={t("Search")}
              value={query}
              onChange={(e) => {
                search(e.target.value)
                area.current?.scrollTo(0, 0)
              }}
            />
          </label>
        </div>
        <div className="catalog-filters" role="group" aria-label="Template categories">
          {filters.map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={category === f}
              onClick={() => {
                filter(f)
                area.current?.scrollTo(0, 0)
              }}
            >
              <Ui text={f} />
            </button>
          ))}
        </div>
      </div>
      <div ref={area} className="catalog-results">
        <div className="pt-options catalog-grid">
          {items.map((name) => {
            const site = recommended.find((entry) => entry.name === name)
            const active = selected === name
            return (
              <article key={name} className={active ? "picked" : ""}>
                <button
                  type="button"
                  className="catalog-cover"
                  aria-label={"Live preview of " + name}
                  onClick={() => show(name)}
                >
                  {name === "Blank" ? (
                    <Plus />
                  ) : (
                    <img
                      src={"/images/templates/previews/" + name + ".webp"}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  <span>
                    <Maximize2 /> Live preview
                  </span>
                </button>
                <div className="catalog-info">
                  <div>
                    <button type="button" aria-pressed={active} onClick={() => choose(name)}>
                      {name}
                      {active && <Check />}
                    </button>
                    <small>
                      {site ? site.category + " · " + site.count + " pages" : "Classic starter"}
                    </small>
                  </div>
                  <button
                    type="button"
                    aria-label={"Preview " + name}
                    title="Preview"
                    onClick={() => show(name)}
                  >
                    <Eye />
                  </button>
                  <button
                    type="button"
                    className="catalog-pick"
                    aria-pressed={active}
                    aria-label={"Select " + name}
                    onClick={() => choose(name)}
                  >
                    <Ui text={active ? "Selected" : "Select"} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
        {!items.length && (
          <div className="catalog-empty">
            <strong>
              <Ui text="No templates match your search" />
            </strong>
            <button type="button" onClick={reset}>
              Clear filters <X />
            </button>
          </div>
        )}
      </div>
      <footer>
        {back && (
          <button type="button" onClick={back}>
            <ArrowLeft /> <Ui text="Back" />
          </button>
        )}
        <button type="button" className="catalog-current" onClick={() => show(selected)}>
          <Eye /> {selected}
        </button>
        <button type="button" className="pt-primary" onClick={proceed}>
          <Ui text="Continue" /> <ArrowRight />
        </button>
      </footer>
      {preview && (
        <LiveSite
          name={preview}
          brand={brand}
          style={style}
          close={() => show("")}
          useTemplate={() => {
            choose(preview)
            proceed()
          }}
        />
      )}
    </div>
  )
}
