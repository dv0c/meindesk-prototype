"use client"
import { sitePanels, sitePanelKeys, sitePanelPath, type SitePanel } from "./sitePanels"
import {websiteSettings} from "./websiteSettings"
import {SiteIcon} from "./SiteIcon"
import { NotificationCenter } from "./NotificationCenter"
import { DashboardAgent } from "./DashboardAgent"
import { WorkspaceSearch } from "./WorkspaceSearch"
import {Promotions} from "./Promotions"
import { Ui, useText, usePreferences, PreferenceControls } from "@/builder/Preferences"

import { PrototypeLogo } from "@/builder/PrototypeLogo"
import React, { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  ArrowUpRight,
  Blocks,
  Brush,
  ChevronDown,
  ChevronRight,
  Code2,
  Database,
  FileInput,
  Globe,
  GraduationCap,
  Home,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  PanelsTopLeft,
  PanelLeftClose,
  UserRound,
  ShieldCheck,
  Users,
  PanelLeft,
  PanelLeftOpen,
  PenLine,
  Search,
  ChartNoAxesColumn, Server, Gauge,
  Settings,
  Store,
  X,
} from "lucide-react"
import { studios, studioPath, type StudioName } from "./studios"
import "./workspace.css"
import "./preferences.css"

export const tools = {
  builder: PanelsTopLeft,
  articles: PenLine,
  cms: Database,
  widgets: Blocks,
  theme: LayoutTemplate,
  design: Brush,
  forms: FileInput,
  store: Store,
  developers: Code2,
}
export type SiteOption = { favicon?:string; id: string; title: string; owner: boolean }
export type WorkspaceAccount = { name: string; email?: string | null; sites: SiteOption[] }
type DocLink = { id: string; kind: string; title: string }
const panelIcons = { hosting: Server, performance: Gauge, security: ShieldCheck }
type Section = "publish" | SitePanel | StudioName | "marketplace" | "home" | "websites" | "profile" | "overview" | "settings"
const groups: { label: string; items: StudioName[] }[] = [
  { label: "Website", items: ["builder", "cms", "widgets", "theme", "design"] },
  { label: "Manage", items: ["forms", "store", "developers"] },
]

export function routeLink(e: React.MouseEvent<HTMLElement>) {
  if (
    e.defaultPrevented ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    e.button ||
    !(e.target instanceof Element)
  )
    return
  const a = e.target.closest("a")
  if (
    !a ||
    a.target ||
    a.hasAttribute("download") ||
    a.closest(".md-site") ||
    a.origin !== location.origin ||
    !/^\/(dashboard|prototype)(\/|$)/.test(a.pathname)
  )
    return
  e.preventDefault()
  return a.pathname + a.search + a.hash
}

