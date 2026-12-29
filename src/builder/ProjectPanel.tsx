import {trackingCatalog} from "./trackingCatalog"
import { ExportScripts } from "./ExportScripts"
import { DomainsSettings } from "@/components/Settings/DomainsSettings"
import { WebhookSettings } from "@/components/Settings/WebhookSettings"
import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  SlidersHorizontal,
  Blocks,
  Bot,
  Zap,
  Clock,
  ChartNoAxesColumn,
  FormInput,
  CreditCard,
  Code,
  Globe,
  Copy,
  PanelTop,
  Link,
  Shield,
  File,
  Home,
  GitBranch,
  Play,
  ChevronDown,
  BookOpen,
} from "lucide-react"
import { projectDetails } from "./projectDetails"
import { appearanceChanges, persistAppearance, useAppearanceSync } from "@/components/Settings/appearanceSync"
import { BucketButton } from "./MediaBucket"
import { PrototypeLogo } from "./PrototypeLogo"
import { fileSize } from "./media"
import { pathOf, type Dict, type Library } from "./model"
import { transitions } from "./motion"
import { studioPath } from "./studios"
import { layerCatalog } from "./trackingCatalog"
import { ProjectAnalytics } from "./ProjectAnalytics"
import "./project-panel.css"

const site = {
  General: SlidersHorizontal,
  Skills: BookOpen,
  Connectors: Blocks,
  Automations: Bot,
  Performance: Zap,
  Versions: Clock,
  Usage: ChartNoAxesColumn,
  Forms: FormInput,
  Plans: CreditCard,
  Code,
}
const hosting = {
  Domains: Globe,
  "Multi-site": Copy,
  Headers: PanelTop,
  Redirects: Link,
  Firewall: Shield,
  Files: File,
}
const unsupported: Dict = {
  Skills: "Agent skills",
  "Multi-site": "Serving other sites under this domain",
  Headers: "Custom HTTP headers",
  Redirects: "Custom redirects",
  Firewall: "Location-based access rules",
  Files: "Serving files at fixed URLs",
}
function Row({ name, hint, children }: { name: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="pp-row">
      <div>
        {name}
        {hint && <p>{hint}</p>}
      </div>
      {children}
    </div>
  )
}
function Toggle({
  name,
  on,
  toggle,
  disabled,
}: {
  name: string
  on: boolean
  toggle: () => void
  disabled?: boolean
}) {
  return (
    <button
      role="switch"
      aria-label={name}
      aria-checked={on}
      disabled={disabled}
      onClick={toggle}
    />
  )
}
type Details = Awaited<ReturnType<typeof projectDetails>>
type Props = {
  dashboard?: boolean
  layerTest?: string
  renameProject: (title: string) => void
  siteId: string
  docs: Library
  change: (f: (next: Library) => void, id: string) => void
  panel: string
  showPanel: (name: string) => void
  status: string
  owner: boolean
  back: string
  live: Dict
  historyDialog?: () => void
  preview?: () => void
  publish?: () => void
}
export function ProjectPanel({
  dashboard,
  layerTest,
  renameProject,
  siteId,
  docs,
  change,
  panel,
  showPanel,
  status,
  owner,
  back,
  live,
  historyDialog,
  preview,
  publish,
}: Props) {
  const demo = siteId === "try",
    analytics = panel === "analytics",
    base = back + "/projects/settings"
  const [pageFilter, filterPages] = useState("")
  const [sections, toggleSections] = useState(false)
  const [tab, go] = useState("General"),
    [menu, expand] = useState(false),
    [busy, wait] = useState(false),
    [message, notify] = useState("")
  const [saved, remember] = useState<Details>(),
    [draft, set] = useState<Details>()
  const pages = Object.values(docs).filter((d) => d.kind === "page")
  const matchingPages = pages.filter(p => (p.title+" "+pathOf(p,docs)).toLowerCase().includes(pageFilter.trim().toLowerCase()))
  const page = pages.find((d) => "page:" + d.id === tab)
  const doc = page || docs.site
  const data = doc.data
  const patch = (key: string, value: string) =>
    change((next) => {
      next[doc.id].data[key] = value
    }, doc.id)
  useAppearanceSync(analytics ? "" : siteId, ({ indexable, favicon, social }) => {
    if (!saved) return
    const fresh = { indexable, favicon, social }
    set(current => current && ({ ...current, ...fresh, ...appearanceChanges(saved, current) }))
    remember({ ...saved, ...fresh })
  })
  const editable = demo || draft?.owner
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft)
  useEffect(() => {
    if (demo) return
    let active = true
    projectDetails(siteId)
      .then((d) => {
        if (active) {
          remember(d)
          set(d)
        }
      })
      .catch(() => {
        if (active) notify("Could not load website settings. Reopen to retry.")
      })
    return () => {
      active = false
    }
  }, [demo, siteId])
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", leave)
    return () => window.removeEventListener("beforeunload", leave)
  }, [dirty])
  function exit(callback: () => void) {
    if (!busy && (!dirty || confirm("Discard unsaved website settings?"))) callback()
  }
  async function save() {
    if (!draft || !saved || busy) return
    wait(true)
    notify("")
    let next = saved
    try {
      const { title, description, indexable, favicon, social } = draft
      if (title !== saved.title || description !== saved.description) {
        const response = await fetch("/api/team/" + siteId, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: title.trim(), description }),
        })
        if (!response.ok) throw Error()
        next = { ...next, title: title.trim(), description }
        renameProject(next.title)
        remember(next)
      }
      if (indexable !== saved.indexable || favicon !== saved.favicon || social !== saved.social) {
        const result = await persistAppearance(siteId, appearanceChanges(saved, draft))
        if (!result) throw Error()
        next = { ...next, indexable: result.indexable, favicon: result.favicon, social: result.social }
      }
      remember(next)
      set(next)
      notify("Website settings saved")
    } catch {
      notify("Some changes could not be saved. Check the fields and retry.")
    } finally {
      wait(false)
    }
  }
  function update(changes: Partial<Details>) {
    if (draft) {
      set({ ...draft, ...changes })
      notify("")
    }
  }
  function nav(name: string, Icon: typeof Home, label = name, tag = "") {
    if ((name === "Versions" && !historyDialog) || (dashboard && unsupported[name])) return null
    return (
      <button
        key={name}
        aria-pressed={tab === name}
        onClick={() => (name === "Versions" && historyDialog ? exit(historyDialog) : go(name))}
      >
        <Icon />
        {label}
        {tag && <small>{tag}</small>}
      </button>
    )
  }
  const field = (key: string, label: string, multi = false) => {
    const Input = multi ? "textarea" : "input"
    return (
      <label className={multi ? "pp-wide" : ""}>
        {label}
        <Input value={data[key] || ""} onChange={(e) => patch(key, e.target.value)} />
      </label>
    )
  }
  const tools = (name: string, description: string, path: string) => (
    <Row name={name} hint={description}>
      {!demo && <a href={path}>Open ↗</a>}
    </Row>
  )
  const title = page?.title || tab
  return createPortal(
    <div
      className={dashboard ? "pp-shell pp-dashboard" : "pp-shell"}
      data-sections={sections}
      onClick={dashboard ? e => {
        if ((e.target as HTMLElement).closest("aside button, main, header")) toggleSections(false)
      } : undefined}
      tabIndex={-1}
      onContextMenu={(e) => e.stopPropagation()}
      onClickCapture={(e) => {
        if (
          (e.target as HTMLElement).closest("a") &&
          dirty &&
          !confirm("Discard unsaved website settings?")
        )
          e.preventDefault()
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === "Escape") menu ? expand(false) : exit(() => showPanel(""))
      }}
    >
      <header>
        <button aria-expanded={menu} onClick={() => expand(!menu)}>
          <PrototypeLogo compact />
          {analytics ? "Analytics" : "Settings"}
          <ChevronDown />
        </button>
        {menu && (
          <nav>
            {(dashboard ? ["Settings","Analytics"] : ["Canvas", "Settings", "Analytics"]).map((x) => (
              <button
                key={x}
                onClick={() => {
                  expand(false)
                  if (x === "Canvas") exit(() => showPanel(""))
                  else if (dashboard) exit(() => showPanel(x.toLowerCase()))
                  else showPanel(x.toLowerCase())
                }}
              >
                {x}
              </button>
            ))}
            {!dashboard && <a href={back}>Dashboard</a>}
            {dashboard && <a href={base}>Website settings</a>}
          </nav>
        )}
        <span>
          {saved?.title || docs.site.title} ·{" "}
          <small>
            <GitBranch /> main
          </small>
        </span>
        <div>
          {dashboard ? <>
            {status && <span role="status">{status}</span>}
            <button onClick={()=>exit(()=>showPanel(""))}>← Dashboard</button>
          </> : <small>{status}</small>}
          {preview && <button aria-label="Preview" disabled={dashboard && (busy || dirty)} onClick={() => exit(preview)}>
            <Play />
          </button>}
          {publish && owner && !demo && (
            <button className="pp-primary" disabled={dashboard && (busy || dirty)} title={dashboard && dirty ? "Save settings before publishing" : undefined} onClick={() => exit(publish)}>
              Publish
            </button>
          )}
        </div>
      </header>
      {dashboard && <button className="pp-sections" aria-expanded={sections}
        onClick={() => toggleSections(!sections)}>
        {analytics ? "Reports, funnels & A/B tests" : title} <ChevronDown />
      </button>}
      {analytics ? (
        draft?.analyticsConnected === false ? (
          <main>
            <h2>Connect Analytics</h2>
            <a href={back + "/projects/website/analytics"}>Verify connection in Dashboard</a>
          </main>
        ) : (
          <ProjectAnalytics layerTest={layerTest} layers={layerCatalog(docs)} siteId={siteId} tracking={trackingCatalog(docs)} pages={pages.map(p=>pathOf(p,docs)).filter(Boolean)} />
        )
      ) : (
        <>
          <aside>
            {dashboard && <a className="pp-back-settings" href={base}>← Website settings</a>}
            <h4>Site</h4>
            {Object.entries(site).map(([name, icon]) => nav(name, icon))}
            <h4>Hosting</h4>
            {Object.entries(hosting).map(([name, icon]) => nav(name, icon))}
            <h4>Pages · {matchingPages.length}</h4>
            <input className="pp-page-filter" type="search" aria-label="Filter pages" placeholder="Filter pages" value={pageFilter} onChange={e=>filterPages(e.target.value)}/>
            {!matchingPages.length && <p role="status">No pages found</p>}
            {matchingPages.map((p) =>
              nav(
                "page:" + p.id,
                p.id === "home" ? Home : File,
                p.id === "home" ? "Home" : pathOf(p, docs) || p.title,
                live[p.id] ? "" : "Draft",
              ),
            )}
          </aside>
          <main key={tab}>
            <article>
              {tab !== "Code" && !unsupported[tab] && (
                <h2>
                  {title}
                  {tab === "General" && dirty && (
                    <button
                      className="pp-primary"
                      disabled={busy || !draft?.title.trim()}
                      onClick={save}
                    >
                      {busy ? "Saving…" : "Save"}
                    </button>
                  )}
                </h2>
              )}
              {tab === "General" && (
                <>
                  {message && <p role="status">{message}</p>}
                  {demo && <p>Local draft · Saved in this browser</p>}
                  <h3>Metadata</h3>
                  <section className="pp-grid">
                    <label>
                      Title
                      <input
                        maxLength={70}
                        disabled={!editable || busy}
                        value={demo ? doc.title : (draft?.title ?? "")}
                        onChange={(e) => {
                          const title = e.target.value
                          if (demo)
                            change((next) => {
                              next.site.title = title
                            }, "site")
                          else update({ title })
                        }}
                      />
                    </label>
                    {field("language", "Language")}
                    {field("tabletBelow", "Tablet below (px, default 1200)")}
                    {field("phoneBelow", "Phone below (px, default 810)")}
                    <label className="pp-wide">
                      Description
                      <textarea
                        maxLength={500}
                        disabled={!editable || busy}
                        value={demo ? data.description || "" : (draft?.description ?? "")}
                        onChange={(e) =>
                          demo
                            ? patch("description", e.target.value)
                            : update({ description: e.target.value })
                        }
                      />
                    </label>
                  </section>
                  <h3>Settings</h3>
                  <section>
                    {Object.entries({
                      reduceMotion: [
                        "Accessibility",
                        "Disable movement animations when visitors prefer reduced motion.",
                      ],
                      preserveQuery: [
                        "Navigation",
                        "Keep URL parameters when navigating between site pages.",
                      ],
                      rtl: [
                        "Layout direction",
                        "Use right-to-left layout for languages such as Arabic and Hebrew.",
                      ],
                    }).map(([key, [name, hint]]) => (
                      <Row key={key} name={name} hint={hint}>
                        <Toggle
                          name={name}
                          on={data[key] === "yes"}
                          toggle={() => patch(key, data[key] === "yes" ? "" : "yes")}
                        />
                      </Row>
                    ))}
                    {draft && (
                      <Row name="Search indexing" hint="Allow search engines to index the website.">
                        <Toggle
                          name="Search indexing"
                          on={draft.indexable}
                          disabled={!editable || busy}
                          toggle={() => update({ indexable: !draft.indexable })}
                        />
                      </Row>
                    )}
                  </section>
                  <p>
                    Language, layout and motion changes are saved as drafts. Publish to apply them.
                  </p>
                  {!demo && <section>{tools("SEO & sharing","Title format, Google verification, robots.txt and sitemap.", "/dashboard/"+siteId+"/projects/settings/features")}</section>}
                  <h3>Images</h3>
                  <section>
                    {(["favicon", "social"] as const).map((key) => (
                      <Row
                        key={key}
                        name={key === "favicon" ? "Favicon" : "Social preview"}
                        hint={key === "favicon" ? "64 × 64 pixels" : "1200 × 630 pixels"}
                      >
                        <div className="pp-image">
                          {!(demo ? data[key] : draft?.[key]) &&
                            (key === "favicon" ? (
                              <div className="pp-tabs">
                                {["Light", "Dark"].map((x) => (
                                  <div key={x}>
                                    <span>
                                      <PrototypeLogo compact />
                                    </span>
                                    {x}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="pp-social">Social preview</div>
                            ))}
                          {(demo ? data[key] : draft?.[key]) && (
                            <img alt={key} src={demo ? data[key] : draft?.[key]} />
                          )}
                          <input
                            aria-label={key + " URL"}
                            placeholder="Image URL"
                            disabled={!editable || busy}
                            value={(demo ? data[key] : draft?.[key]) || ""}
                            onChange={(e) =>
                              demo ? patch(key, e.target.value) : update({ [key]: e.target.value })
                            }
                          />
                          {!demo && editable && !busy && (
                            <BucketButton
                              url={"/api/team/" + siteId + "/studio"}
                              kind="image"
                              choose={([a]) => update({ [key]: a.src })}
                            >
                              Upload
                            </BucketButton>
                          )}
                        </div>
                      </Row>
                    ))}
                  </section>
                  <h3>Analytics</h3>
                  <section>
                    <Row
                      name="Website analytics"
                      hint="View traffic and engagement for this project."
                    >
                      <button onClick={() => showPanel("analytics")}>Overview</button>
                    </Row>
                    {tools("API keys", "Manage access for external tools.", base + "/api")}
                  </section>
                  {!demo && (
                    <>
                      <h3>Website management</h3>
                      <section>
                        {tools("Dashboard settings", "Manage website details and ownership.", base)}
                      </section>
                    </>
                  )}
                </>
              )}
              {page && (
                <>
                  <h3>Metadata</h3>
                  <section className="pp-grid">
                    {field("seo", "Page title")}
                    {field("social", "Share image URL")}
                    {field("description", "Description", true)}
                  </section>
                  <h3>Settings</h3>
                  <section>
                    <Row name="Allow search indexing" hint={pathOf(page, docs)}>
                      <Toggle
                        name="Allow search indexing"
                        on={data.noindex !== "yes"}
                        toggle={() => patch("noindex", data.noindex === "yes" ? "" : "yes")}
                      />
                    </Row>
                  </section>
                </>
              )}
              {tab === "Performance" && (
                <section>
                  <Row name="Page transitions" hint="Choose None to disable default transitions.">
                    <select
                      value={data.pageCut || ""}
                      onChange={(e) => patch("pageCut", e.target.value)}
                    >
                      <option value="">Automatic</option>
                      {Object.keys(transitions).map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </Row>
                </section>
              )}
              {tab === "Domains" && draft && (
                <div className="pp-integrated">
                  <DomainsSettings
                    site={draft.domain}
                    owner={draft.owner}
                    configured={draft.configured}
                  />
                </div>
              )}
              {tab === "Code" && (
                <ExportScripts
                  pages={pages}
                  value={data.exportScripts}
                  save={(v) => patch("exportScripts", v)}
                />
              )}
              {tab === "Forms" && (
                <section>
                  {tools(
                    "Form Builder",
                    "Manage forms and submissions.",
                    studioPath(siteId, "forms"),
                  )}
                </section>
              )}
              {["Usage", "Plans"].includes(tab) && (
                <section>
                  <Row name="Media Bucket" hint={draft?.plan || "Local preview"}>
                    {draft && (
                      <span>
                        {fileSize(draft.used)} of {fileSize(draft.limit)} · {draft.files} files
                      </span>
                    )}
                  </Row>
                  {draft && <progress value={draft.used} max={draft.limit} />}
                  <Row name="Pages">{pages.length}</Row>
                </section>
              )}
              {tab === "Connectors" && (
                <section>
                  {tools("API keys", "Connect external tools to this project.", base + "/api")}
                  {tools(
                    "Webhooks",
                    "Send project events to external services.",
                    base + "/webhooks",
                  )}
                </section>
              )}
              {tab === "Automations" &&
                draft &&
                (draft.owner ? (
                  <div className="pp-integrated">
                    <WebhookSettings siteId={siteId} />
                  </div>
                ) : (
                  <p>Only the website owner can manage webhooks.</p>
                ))}
              {unsupported[tab] && (
                <div className="pp-empty">
                  {title}
                  <p>{unsupported[tab]} is unavailable on this project.</p>
                  <button onClick={() => go("Plans")}>View plan</button>
                </div>
              )}
              {demo && ["Domains", "Automations", "Connectors", "Forms"].includes(tab) && (
                <p>Available in a dashboard project.</p>
              )}
            </article>
          </main>
        </>
      )}
    </div>,
    document.body,
  )
}
