"use client"
import { Ui, usePreferences } from "@/builder/Preferences"

import { BuilderSelect } from "./BuilderSelect"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Code2,
  Database,
  Globe,
  Monitor,
  PanelsTopLeft,
  Smartphone,
  X,
  Palette,
  MousePointer2,
} from "lucide-react"
import { createSite } from "@/lib/actions/site/create-site-action"
import { type Library } from "./model"
import { TemplateStore } from "./TemplateStore"
import { recommended } from "./fullSites"
import { marketId, marketSite, type MarketTemplate } from "./marketTemplate"
import { useMarketTemplates } from "./useMarketTemplates"
import { starter, starters } from "./starters"
import { applyStyle, palettes, suggestedAddress, typefaces, type StyleChoice } from "./setup"
import { studioPath, studios } from "./studios"
import { PreviewCart } from "./Shop"
import { Sheet } from "./view"
import "./website-setup.css"

const destinations = [
  { id: "builder", icon: PanelsTopLeft, label: "Design pages" },
  { id: "cms", icon: Database, label: "Write content" },
  { id: "developers", icon: Code2, label: "Connect an app" },
] as const
type Existing = {
  title: string
  preferred: string
  website?: string
  start: (starter: string, style: StyleChoice) => Promise<boolean>
}
type Props = {
  guide?: (skip: boolean) => Promise<void>
  close: () => void
  existing?: Existing
  storeFirst?: boolean
  preferred?: string
}

