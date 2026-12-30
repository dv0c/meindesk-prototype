import { sitePanels, sitePanelKeys, sitePanelPath } from "./sitePanels"
import { websiteSettings } from "./websiteSettings"
import { z } from "zod"
import { cmsCreateLinks, cmsPanels, studios, studioPath, type StudioName } from "./studios"

const id = z.number().int().nonnegative()
export const nextStep = z.discriminatedUnion("op", [
  z.object({ op: z.literal("navigate"), section: z.string().max(80) }),
  z.object({ op: z.literal("click"), id }),
  z.object({ op: z.literal("fill"), id, value: z.string().max(16000) }),
  z.object({ op: z.literal("select"), id, value: z.string().max(500) }),
  z.object({ op: z.literal("more") }),
  z.object({ op: z.literal("wait") }),
  z.object({ op: z.literal("manual"), message: z.string().min(1).max(900) }),
  z.object({ op: z.literal("done"), message: z.string().min(1).max(3000) }),
])
export function routes(siteId?: string) {
  const map: Record<string, string> = {
    Home: "/dashboard",
    Notifications: "/dashboard?notifications=1",
    Websites: "/dashboard?websites=1",
    Marketplace: "/dashboard/marketplace",
    Account: "/dashboard/account",
    "Website access": "/dashboard/account?tab=Access",
    "API docs": "/prototype/docs",
    Tutorials: "/dashboard/account?tab=Tutorials",
    "Developer settings": "/dashboard/account?tab=Developer",
    Security: "/dashboard/account?tab=Security",
  }
  if (siteId && /^[a-f0-9]{24}$/i.test(siteId)) {
    const base = "/dashboard/" + siteId
    Object.assign(map, {
      Overview: base,
      ...Object.fromEntries(sitePanelKeys.map(key => [sitePanels[key], sitePanelPath(siteId,key)])),
      Analytics: base + "?panel=analytics",
      ...Object.fromEntries(websiteSettings(siteId).map(({key,href})=>[key,href])),
    })
    for (const panel of ["Preview", "Publish", "Links", "Settings"])
      map[panel + " panel"] = base + "?panel=" + panel.toLowerCase()
    for (const {label, href} of cmsCreateLinks(siteId)) map[label] = href
    for (const panel of Object.values(cmsPanels))
      map[panel] = studioPath(siteId, "cms") + "?panel=" + panel
    for (const key of Object.keys(studios) as StudioName[]) map[studios[key]] = studioPath(siteId, key)
  }
  return map
}
const routeAliases: Record<string, string> = {
  "notification center": "Notifications", "ειδοποιησεις": "Notifications", "team permissions": "Team",
  "νεα συλλογη": "New collection", "συλλογες": "Collections",
  "page settings": "Settings panel", "seo & sharing": "SEO", "write keys": "Connections", "api keys": "Connections", "api playground": "Connections", "api console": "Connections", "sites api": "Connections", "api connections": "Connections", favicon: "SEO", sitemap: "SEO", robots: "SEO", "search console":"SEO",
  performance: "Page speed", pagespeed: "Page speed", ssl: "Website security", "site security": "Website security", "plan details": "Hosting plan",
  "site health": "Overview", "υγεια ιστοτοπου": "Overview",
  "website dashboard": "Overview", "site overview": "Overview", "document saves": "Overview",
  domains: "Domains", analytics: "Analytics", settings: "Settings", team: "Team",
  domain: "Domains", "domain settings": "Domains", "manage domains": "Domains",
  "website settings": "Settings", "team access": "Team", "manage my team": "Team",
  "website analytics": "Analytics", stats: "Analytics", "account settings": "Account",
  "preview links": "Links panel", preview: "Preview panel", "publish panel": "Publish panel", "revert changes": "Publish panel", "αναιρεση αλλαγων": "Publish panel", "review changes": "Publish panel", "ελεγχος αλλαγων": "Publish panel",
  "widget editor": "Widget Studio", widgets: "Widget Studio",
  editor: "Page Builder", "visual editor": "Page Builder", builder: "Page Builder",
  "find a template in marketplace": "Marketplace", "help me manage my team": "Team",
  "ρυθμισεις": "Settings", "ομαδα": "Team", "στατιστικα": "Analytics", "αρχικη": "Home",
  "προεπισκοπηση": "Preview panel", "σελιδες": "Pages", "ιστοτοποι": "Websites",
}

export function dashboardCommand(siteId: string | undefined, input: string) {
  const key = input.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[.!?]+$/, "").replace(/\s+/g, " ")
    .replace(/^(?:open|go to|show|take me to|ανοιξε|πηγαινε|anoikse|anoixe|pigene|pigaine) (?:(?:the|to|sto|sta|ta|το|στο|στην?|στα|τα|τις) )?/u, "")
  if (!key) return
  const map = routes(siteId)
  const label = Object.hasOwn(routeAliases, key) ? routeAliases[key] :
    Object.keys(map).find((name) => name.toLowerCase() === key)
  if (label) return { label, url: map[label] }
}