export function WorkspaceFrame({
  account,
  site,
  section,
  actions,
  children,
  documents = [],
  managed = false,
  onLeave,
  busy = false,
}: {
  account: WorkspaceAccount
  site?: SiteOption
  section: Section
  actions?: React.ReactNode
  children: React.ReactNode
  documents?: DocLink[]
  managed?: boolean
  onLeave?: () => Promise<boolean>
  busy?: boolean
}) {
  const { lang, dark } = usePreferences()
  const t = useText()
  const [dialog, open] = useState<"search" | "account" | "switch" | "nav" | null>(null)
  const [inAgent,setInAgent]=useState(false)
  const [compact, collapse] = useState(false)
  React.useLayoutEffect(() => {
    try {
      setInAgent(window.parent!==window && window.name==="meindesk-agent-preview")
      collapse(localStorage.getItem("prototype:compact-nav") === "1")
    } catch {}
  }, [])
  function toggleNav() {
    collapse(!compact)
    try {
      localStorage.setItem("prototype:compact-nav", compact ? "0" : "1")
    } catch {}
  }

  const [pending, start] = useTransition()
  const router = useRouter()
  const overlay = useRef<HTMLDialogElement>(null)
  const base = site ? "/dashboard/" + site.id : "/dashboard"
  const global = section==="marketplace"||section === "profile" || section === "home" || section === "websites"
  const current = section === "articles" ? "cms" : section
  const label =
    current==="marketplace"?"Marketplace":current === "profile"
      ? "Account settings"
      : current === "home"
        ? "Home"
        : current === "websites"
          ? "Websites"
          : current === "overview"
            ? "Overview"
            : current === "settings"
              ? "Website settings"
              : ({...studios, ...sitePanels, publish:"Publish"})[current]
  useEffect(() => {
    document.title = [t(label), !global && site?.title, "Prototype"].filter(Boolean).join(" · ")
  }, [label, site?.title, global, t])
  const accountLinks = [
    {label:"Security", href:"/dashboard/account?tab=Security", icon:ShieldCheck, category:"Settings"},
    {label:"Developer settings", href:"/dashboard/account?tab=Developer", icon:Code2, category:"Settings"},
    {label:"Tutorials", href:"/dashboard/account?tab=Tutorials", icon:GraduationCap, category:"Settings"},
    {label:"Website access", href:"/dashboard/account?tab=Access", icon:Users, category:"Settings"},
  ]
  const choices = [
    ...accountLinks,
    {label:"Marketplace",href:"/dashboard/marketplace",icon:Store,kind:"Navigation"},
    { label: "Home", href: "/dashboard", icon: Home,kind:"Navigation" },
    { label: "Account settings", href: "/dashboard/account", icon: UserRound, category:"Settings" },
    { label: "Websites", href: "/dashboard?websites=1", icon: Globe,kind:"Navigation" },

    ...(site
      ? [
          ...groups
            .flatMap((g) => g.items)
            .filter((k) => k !== "store" || site.owner)
            .map((k) => ({
              label: k === "cms" ? "CMS Studio · Articles" : studios[k],
              href: studioPath(site.id, k),
              icon: tools[k],
            })),
          ...sitePanelKeys.map(key => ({label:sitePanels[key], href:sitePanelPath(site.id,key), icon:panelIcons[key]})),
          { label: "Analytics", href: base+"?panel=analytics", icon: ChartNoAxesColumn },
          {label:"Page settings",href:base+"?panel=settings",icon:PanelsTopLeft},
          ...websiteSettings(site.id).map(({title,key,href})=>({
            label:key==="Settings"?"Website settings":title,href,icon:Settings,category:"Settings",
          })),
          {
            label: "Pages",
            href: studioPath(site.id, "cms") + "?panel=Pages",
            icon: PanelsTopLeft,
          },

          {label: "Collections", href: studioPath(site.id, "cms") + "?panel=Collections", icon: Database},
          ...documents.filter(d => d.kind === "collection").map(d => ({
            label: d.title, category: "Collections", kind: d.kind, icon: Database,
            href: studioPath(site.id, "cms") + "?panel=" + encodeURIComponent(d.id),
          })),
          ...documents
            .filter((d) => ["page","article","template","widget"].includes(d.kind))
            .map((d) => ({
              label: d.title,
              category:"Content", kind:d.kind,
              href: studioPath(site.id, d.kind === "article" ? "articles" : d.kind==="widget"?"widgets":d.kind==="template"?"theme":"builder", d.id),
              icon: d.kind === "article" ? PenLine : d.kind==="widget"?Blocks:d.kind==="template"?LayoutTemplate:PanelsTopLeft,
            })),
        ]
      : []),
  ]
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector(
          ".nc-panel[open],.ms-dialog[open],.pt-shade[open],.act-confirm[open],[role=alertdialog]",
        )
      ) {
        e.preventDefault()
        open((prev) => (prev === "search" ? null : "search"))
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])
  useEffect(() => {
    if (dialog) {
      expand(false)
      overlay.current?.showModal()
      overlay.current?.querySelector("input")?.focus()
    } else {
      overlay.current?.close()

    }
  }, [dialog])
  function follow(e: React.MouseEvent<HTMLElement>) {
    if (e.target instanceof Element && e.target.closest("a")) {
      open(null)
      expand(false)
    }
    if (managed) return
    const path = routeLink(e)
    if (path) start(() => router.push(path))
  }
  const link = (k: Section | "analytics", path: string, name: string, Icon: typeof Home) => (
    <a
      key={k}
      aria-label={t(name)}
      title={
        compact || (!global && (k === "home" || k === "websites" || k === "marketplace" || k === "profile"))
          ? t(name)
          : undefined
      }
      href={path}
      aria-current={current === k ? "page" : undefined}
    >
      <Icon />
      <span>{t(name)}</span>
      {k === "builder" && <ArrowUpRight />}
    </a>
  )
  const shortcuts = documents
    .filter((d) =>
      current === "cms"
        ? d.kind === "article"
        : current === "widgets"
          ? d.kind === "widget"
          : current === "theme"
            ? d.kind === "template"
            : current === "overview" && d.kind === "page",
    )
    .slice(0, 4)
  const sidebar = useRef<HTMLElement>(null)
  React.useLayoutEffect(() => {
    const node=sidebar.current
    if(!node || !global) return
    const fit=()=>{
      if(!node.clientHeight) return
      node.removeAttribute("data-fit")
      for(const size of ["dense","compact","short","minimal","tiny"]){
        if(node.scrollHeight<=node.clientHeight) break
        node.dataset.fit=size
      }
    }
    const observer=new ResizeObserver(fit)
    observer.observe(node)
    const changes=new MutationObserver(fit)
    changes.observe(node,{childList:true,subtree:true,characterData:true})
    fit()
    return ()=>{observer.disconnect();changes.disconnect()}
  },[compact,section,dialog,global])
  const workspaceLinks = <>
        {link("home", "/dashboard", "Home", Home)}
        {link("websites", "/dashboard?websites=1", "Websites", Globe)}
        {link("marketplace","/dashboard/marketplace","Marketplace",Store)}
        {link("profile", "/dashboard/account", "Account settings", UserRound)}
  </>
  const nav = (mobile=false) => (
    <nav ref={mobile?undefined:sidebar} className="ws-nav" data-site-nav={!global || undefined} aria-label="Workspace">
      <button
        className="ws-minimize"
        onClick={toggleNav}
        aria-expanded={!compact}
        aria-label={t(compact ? "Expand sidebar" : "Collapse sidebar")}
        title={compact ? "Expand sidebar" : undefined}
      >
        <PanelLeftClose />
        <span>
          <Ui text={compact ? "Expand sidebar" : "Collapse sidebar"} />
        </span>
      </button>
      <div className="ws-rail">
        {!mobile && <div className="dash-agent-slot" data-agent-ignore />}
        {workspaceLinks}
      </div>
      <div className="ws-context">
        {global && current !== "profile" && account.sites.length > 0 && (
          <>
            <b>{t(current === "home" ? "Quick access" : "Your websites")}</b>
            {account.sites.slice(0, 3).map((s) => (
              <a
                key={s.id}
                href={"/dashboard/" + s.id}
                aria-label={s.title}
                title={compact ? s.title : undefined}
              >
                <i aria-hidden><SiteIcon src={s.favicon} size={16}>{s.title.slice(0, 1).toUpperCase()}</SiteIcon></i>
                <span>{s.title}</span>
              </a>
            ))}
            {account.sites.length>3 && <button className="ws-all-sites" onClick={()=>open("switch")} aria-label={t("Your websites")}><Globe/><span>{t("Your websites")} · {account.sites.length}</span></button>}
          </>
        )}
        {!global && site && (
          <>
            <div className="ws-rule" />
            {account.sites.length > 1 ? (
              <button
                className="ws-site"
                onClick={() => open("switch")}
                aria-label={"Switch website, " + site.title}
              >
                <SiteIcon src={site.favicon}><Globe /></SiteIcon>
                <strong>{site.title}</strong>
                <ChevronDown className="ws-site-chevron" />
              </button>
            ) : (
              <div className="ws-site">
                <SiteIcon src={site.favicon}><Globe /></SiteIcon>
                <strong>{site.title}</strong>
              </div>
            )}
            {link("overview", base, "Overview", LayoutDashboard)}
            {sitePanelKeys.map(key => link(key, sitePanelPath(site.id,key), sitePanels[key], panelIcons[key]))}
            {link("analytics", base + "?panel=analytics", "Analytics", ChartNoAxesColumn)}
            <div className="ws-rule" />
            {groups.map((g) => (
              <React.Fragment key={t(g.label)}>
                <b>{t(g.label)}</b>
                {g.items
                  .filter((k) => k !== "store" || site.owner)
                  .map((k) => link(k, studioPath(site.id, k), studios[k], tools[k]))}
              </React.Fragment>
            ))}
            {link("settings", base + "/projects/settings", "Website settings", Settings)}
            {shortcuts.length > 0 && (
              <div className="ws-shortcuts">
                <b>
                  {t(
                    current === "cms"
                      ? "Articles"
                      : current === "overview"
                        ? "Pages"
                        : current === "widgets"
                          ? "Widgets"
                          : "Templates",
                  )}
                </b>
                {shortcuts.map((doc) => {
                  const target =
                    doc.kind === "article"
                      ? "articles"
                      : doc.kind === "widget"
                        ? "widgets"
                        : doc.kind === "template"
                          ? "theme"
                          : "builder"
                  const Icon = tools[target]
                  return (
                    <a
                      key={doc.id}
                      aria-label={doc.title}
                      title={compact ? doc.title : undefined}
                      href={studioPath(site.id, target, doc.id)}
                    >
                      <Icon />
                      <span>{doc.title}</span>
                    </a>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
      <Promotions sidebar/>
    </nav>
  )
  const avatar = useRef<HTMLButtonElement>(null)
  const dropdown = useRef<HTMLDivElement>(null)
  const [expanded, expand] = useState(false)
  useEffect(() => {
    if (!expanded) return
    const dismiss = (e: Event) => {
      if (
        e.target instanceof Node &&
        !dropdown.current?.contains(e.target) &&
        !avatar.current?.contains(e.target)
      )
        expand(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        expand(false)
        avatar.current?.focus()
      }
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
      document.removeEventListener("keydown", escape)
    }
  }, [expanded])
  useEffect(() => {
    const mobile = matchMedia("(max-width: 680px)")
    const reset = () => {
      expand(false)
      open((d) => (d === "account" ? null : d))
    }
    mobile.addEventListener("change", reset)
    return () => mobile.removeEventListener("change", reset)
  }, [])
  const initial = account.name.slice(0, 1).toUpperCase()
  const accountPanel = (
    <div className="ws-account">
      <div className="ws-person">
        <span>{initial}</span>
        <div>
          <strong>{account.name}</strong>
          {account.email && account.email !== account.name && <small>{account.email}</small>}
        </div>
      </div>
      <a href="/dashboard?websites=1">
        <Globe />
        <Ui text="Websites" /> <small>{account.sites.length}</small>
      </a>
      <a href="/dashboard/account">
        <UserRound />
        <Ui text="Account information" />
      </a>
      {site && !global && (
        <a href={"/dashboard/" + site.id + "/projects/settings/team"}>
          <Users />
          <Ui text="Website access" />
        </a>
      )}
      <a href="/dashboard/account?tab=Security">
        <ShieldCheck />
        <Ui text="Security" />
      </a>
      <a href="/dashboard/account?tab=Developer">
        <Code2 />
        <Ui text="Developer settings" />
      </a>
      <PreferenceControls />
      <div className="ws-layout-choice">
        <PanelLeft />
        <Ui text="Sidebar" />
        <div>
          <button
            aria-pressed={!compact}
            aria-label="Full sidebar"
            onClick={() => compact && toggleNav()}
          >
            <PanelLeftOpen />
          </button>
          <button
            aria-pressed={compact}
            aria-label="Icons only"
            onClick={() => !compact && toggleNav()}
          >
            <PanelLeftClose />
          </button>
        </div>
      </div>
      <button
        onClick={async () => {
          if (!onLeave || (await onLeave())) void signOut({ callbackUrl: "/prototype" })
        }}
      >
        <LogOut /> <Ui text="Sign out" />
      </button>
    </div>
  )
  const mobileWorkspace = (
    <nav className="ws-mobile-workspace" aria-label={t("Navigation")}>
      <button className="wm-search" onClick={()=>open("search")}><Search/>{t("Quick search")}</button>
      <div>{workspaceLinks}</div>
      {account.sites.length > 0 && <div className="wm-sites">
        <button onClick={()=>open("switch")}>{t("Your websites")} · {account.sites.length}<ChevronRight/></button>
        {account.sites.slice(0,3).map(s=>
          <a key={s.id} href={"/dashboard/"+s.id}>
            <SiteIcon src={s.favicon} size={18}><Globe/></SiteIcon><span>{s.title}</span>
          </a>
        )}
      </div>}
      <div className="wm-links">
        {accountLinks.map(({href,icon:Icon,label})=><a key={href} href={href}><Icon/>{t(label)}</a>)}
      </div>
      <button className="wm-person" onClick={()=>open("account")} aria-label={t("Account")}>
        <i>{initial}</i><span>{account.name}</span><ChevronRight/>
      </button>
    </nav>
  )
  const results = [
    ...(dialog === "search" ? choices.map((item:{label:string;href:string;icon:typeof Globe;category?:string;kind?:string})=>({...item,alias:item.label,category:item.category || (item.icon===Settings?"Settings":"Tools"),label:item.category==="Content"?item.label:t(item.label)})) : []),
    ...account.sites.map((s) => ({ label: s.title, href: "/dashboard/" + s.id, icon: Globe, favicon: s.favicon, category: "Websites" })),
  ]
  return (
    <div
      className={global ? "ws ws-global" : "ws"}
      lang={lang}
      data-mode={dark ? "dark" : "light"}
      data-agent-preview={inAgent || undefined}
      data-compact={compact}
      onClick={follow}
      data-loading={busy || pending}
    >
      <header className="ws-head">
        <button
          aria-expanded={dialog === "nav"}
          className="ws-mobile"
          aria-label="Navigation"
          onClick={() => open("nav")}
        >
          <Menu />
        </button>
        <a href="/dashboard" className="ws-brand" aria-label="Prototype home">
          <PrototypeLogo />
        </a>
        <nav className="ws-trail" aria-label="Breadcrumb">
          {!global && site && (
            <>
              <span>{site.title}</span>
              <ChevronRight />
            </>
          )}
          <strong>{t(label)}</strong>
        </nav>
        {!global && (
          <button className="ws-search" onClick={() => open("search")} aria-label="Quick search">
            <Search />
            <strong>
              <Ui text="Search" />
            </strong>
            <kbd>
              <Ui text="⌘ K" />
            </kbd>
          </button>
        )}
        <NotificationCenter dark={dark} />
        <DashboardAgent name={account.name} siteId={site?.id} beforeLeave={onLeave} />
        {actions}
        <button
          className="ws-avatar"
          ref={avatar}
          aria-label="Account"
          aria-expanded={expanded || dialog === "account"}
          onClick={() =>
            matchMedia("(max-width: 680px)").matches ? open("account") : expand(!expanded)
          }
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && !matchMedia("(max-width:680px)").matches) {
              e.preventDefault()
              expand(true)
              requestAnimationFrame(() =>
                dropdown.current?.querySelector<HTMLElement>("a,button")?.focus(),
              )
            }
          }}
        >
          {initial}
        </button>
        {expanded && (
          <div className="ws-dropdown" ref={dropdown} aria-label="Account" role="group">
            {accountPanel}
          </div>
        )}
      </header>
      <div className="ws-body">
        {nav()}
        <main className="ws-main" key={section} aria-label={label}>
          {children}
        </main>
      </div>
      <dialog
        ref={overlay}
        className={dialog==="search"||dialog==="switch"?"ws-finder":"ws-pop ws-dialog-" + dialog}
        aria-label={dialog==="search"?t("Quick search"):dialog || undefined}
        onCancel={() => open(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) open(null)
        }}
      >
        {dialog==="search"||dialog==="switch"?(
          <WorkspaceSearch key={dialog} items={results} switching={dialog==="switch"} current={base} close={()=>open(null)}/>
        ):(
          <div>
            <div className="ws-pop-title">
              <strong>{t(dialog==="nav"?"Navigation":"Account")}</strong>
              <button aria-label="Close" onClick={()=>open(null)}><X/></button>
            </div>
            {dialog==="nav" ? (global ? mobileWorkspace : nav(true)) : dialog==="account" ? accountPanel : null}
          </div>
        )}
      </dialog>
    </div>
  )
}