function SitePreview({
  docs,
  slug,
  type,
  step,
  phone,
  device,
}: {
  docs: Library
  slug: string
  type: string
  step: number
  phone: boolean
  device: (phone: boolean) => void
}) {
  const area = useRef<HTMLDivElement>(null)
  const [available, measure] = useState(478)
  useLayoutEffect(() => {
    const el = area.current!
    const observer = new ResizeObserver(() => measure(el.clientWidth))
    measure(el.clientWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const width = phone ? 390 : 1200
  const size = phone ? Math.min(available, 270) : available
  const interactive = recommended.some((entry) => entry.name === type)
  const pages = Object.values(docs).filter(
    (x) => x.kind === "page" || (interactive && x.kind === "product"),
  )
  const [selected, select] = useState("home")
  const page = docs[selected] || docs.home
  return (
    <section className="setup-stage" data-phone={phone} aria-label="Website preview">
      <header>
        <span>
          <i />
          <Ui text="Live preview" />
        </span>
        {pages.length > 1 && (
          <BuilderSelect
            aria-label="Preview page"
            value={page.id}
            onChange={(e) => select(e.target.value)}
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </BuilderSelect>
        )}
        <div>
          {[Monitor, Smartphone].map((Icon, i) => (
            <button
              type="button"
              aria-label={i ? "Phone preview" : "Desktop preview"}
              key={i}
              aria-pressed={phone === !!i}
              onClick={() => device(!!i)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </header>
      <div ref={area} className="setup-space">
        <div className="setup-browser" style={{ width: size }}>
          <div className="setup-url">
            <i />
            <i />
            <i />
            <span>{slug}</span>
          </div>
          <PreviewCart>
            <div
              key={page.id}
              className={"setup-page" + (step === 2 ? " pt-mini" : "")}
              tabIndex={0}
              aria-label="Scroll website preview"
            >
              <div inert={!interactive} style={{ width, zoom: size / width }}>
                <Sheet siteId="" docs={docs} page={page} preview open={select} />
              </div>
              {type === "Blank" && (
                <div className="setup-blank">
                  <MousePointer2 />
                  <Ui text="Start with an empty page" />
                </div>
              )}
            </div>
          </PreviewCart>
        </div>
      </div>
      <div className="setup-caption">
        <strong key={type}>{type}</strong>
        <span>
          {pages.length} {pages.length === 1 ? "page" : "pages"} · {phone ? "390" : "1200"}{" "}
          <Ui text="px" />
        </span>
      </div>
    </section>
  )
}

export default function WebsiteSetup(props: Props) {
  const id = props.preferred || ""
  const enabled = !props.existing && marketId.test(id)
  const { rows, error, loading } = useMarketTemplates(enabled, id)
  if (enabled && !rows.length)
    return (
      <div className="setup">
        {loading ? "Loading template…" : error || "Template unavailable."}
        <button onClick={props.close}>Close</button>
      </div>
    )
  return <SetupForm {...props} template={enabled ? rows[0].template : undefined} />
}
function SetupForm({
  close,
  existing,
  storeFirst,
  preferred,
  guide,
  template,
}: Props & { template?: MarketTemplate }) {
  const el = usePreferences().lang === "el"
  const router = useRouter()
  const first = existing ? 1 : 0
  const order = template ? [0, 2] : storeFirst && !existing ? [1, 0, 2] : [0, 1, 2]
  const [phone, device] = useState(false)
  const [position, go] = useState(first)
  const step = order[position]
  const [reverse, back] = useState(false)
  const [name, title] = useState(existing?.title || "")
  const [slug, address] = useState("")
  const manual = useRef(false)
  const [type, choose] = useState(
    template?.name ||
      starters.find((t) => t.toLowerCase() === (existing?.preferred || preferred)?.toLowerCase()) ||
      (storeFirst ? recommended[0].name : "Studio"),
  )
  const [destination, target] = useState<(typeof destinations)[number]["id"]>("builder")
  const [style, customize] = useState<StyleChoice>({ palette: "Original", typeface: "Original" })
  const [message, busy] = useState("")
  const [error, warn] = useState("")
  const [suffix, host] = useState(".meindesk.gr")
  const heading = useRef<HTMLHeadingElement>(null)
  const current = useRef(false)
  const siteName = name.trim() || (storeFirst ? type : "Your website")
  const docs = useMemo(() => {
    const value = template ? marketSite(template, siteName) : starter(type, siteName)
    applyStyle(value.site.data, style)
    return value
  }, [type, siteName, style, template])
  const base = useMemo(
    () => (template ? marketSite(template, siteName).site.data : starter(type, siteName).site.data),
    [type, siteName, template],
  )
  const url = existing?.website?.replace(/^https?:\/\//i, "") || (slug || "your-site") + suffix
  useEffect(() => {
    if (location.hostname === "localhost") host(".localhost:" + location.port)
  }, [])
  useEffect(() => {
    if (step > 0) heading.current?.focus({ preventScroll: true })
    heading.current?.parentElement?.scrollTo(0, 0)
  }, [step])
  function move(next: number) {
    back(next < position)
    go(next)
    warn("")
  }
  async function submit() {
    if (current.current) return
    if (step === 0 && !name.trim()) return warn("Enter a website name.")
    if (position < order.length - 1) return move(position + 1)
    current.current = true
    warn("")
    busy(existing ? "Preparing your workspace" : "Creating your website")
    try {
      if (existing) {
        if (!(await existing.start(type, style)))
          throw Error("Setup failed. Check your connection and try again.")
        return
      }
      const payload = new FormData()
      for (const [k, v] of Object.entries({
        title: name.trim(),
        subdomain: slug,
        url: (location.hostname === "localhost" ? "http://" : "https://") + slug + suffix,
        type: template ? "community" : type.toLowerCase(),
        mode: "builder",
        starter: template ? preferred! : type,
        ...style,
      })) {
        if (v) payload.set(k, v)
      }
      const site = await createSite(payload)
      if (guide) void guide(false)
      busy("Opening " + studios[destination])
      router.replace(studioPath(site.id, destination))
    } catch (err) {
      current.current = false
      warn((err as Error).message || "Unable to create the website. Try a different address.")
      busy("")
    }
  }
  const tone = docs.site.data.accent
  return (
    <div className="setup" aria-busy={!!message} data-step={step}>
      <div className="setup-top">
        <header className="setup-header">
          <strong>
            <Globe /> <Ui text={existing ? "Set up website" : "New website"} />
          </strong>
          <ol>
            {order.map(
              (index, i) =>
                i >= first && (
                  <li
                    key={index}
                    aria-current={position === i ? "step" : undefined}
                    data-complete={position > i}
                  >
                    <button
                      type="button"
                      disabled={position <= i || !!message}
                      onClick={() => move(i)}
                    >
                      <i>{position > i ? <Check /> : i + 1 - first}</i>
                      <Ui text={["Details", "Template", "Style"][index]} />
                    </button>
                    {i < 2 && <ChevronRight />}
                  </li>
                ),
            )}
          </ol>
          <button disabled={!!message} type="button" aria-label="Close setup" onClick={close}>
            <X />
          </button>
          <div className="setup-progress">
            <span style={{ transform: "scaleX(" + (position + 1 - first) / (3 - first) + ")" }} />
          </div>
        </header>
        {guide && (
          <aside className="setup-hint" aria-live="polite">
            <strong>{position + 1}/3</strong>
            <span>
              {
                (el
                  ? [
                      "Δώσε όνομα, έλεγξε τη διεύθυνση και επίλεξε Σχεδίαση σελίδων για να ανοίξει ο καμβάς.",
                      "Διάλεξε ένα πρότυπο με τις σελίδες που χρειάζεσαι. Θα αλλάξεις κείμενα και εικόνες στον επεξεργαστή.",
                      "Δοκίμασε παλέτα και γραμματοσειρά. Με Δημιουργία ιστοτόπου αποθηκεύεις ιδιωτικό προσχέδιο.",
                    ]
                  : [
                      "Name your site, check its address and choose Design pages to open the visual builder.",
                      "Pick a template with the pages you need. You can replace its text and images in the editor.",
                      "Try a palette and typeface. Create website saves a private draft without publishing.",
                    ])[step]
              }
            </span>
            <button type="button" disabled={!!message} onClick={() => void guide(true)}>
              {el ? "Παράλειψη" : "Skip"}
            </button>
          </aside>
        )}
      </div>
      {step === 1 ? (
        <TemplateStore
          selected={type}
          choose={choose}
          proceed={() => move(position + 1)}
          back={position > first ? () => move(position - 1) : undefined}
          brand={name.trim()}
          style={style}
        />
      ) : (
        <>
          <form
            className="pt-create"
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
          >
            <div className="setup-fields" key={step} data-back={reverse}>
              <h2 tabIndex={-1} ref={heading}>
                <Ui text={step === 0 ? "Name your website" : "Make it yours"} />
              </h2>
              <p>
                <Ui
                  text={
                    step === 0
                      ? "You can connect a custom domain later."
                      : "Choose the colors and typography for your site."
                  }
                />
              </p>
              {step === 0 ? (
                <>
                  <label>
                    <Ui text="Website name" />
                    <input
                      required
                      autoFocus
                      autoComplete="off"
                      maxLength={70}
                      value={name}
                      placeholder="Milos Studio"
                      onChange={(e) => {
                        title(e.target.value)
                        if (!manual.current) address(suggestedAddress(e.target.value))
                      }}
                    />
                  </label>
                  <label>
                    <Ui text="Site address" />
                    <div className="setup-address">
                      <input
                        required
                        autoCapitalize="none"
                        spellCheck={false}
                        minLength={3}
                        maxLength={40}
                        pattern="[a-z0-9][a-z0-9\-]{1,38}[a-z0-9]"
                        title="Use 3–40 letters, numbers or hyphens. Start and end with a letter or number."
                        value={slug}
                        placeholder="milos-studio"
                        onChange={(e) => {
                          manual.current = !!e.target.value
                          address(e.target.value.toLowerCase())
                        }}
                      />
                      <span>{suffix}</span>
                    </div>
                  </label>
                  <fieldset>
                    <legend>
                      <Ui text="Where would you like to start?" />
                    </legend>
                    <div className="setup-destinations">
                      {destinations.map(({ id, icon: Icon, label }) => (
                        <button
                          type="button"
                          key={id}
                          onClick={() => target(id)}
                          aria-pressed={destination === id}
                        >
                          <Icon />
                          <Ui text={label} />
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              ) : (
                <>
                  <fieldset>
                    <legend>
                      <Ui text="Color palette" />
                    </legend>
                    <div className="setup-palettes">
                      {(Object.keys(palettes) as (keyof typeof palettes)[]).map((k) => {
                        const p = palettes[k] || base
                        return (
                          <button
                            type="button"
                            key={k}
                            aria-label={k + " palette"}
                            title={k}
                            aria-pressed={style.palette === k}
                            onClick={() => customize({ palette: k, typeface: style.typeface })}
                          >
                            {[p.ink, p.paper, p.accent].map((v, i) => (
                              <span key={i} style={{ background: v }} />
                            ))}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                  <label className="setup-accent">
                    <Ui text="Accent color" />
                    <span>
                      {tone.toUpperCase()}
                      <input
                        type="color"
                        value={tone}
                        onChange={(e) => customize({ ...style, accent: e.target.value })}
                      />
                      <Palette />
                    </span>
                  </label>
                  <fieldset>
                    <legend>
                      <Ui text="Typography" />
                    </legend>
                    <div className="setup-type">
                      {(Object.keys(typefaces) as (keyof typeof typefaces)[]).map((k) => (
                        <button
                          type="button"
                          key={k}
                          aria-pressed={k === style.typeface}
                          onClick={() => customize({ ...style, typeface: k })}
                        >
                          <b style={{ fontFamily: (typefaces[k] || base).heading }}>
                            <Ui text="Aa" />
                          </b>
                          {k}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <p className="setup-note">
                    <Ui text="Your website stays private until you publish it." />
                  </p>
                </>
              )}
              {error && <p role="alert">{error}</p>}
            </div>
            <footer>
              {position > first && (
                <button type="button" onClick={() => move(position - 1)} disabled={!!message}>
                  <ArrowLeft />
                  <Ui text="Back" />
                </button>
              )}
              <button className="pt-primary" disabled={!!message}>
                <span role="status">
                  <Ui
                    text={
                      message ||
                      (step === 2 ? (existing ? "Start editing" : "Create website") : "Continue")
                    }
                  />
                </span>
                <ArrowRight />
              </button>
            </footer>
          </form>
          <SitePreview
            phone={phone}
            device={device}
            key={type}
            docs={docs}
            slug={url}
            type={type}
            step={step}
          />
        </>
      )}
    </div>
  )
}