export function dashboardSuggestions(siteId: string | undefined, input: string) {
  const available = routes(siteId)
  const preferred = ["Websites", "Marketplace", "Analytics", "Domains", "Team", "Account", "Security", "Home"]
  const query = input.trim().toLowerCase().replace(/^open\s+/, "")
  return Array.from(new Set([...preferred, ...Object.keys(available)]))
    .filter((name) => Object.hasOwn(available, name))
    .map((name) => "Open " + name)
    .filter((label) => label.toLowerCase().includes(query))
    .slice(0, 5)
}

export function localPath(url: string, origin: string) {
  try {
    const u = new URL(url, origin)
    if (!/^https?:$/.test(u.protocol) || u.origin !== origin || u.username || u.password) return false
    return (
      /^\/dashboard(?:\/|$)/.test(u.pathname) ||
      /^\/prototype\/[a-f0-9]{24}\/(builder|cms|articles|widgets|theme|design|forms|store|developers)(\/|$)/i.test(
        u.pathname,
      )
    )
  } catch {
    return false
  }
}
const privateText =
  /pass(word|code)|secret|token|api[ _-]?key|credential|recovery|verification code|one.time|authenticator|card number|cvc|cvv|κωδικ|κλειδί/i
function clean(text: string) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\S+@\S+\.\S+/g, "[email]")
    .replace(/[\w-]{32,}/g, "[private]")
    .trim()
    .slice(0, 120)
}
function shown(el: HTMLElement) {
  return (
    !el.closest("[hidden],[inert],[aria-hidden=true],.agent-studio,.md-site,[data-agent-ignore]") &&
    el.getClientRects().length > 0 &&
    el.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false
  )
}
function describe(el: HTMLElement) {
  const tag = el.tagName.toLowerCase()
  const type = el.getAttribute("type")?.toLowerCase() || ""
  const input = tag === "input" || tag === "textarea" || tag === "select"
  const labelled = el
    .getAttribute("aria-labelledby")
    ?.split(/\s+/)
    .map((id) => el.ownerDocument.getElementById(id)?.innerText)
    .join(" ")
  const label =
    el.getAttribute("aria-label") ||
    labelled ||
    el.title ||
    el.getAttribute("placeholder") ||
    (el.isContentEditable
      ? "Rich editor (manual)"
      : input
        ? (el as HTMLInputElement).labels?.[0]?.innerText || el.getAttribute("name")
        : el.innerText) ||
    el.querySelector("svg")?.getAttribute("aria-label") ||
    ""
  const fingerprint = [
    label,
    el.id,
    el.getAttribute("name"),
    el.getAttribute("autocomplete"),
    el.closest("label")?.innerText,
  ].join(" ")
  if (
    privateText.test(fingerprint) ||
    /^(password|hidden|file)$/i.test(type) ||
    /cc-|one-time-code/i.test(fingerprint)
  )
    return
  if (el.matches(":disabled,[aria-disabled=true],.ac input[readonly]")) return
  const link = el.closest("a")
  if (link && (!localPath(link.href, location.origin) || link.hasAttribute("download"))) return
  const name = clean(label)
  if (!name) return
  const group =
    el.closest(".ws-theme [role=group],.ac-langs")?.getAttribute("aria-label") ||
    el.closest("tr,li,[role=row],article")?.querySelector("h2,h3,h4,strong,td,[role=heading]")
      ?.textContent || ""
  const options =
    tag === "select"
      ? Array.from((el as HTMLSelectElement).options)
          .filter((o) => !o.disabled)
          .map((o) => clean(o.text))
          .slice(0, 80)
      : undefined
  return {
    name,
    group: privateText.test(group) ? "" : clean(group),
    kind: el.getAttribute("role") || type || tag,
    options,
    state:
      el.getAttribute("aria-pressed") ??
      el.getAttribute("aria-expanded") ??
      (tag === "summary" ? el.parentElement?.hasAttribute("open") : undefined) ??
      el.getAttribute("aria-checked") ??
      (type === "checkbox" || type === "radio" ? (el as HTMLInputElement).checked : undefined),
  }
}
// Keep comparison data local. The provider only receives the UI projection below.
function trackControl(el: HTMLElement) {
  const value = () => (el.matches("input,textarea,select") ? (el as HTMLInputElement).value : undefined)
  const original = value()
  return () => value() === original
}
export function inspectDashboard(doc: Document, offset = 0) {
  if (!/^\/dashboard(?:\/|$)/.test(doc.location.pathname) || doc !== document)
    throw Error("Open a signed-in dashboard page to continue.")
  const path = doc.location.pathname
  const site = path.match(/^\/(?:dashboard|prototype)\/([a-f0-9]{24})(?:\/|$)/i)?.[1]
  const root = doc.querySelector<HTMLElement>("dialog:modal") || doc.body
  const headings = Array.from(
    root.querySelectorAll<HTMLElement>("h1,h2,h3,[role=status],[role=alert],[data-sonner-toast]"),
  )
    .filter(shown)
    .filter(
      (e) =>
        !privateText.test(e.innerText) &&
        !e.querySelector("input,textarea,select,[contenteditable=true]"),
    )
    .map((e) => clean(e.innerText))
    .filter((s) => s && !privateText.test(s))
    .slice(0, 25)
  const controls = Array.from(
    root.querySelectorAll<HTMLElement>(
      "button,a[href],input,textarea,select,summary,[role=button],[role=combobox],[role=checkbox],[role=switch],[role=tab],[role=option],[role=menuitem],[role=menuitemradio],[contenteditable=true]",
    ),
  )
    .filter(shown)
    .flatMap((el) => {
      const info = describe(el)
      return info ? [{ el, info, href: el.closest("a")?.href, unchanged: trackControl(el) }] : []
    })
  const routeMap = routes(site)
  const query = new URL(doc.URL).searchParams
  const panel = ["panel", "tab", "websites"]
    .map((k) => query.get(k))
    .filter((v) => v && /^[a-z0-9 ]{1,24}$/i.test(v))
  const visible = controls.slice(offset, offset + 200)
  let size = 0
  const batch = []
  for (const item of visible) {
    size += JSON.stringify(item.info).length
    if (size > 85000) break
    batch.push(item)
  }
  const ui = {
    path,
    panel,
    headings,
    offset,
    more: offset + batch.length < controls.length,
    controls: batch.map(({ info }, id) => ({ id, ...info })),
  }
  return { doc, url: doc.URL, controls: batch, ui, routeMap, site }
}

