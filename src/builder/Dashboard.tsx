"use client"
import { TrafficCard, TrafficSummary, useTraffic } from "./TrafficCard"
import { SiteIcon } from "./SiteIcon"
import * as Popover from "@radix-ui/react-popover"
import { Promotions } from "./Promotions"
import { BuilderTour } from "./BuilderTour"
import { recordTour } from "./tourClient"
import { Ui, useText, usePreferences } from "@/builder/Preferences"

import { WorkspaceSelect } from "@/builder/WorkspaceSelect"
import { type Invitations } from "./TeamAccess"
import React, { useEffect, useState } from "react"
import {
  Mail,
  CircleHelp,
  Ellipsis,
  ChevronDown,
  Eye,
  Link2,
  Copy,
  ChevronLeft,
  ShieldCheck,
  Gauge,
  Activity,
  ShoppingBag,
  Users,
  Brush,
  PanelsTopLeft,
  PenLine,
  Globe,
  ChevronRight,
  MousePointer2,
  Plus,
  ExternalLink,
  ArrowRight,
  Database,
  Blocks,
  Settings,
  Trash2,
} from "lucide-react"
import { useSearchParams } from "next/navigation"
import { cmsCreateLinks, cmsPanels, studioPath, type StudioName } from "./studios"
import { WorkspaceFrame } from "./WorkspaceFrame"
import { ActionMenu } from "./ActionMenu"
import { WebsiteDeletionDialog } from "@/components/Settings/DeleteSite"
import WebsiteSetup from "./WebsiteSetup"
import "./dashboard.css"
import { toast } from "sonner"
import "./overview.css"
type Site = {
  favicon?: string
  id: string
  title: string
  domain: string
  url: string | null
  owner: boolean
  role: import("./teamRoles").TeamRole
  status: string
}
type Props = {
  invitations: Invitations
  sites: Site[]
  developer: boolean
  email?: string | null
  name: string
  domains?: { total: number; active: number }
  cover?: string
  active?: string
  documents: {
    id: string
    kind: "article" | "page" | "collection" | "item"
    collection?: string
    title: string
    path: string
    status: string
  }[]
  days?: number[]
  usage?: { plan: string; used: number; limit: number }
  stats: number[]
  edits: number
  recent?: { title: string; site: string; id: string; kind: string }
}