export function prepare(
  snapshot: ReturnType<typeof inspectDashboard>,
  step: Extract<z.infer<typeof nextStep>, { id: number }>,
  navigate: (url: string) => void,
) {
  const target = snapshot.controls[step.id]
  if (!target || step.id >= snapshot.ui.controls.length) throw Error("Control no longer available.")
  const { el, info, href } = target
  function verify() {
    if (
      snapshot.doc.URL !== snapshot.url ||
      !el.isConnected ||
      !target.unchanged() ||
      document !== snapshot.doc ||
      !shown(el) ||
      JSON.stringify(describe(el)) !== JSON.stringify(info) ||
      el.closest("a")?.href !== href
    )
      throw Error("The control changed. Run the request again.")
  }
  verify()
  const label = [info.group, info.name].filter(Boolean).join(" · ")
  const action = step.op === "click" ? label : label + " → " + step.value
  const navigation = step.op === "click" && !!href && el.tagName === "A" && !el.closest("form")
  return {
    el,
    action,
    navigation,
    execute() {
      verify()
      if (step.op === "click") {
        if (navigation) {
          navigate(href!)
          return
        }
        if (el.tagName === "A") throw Error("Use the link manually.")
        if (
          el.hasAttribute("aria-haspopup") &&
          el.hasAttribute("data-state") &&
          ["menu", "listbox"].includes(el.getAttribute("aria-haspopup") || "")
        ) {
          const win = el.ownerDocument.defaultView!
          el.dispatchEvent(
            new win.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
          )
        } else el.click()
        return
      }
      const win = el.ownerDocument.defaultView!
      el.focus()
      if (step.op === "select") {
        if (!(el instanceof win.HTMLSelectElement)) throw Error("Open the dropdown first.")
        const option = Array.from(el.options).find((o) => !o.disabled && clean(o.text) === step.value)
        if (!option) throw Error("That option is unavailable.")
        el.value = option.value
      } else if (el instanceof win.HTMLInputElement || el instanceof win.HTMLTextAreaElement) {
        if (
          el.readOnly ||
          (el instanceof win.HTMLInputElement &&
            !/^(text|search|email|number|tel|date|datetime-local|url|time|range|color)$/.test(el.type))
        )
          throw Error("Complete this field manually.")
        const setter = Object.getOwnPropertyDescriptor(
          el instanceof win.HTMLInputElement
            ? win.HTMLInputElement.prototype
            : win.HTMLTextAreaElement.prototype,
          "value",
        )?.set
        if (!setter) throw Error("This field requires manual entry.")
        setter.call(el, step.value)
      } else throw Error("Complete this editor manually.")
      el.dispatchEvent(new win.Event("input", { bubbles: true }))
      el.dispatchEvent(new win.Event("change", { bubbles: true }))
      el.blur()
    },
  }
}