export default function Dashboard({
  invitations,
  sites,
  name,
  email,
  developer,
  active,
  cover,
  domains = { total: 0, active: 0 },
  stats,
  days = [],
  usage,
  edits,
  recent,
  documents,
}: Props) {
  const t = useText()
  const traffic = useTraffic(active)
  const review = domains.active < domains.total || !!(usage && usage.used >= usage.limit)
  const query = useSearchParams()
  const list = query.has("websites")
  const [q, search] = useState(""),
    [hour, time] = useState(12)
  const modal = React.useRef<HTMLDialogElement>(null)
  const [deleting, setDeleting] = useState<Site>()
  const [creating, create] = useState(false)
  const [tour, setTour] = useState<number | null>(null)
  const [replay, restart] = useState(0)
  const { lang, dark } = usePreferences()
  const guided = tour !== null && tour >= 0 && !active && !list
  function endGuide(skipped: boolean) {
    setTour(-1)
    return recordTour("dashboard", tour ?? 0, skipped ? "skipped" : "completed", lang === "el")
  }
  function close() {
    create(false)
    modal.current?.close()
    if (query.has("new")) window.history.replaceState(null, "", "/dashboard")
  }
  useEffect(() => {
    time(new Date().getHours())
    if (query.has("new")) create(true)
  }, [query])
  React.useLayoutEffect(() => {
    if (creating) modal.current?.showModal()
  }, [creating])
  const site = sites.find((x) => x.id === active) || sites.find((x) => x.id === recent?.site) || sites[0]

  const go = (k: StudioName, id = "") => (site ? studioPath(site.id, k, id) : "/dashboard?new=1")
  const resume =
    recent && ["page", "article", "item", "product", "widget", "template"].includes(recent.kind)
      ? recent
      : undefined
  const launch = resume
    ? go(
        resume.kind === "article"
          ? "articles"
          : resume.kind === "widget"
            ? "widgets"
            : resume.kind === "template"
              ? "theme"
              : "builder",
        resume.id,
      )
    : go("builder")
  const [scope, setScope] = useState("All")
  const [content, setContent] = useState("all")
  const visibleDocs = documents.filter((d) => content === "all" || d.kind === content)
  const add = (
    <button data-new-site className="pt-primary" onClick={() => create(true)}>
      <Plus />
      <Ui text="Add website" />
    </button>
  )
  const results = sites.filter(
    (x) =>
      (scope === "All" || x.status === scope) &&
      [x.domain, x.url, x.title].join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  )
  return (
    <WorkspaceFrame
      account={{ name, email, sites }}
      site={site}
      documents={documents}
      section={active ? "overview" : list ? "websites" : "home"}
    >
      <div className="pt">
        {active && site ? (
          <>
            <div className="pt-heading">
              <h1>
                <Ui text="Dashboard" />
              </h1>
              <div className="ov-buttons">
                <a className="pt-action" href={"/dashboard/" + site.id + "?panel=analytics"}>
                  <Activity />
                  <Ui text="Analytics" />
                </a>
                <a className="pt-action" href={"/dashboard/" + site.id + "/projects/settings"}>
                  <Settings />
                  <Ui text="Settings" />
                </a>
              </div>
            </div>
            <div className="site-overview">
              <div className="site-main">
                <section className="pt-card pt-overview">
                  <div className="ov-intro">
                    <div className="ov-logo">
                      <SiteIcon src={site.favicon} size={36}>
                        <Globe />
                      </SiteIcon>
                    </div>
                    <div>
                      <h2>
                        {site.status === "Published" && site.url ? (
                          <a href={site.url} target="_blank" rel="noopener noreferrer">
                            {site.url.replace(/^https?:\/\//, "")}
                          </a>
                        ) : (
                          site.title
                        )}
                      </h2>
                    </div>
                    <span className="ws-status" data-status={site.status}>
                      {t(site.status)}
                    </span>
                    <div className="ov-buttons">
                      {(site.owner || site.status !== "Set up") && (
                        <Popover.Root>
                          <Popover.Trigger
                            className="ov-more"
                            aria-label={t("More actions")}
                            title={t("More actions")}
                          >
                            <Ellipsis />
                          </Popover.Trigger>
                          <Popover.Portal>
                            <Popover.Content
                              data-mode={dark ? "dark" : "light"}
                              className="ov-more-menu"
                              sideOffset={6}
                              collisionPadding={10}
                              aria-label={t("More actions")}
                            >
                              {site.status !== "Set up" && (
                                <a href={"/dashboard/" + site.id + "?panel=preview"}>
                                  <Eye />
                                  {t("Preview")}
                                </a>
                              )}
                              {site.owner && (
                                <a href={"/dashboard/" + site.id + "?panel=links"}>
                                  <Link2 />
                                  {t("Preview links")}
                                </a>
                              )}
                              {site.status === "Published" && site.url && (
                                <a href={site.url} target="_blank" rel="noopener">
                                  <ExternalLink />
                                  {t("View website")}
                                </a>
                              )}
                            </Popover.Content>
                          </Popover.Portal>
                        </Popover.Root>
                      )}
                      {site.owner && edits > 0 && (
                        <a className="pt-primary" href={"/dashboard/" + site.id + "?panel=publish"}>
                          <Ui text="Publish" />
                        </a>
                      )}
                      <a
                        className={site.owner && edits > 0 ? "pt-action" : "pt-primary"}
                        href={site.role === "Reviewer" ? "/dashboard/" + site.id + "?panel=preview" :
                          site.role === "Writer" ? go("cms") + "?panel=Articles" : go("builder")}
                      >
                        <Ui text={site.role === "Reviewer" ? "Preview" : site.role === "Writer" ? "Articles" : "Edit website"} />
                      </a>
                    </div>
                  </div>
                  <div className="site-metrics" data-storage={!!usage}>
                    <TrafficSummary traffic={traffic} siteId={site.id} />
                    {usage && (
                      <a href={"/dashboard/" + site.id + "?panel=hosting"}>
                        <span>{t("Media storage")}</span>
                        <b>{Math.round((100 * usage.used) / usage.limit)}%</b>
                        <progress value={usage.used} max={usage.limit} aria-label={t("Media storage")} />
                      </a>
                    )}
                  </div>
                  <div className="pt-strip">
                    <a href={"/dashboard/" + site.id + "?panel=security"}>
                      <ShieldCheck />
                      {t(domains.total > domains.active ? "Review domain" : "Website security")}
                    </a>
                    <a href={"/dashboard/" + site.id + "?panel=performance"}>
                      <Gauge />
                      {t("Page speed")}
                    </a>
                    <span>
                      {edits
                        ? edits + " " + t(edits === 1 ? "unpublished change" : "unpublished changes")
                        : site.status === "Published"
                          ? t("All changes published")
                          : t("Choose a starting point in the Page Builder")}
                    </span>
                    {edits > 0 && site.owner && (
                      <a href={"/dashboard/" + site.id + "?panel=publish"}>
                        <Ui text="Review changes" /> <ChevronRight />
                      </a>
                    )}
                  </div>
                </section>
                <section className="pt-card ov-health">
                  <header>
                    {t("Site health")} {review && <span>{t("Action needed")}</span>}
                  </header>
                  <dl>
                    <div>
                      <dt>{t("Status")}</dt>
                      <dd>{t(site.status)}</dd>
                    </div>
                    <div>
                      <dt>{t("Custom domains")} · SSL</dt>
                      <dd>
                        {domains.total
                          ? domains.active + " / " + domains.total + " " + t("Verified")
                          : t("Not configured")}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Media storage")}</dt>
                      <dd>
                        {usage
                          ? Number((usage.used / 1e6).toFixed(2)) + " / " + usage.limit / 1e6 + " MB"
                          : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt>
                        {t("Published")} · {t("Website content")}
                      </dt>
                      <dd>{documents.filter((doc) => doc.status !== "Draft").length}</dd>
                    </div>
                    <div>
                      <dt>
                        {t("Document saves")} · {t("Last 7 days · UTC")}
                      </dt>
                      <dd>{days.reduce((a, b) => a + b, 0)}</dd>
                    </div>
                    <div>
                      <dt>{t("unpublished changes")}</dt>
                      <dd>{edits}</dd>
                    </div>
                  </dl>
                </section>
                <div className="site-tools pt-card">
                  {[
                    {
                      icon: PanelsTopLeft,
                      label: "Pages",
                      count: stats[0],
                      href: go("cms") + "?panel=Pages",
                    },
                    {
                      icon: PenLine,
                      label: "Articles",
                      count: stats[1],
                      href: go("cms") + "?panel=Articles",
                    },
                    {
                      icon: Database,
                      label: "Collections",
                      count: stats[2],
                      href: go("cms") + "?panel=Collections",
                    },
                    { icon: Blocks, label: "Widgets", count: stats[4], href: go("widgets") },
                  ].map(({ icon: Icon, label, count, href }) => (
                    <a key={t(label)} href={href}>
                      <span>
                        <Icon />
                        {t(label)}
                        <ChevronRight />
                      </span>
                      <b>{count}</b>
                      <small>
                        {label === "Collections"
                          ? stats[3] + " " + t("entries")
                          : label === "Widgets"
                            ? t("Reusable blocks")
                            : documents.filter(
                                (d) =>
                                  d.kind === (label === "Pages" ? "page" : "article") &&
                                  d.status !== "Draft",
                              ).length +
                              " " +
                              t("live")}
                      </small>
                    </a>
                  ))}
                </div>
                <TrafficCard traffic={traffic} siteId={site.id} />
                <section className="pt-content">
                  <details className="ov-summary" open>
                    <summary aria-label={t("Website content")}>
                      <strong>{t("Website content")}</strong>
                      <span className="ov-counts">
                        {["Published", "Changes", "Draft"].map((status) => (
                          <span key={status} data-state={status}>
                            {t(status)} <b>{documents.filter((doc) => doc.status === status).length}</b>
                          </span>
                        ))}
                      </span>
                      <ChevronDown />
                    </summary>
                    <div className="pt-heading ov-cms-tools">
                      <WorkspaceSelect
                        label="Filter website content"
                        value={content}
                        change={setContent}
                        options={{ all: "All content", ...cmsPanels, item: "Entries" }}
                      />
                      <div className="ov-cms-create">
                        {cmsCreateLinks(site.id).map(({ label, href }) => (
                          <a key={label} href={href}>
                            <Plus />
                            {t(label)}
                          </a>
                        ))}
                      </div>
                    </div>
                    <div className="pt-card">
                      {!visibleDocs.length && (
                        <p className="pt-none">
                          <Ui text="No content yet." />
                        </p>
                      )}
                      {visibleDocs.map((doc) => {
                        const write = doc.kind === "article"
                        const collection = doc.kind === "collection"
                        const panel = doc.kind === "item" ? doc.collection : cmsPanels[doc.kind]
                        const cms = go("cms") + "?panel=" + encodeURIComponent(panel || "Collections")
                        const Icon = write ? PenLine : doc.kind === "page" ? PanelsTopLeft : Database
                        const href = collection
                          ? go("cms") + "?panel=" + encodeURIComponent(doc.id)
                          : doc.kind === "item"
                            ? cms + "&edit=" + encodeURIComponent(doc.id)
                            : go(write ? "articles" : "builder", doc.id)
                        return (
                          <div key={doc.id}>
                            <div className="pt-doc">
                              <Icon />
                              <span>
                                {doc.title}
                                <small>{doc.path}</small>
                                {developer && (
                                  <small>
                                    <Ui text="ID ·" /> {doc.id}
                                  </small>
                                )}
                              </span>
                            </div>
                            <span>
                              {t(
                                {
                                  article: "Article",
                                  page: "Page",
                                  collection: "Collection",
                                  item: "Entry",
                                }[doc.kind],
                              )}
                            </span>
                            <span className="ws-status" data-status={doc.status}>
                              {t(doc.status)}
                            </span>
                            <div className="pt-row-actions">
                              <a className="pt-action" href={href}>
                                {t(
                                  collection
                                    ? "Entries"
                                    : doc.kind === "item"
                                      ? "Edit"
                                      : write
                                        ? "Write"
                                        : "Design",
                                )}{" "}
                                <ChevronRight />
                              </a>
                              <a
                                className="pt-doc-settings"
                                aria-label={
                                  (doc.kind === "item" ? "Design " : "Edit details for ") + doc.title
                                }
                                title={doc.kind === "item" ? "Design" : "Edit details"}
                                href={
                                  doc.kind === "item"
                                    ? go("builder", doc.id)
                                    : cms + "&edit=" + encodeURIComponent(doc.id)
                                }
                              >
                                {doc.kind === "item" ? <Brush /> : <Settings />}
                              </a>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </details>
                </section>
              </div>
              <aside className="pt-card site-details" aria-label={t("Website settings")}>
                <a
                  className="site-cover"
                  href={
                    site.status === "Set up" ? go("builder") : "/dashboard/" + site.id + "?panel=preview"
                  }
                >
                  <SiteIcon src={site.favicon} size={44}>
                    <Globe />
                  </SiteIcon>
                  {cover && (
                    <img
                      key={cover}
                      src={cover}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.hidden = true
                      }}
                    />
                  )}
                  <span>
                    <Eye />
                    {t(site.status === "Set up" ? "Edit website" : "Preview")}
                  </span>
                </a>
                <div className="site-address">
                  <span>
                    <Ui text="Address" />
                  </span>
                  <strong>{site.url?.replace(/^https?:\/\//, "") || site.domain}</strong>
                  <button
                    aria-label={t("Copy website address")}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(site.url || site.domain)
                        toast.success("Website address copied")
                      } catch {
                        toast.error("Could not copy address")
                      }
                    }}
                  >
                    <Copy />
                  </button>
                  <a href={basePath(site.id) + "domains"}>
                    <Ui text="Manage domains" /> <ChevronRight />
                  </a>
                </div>
                <dl>
                  {usage && (
                    <div>
                      <dt>{t("Plan")}</dt>
                      <dd>{usage.plan}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{t("Access")}</dt>
                    <dd>{t(site.owner ? "Owner" : site.role)}</dd>
                  </div>
                </dl>
                <div className="site-links">
                  <a href={basePath(site.id) + "team"}>
                    <Users />
                    <Ui text="Team access" />
                    <ChevronRight />
                  </a>
                  <a href={go("theme")}>
                    <Brush />
                    <Ui text="Templates" />
                    <ChevronRight />
                  </a>
                  {site.owner && (
                    <a href={go("store")}>
                      <ShoppingBag />
                      <Ui text="Products" /> <strong>{stats[5]}</strong>
                      <ChevronRight />
                    </a>
                  )}
                  <a href={basePath(site.id) + "api"}>
                    <Database />
                    <Ui text="Connections" />
                    <ChevronRight />
                  </a>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <>
            <div className="pt-heading">
              <h1>
                {list
                  ? t("Websites")
                  : t(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening") +
                    (name.trim() ? ", " + name.trim().split(/\s+/)[0] : "") +
                    "!"}
              </h1>
              {!list && (
                <>
                  <BuilderTour
                    key={replay}
                    area="dashboard"
                    local={false}
                    owner={!!site?.owner}
                    existing={!!site}
                    step={tour}
                    setStep={setTour}
                    paused={creating || !!deleting || query.has("new")}
                    setup={() => create(true)}
                  />
                  <button
                    className="pt-guide"
                    title={t("Guided tour")}
                    aria-label={t("Guided tour")}
                    onClick={() => {
                      restart((n) => n + 1)
                      setTour(0)
                    }}
                  >
                    <CircleHelp />
                  </button>
                </>
              )}
              {(site || list) && add}
            </div>
            {!!invitations.length && (
              <button className="nc-summary" onClick={() => window.dispatchEvent(new Event("open-notifications"))}>
                <Mail size={17} />
                <span><Ui text="Website invitations" /> · {invitations.length}</span>
                <strong>{invitations[0].site.title}</strong>
                <ArrowRight size={16} />
              </button>
            )}
            {!list && (
              <>
                <section className="pt-resume">
                  <div>
                    <div className="pt-context">
                      <SiteIcon src={site?.favicon}>
                        {resume?.kind === "article" ? <PenLine /> : <PanelsTopLeft />}
                      </SiteIcon>
                      {t(site ? "Continue where you left off" : "Welcome to Prototype")}
                    </div>
                    <h2>{site ? resume?.title || site.title : t("Create your first website")}</h2>
                    {site ? (
                      <p>
                        <span>{resume ? site.title : site.url || site.domain}</span>
                        <span className="ws-status" data-status={site.status}>
                          {t(site.status)}
                        </span>
                      </p>
                    ) : (
                      <p>
                        <Ui text="Pick a template and make it your own in the Page Builder." />
                      </p>
                    )}
                    {site ? (
                      <a className="pt-black" href={launch}>
                        {t(resume?.kind === "article" ? "Continue writing" : "Open editor")}
                        <ArrowRight />
                      </a>
                    ) : (
                      <button data-new-site className="pt-black" onClick={() => create(true)}>
                        <Ui text="Get started" /> <ArrowRight />
                      </button>
                    )}
                  </div>
                  <div className="pt-art" aria-hidden="true">
                    <div className="pt-window">
                      <div>
                        <i />
                        <i />
                        <i />
                      </div>
                      <img src="/assets/prototype/summit.svg" alt="" />
                      <strong>{site?.title || t("Your website")}</strong>
                    </div>
                    <MousePointer2 />
                  </div>
                </section>
              </>
            )}
            {!!sites.length && (
              <section className="pt-card pt-list">
                <div className="pt-heading">
                  <h2>
                    <Ui text="Websites" /> <small>{results.length}</small>
                  </h2>
                  <div className="pt-filter">
                    <input
                      type="search"
                      aria-label="Search websites"
                      placeholder={t("Search by name or domain")}
                      value={q}
                      onChange={(e) => search(e.target.value)}
                    />
                    <WorkspaceSelect
                      label="Filter websites"
                      value={scope}
                      change={setScope}
                      options={{
                        All: "All statuses",
                        Published: "Published",
                        Draft: "Draft",
                        "Set up": "Set up",
                      }}
                    />
                  </div>
                </div>
                <div className="pt-line">
                  <b>
                    <Ui text="Website" />
                  </b>
                  <b>
                    <Ui text="Access" />
                  </b>
                  <b>
                    <Ui text="Status" />
                  </b>
                  <b>
                    <Ui text="Actions" />
                  </b>
                </div>
                {results.map((s) => (
                  <div key={s.id} className="pt-line">
                    <div className="pt-identity">
                      <span
                        className="pt-monogram"
                        aria-hidden="true"
                        data-tint={s.id.charCodeAt(s.id.length - 1) % 4}
                      >
                        <SiteIcon src={s.favicon} size={24}>
                          {s.title.slice(0, 1).toUpperCase()}
                        </SiteIcon>
                      </span>
                      <div>
                        <strong>{s.title}</strong>
                        <p>{s.url?.replace(/^https?:\/\//, "") || s.domain}</p>
                      </div>
                    </div>
                    <span>{t(s.owner ? "Owner" : s.role)}</span>
                    <span className="ws-status" data-status={s.status}>
                      {t(s.status)}
                    </span>
                    <div className="pt-row-actions">
                      <a className="pt-action" href={"/dashboard/" + s.id}>
                        <Ui text="Manage" /> <ChevronRight />
                      </a>
                      <ActionMenu label={"Actions for " + s.title}>
                        <a href={"/dashboard/" + s.id + "?panel=analytics"}>
                          <Activity />
                          <Ui text="Analytics" />
                        </a>
                        <a href={"/dashboard/" + s.id + "/projects/settings"}>
                          <Settings />
                          <Ui text="Website settings" />
                        </a>
                        {s.status === "Published" && s.url && (
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink />
                            <Ui text="View website" />
                          </a>
                        )}
                        {s.owner && (
                          <>
                            <hr />
                            <button className="destructive" onClick={() => setDeleting(s)}>
                              <Trash2 />
                              <Ui text="Delete website" />
                            </button>
                          </>
                        )}
                      </ActionMenu>
                    </div>
                  </div>
                ))}
                {!results.length && (
                  <p>
                    <Ui text="No matching websites." />{" "}
                    <button
                      onClick={() => {
                        setScope("All")
                        search("")
                      }}
                    >
                      <Ui text="Clear filters" />
                    </button>
                  </p>
                )}
              </section>
            )}
            {!list && <Promotions />}
            {!list && <Recommendations site={site} create={() => create(true)} />}
          </>
        )}
        {deleting && (
          <WebsiteDeletionDialog
            siteId={deleting.id}
            title={deleting.title}
            close={() => setDeleting(undefined)}
          />
        )}
        {creating && (
          <dialog
            className="pt-shade"
            aria-label="New website"
            ref={modal}
            onCancel={(e) => {
              if (modal.current?.querySelector('[aria-busy="true"]')) e.preventDefault()
              else close()
            }}
          >
            <WebsiteSetup
              close={close}
              preferred={query.get("template") || undefined}
              storeFirst={query.has("templates")}
              guide={guided ? endGuide : undefined}
            />
          </dialog>
        )}
      </div>
    </WorkspaceFrame>
  )
}

function basePath(id: string) {
  return "/dashboard/" + id + "/projects/settings/"
}

function Recommendations({ site, create }: { site?: Site; create: () => void }) {
  const t = useText()
  const ref = React.useRef<HTMLDivElement>(null)
  const cards = site
    ? [
        {
          title: "Give your site a consistent look with shared colors and fonts.",
          action: "Design system",
          href: studioPath(site.id, "design"),
          Icon: Brush,
        },
        {
          title: "Turn your next story into a published blog post.",
          action: "Open articles",
          href: studioPath(site.id, "cms") + "?panel=Articles",
          Icon: PenLine,
        },
        ...(site.owner
          ? [
              {
                title: "Build your catalog with physical or digital products.",
                action: "Manage store",
                href: studioPath(site.id, "store"),
                Icon: ShoppingBag,
              },
            ]
          : []),
        {
          title: "Choose how your pages appear in search results.",
          action: "Search settings",
          href: basePath(site.id) + "features",
          Icon: Globe,
        },
        {
          title: "Bring collaborators into your website workspace.",
          action: "View team",
          href: basePath(site.id) + "team",
          Icon: Users,
        },
      ]
    : [
        {
          title: "Start a website from a template you can customize.",
          action: "Create website",
          href: "",
          Icon: PanelsTopLeft,
        },
        {
          title: "Explore the canvas before starting a project.",
          action: "Try Page Builder",
          href: "/prototype/try/builder",
          Icon: Brush,
        },
        {
          title: "Practice writing and arranging article blocks.",
          action: "Try editor",
          href: "/prototype/try/articles",
          Icon: PenLine,
        },
      ]
  function move(dir: number) {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const step = (el.firstElementChild?.clientWidth ?? 0) + 16
    el.scrollTo({
      left:
        dir > 0 && el.scrollLeft >= max - 2
          ? 0
          : dir < 0 && el.scrollLeft < 2
            ? max
            : el.scrollLeft + dir * step,
    })
  }
  return (
    <section className="ov-reco" aria-label="Recommended for you">
      <div>
        <h2>
          <Ui text="Recommended for you" />
        </h2>
        <b>{cards.length}</b>
        <button aria-label="Previous recommendation" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Next recommendation" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div ref={ref}>
        {cards.map(({ title, action, href, Icon }) => (
          <article key={action}>
            <h3>{t(title)}</h3>
            {href ? <a href={href}>{t(action)}</a> : <button onClick={create}>{t(action)}</button>}
            <div aria-hidden>
              <Icon />
              <MousePointer2 />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
