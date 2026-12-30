import { memberRole } from "./teamRoles"
import { ready } from "@/lib/site-domains"
import { sitePanelKeys } from "./sitePanels"
import { SiteServices } from "./SiteServices"
import { WorkspaceFrame } from "./WorkspaceFrame"
import { receivedInvitations } from "@/lib/actions/team-actions"
import { appearance, imageUrl } from "./siteSeo"
import { publishedSiteUrl } from "@/builder/workspaceAccount"
import { getAuthSession } from "@/lib/auth"
import { db } from "@/lib/db"
import { notFound, redirect } from "next/navigation"
import { mediaUsage } from "./mediaStore"
import { DashboardPanel } from "./DashboardPanel"
import Dashboard from "./Dashboard"
import { DashboardPublish } from "./DashboardPublish"
import PreviewLinks from "./PreviewLinks"
import DashboardPreview from "./DashboardPreview"
import { materialize, workspace } from "./repository"
import { type Kind, pathOf } from "./model"
export default async function DashboardServer({
  id,
  panel,
  create,
  templates,
}: {
  panel?: string
  id?: string
  create?: boolean
  templates?: boolean
}) {
  const session = await getAuthSession()
  if (!session?.user?.id)
    redirect(
      id
        ? "/login?callbackUrl=" + encodeURIComponent("/dashboard/" + id)
        : create
          ? "/login?callbackUrl=" +
            encodeURIComponent(templates ? "/dashboard?new=1&templates=1" : "/dashboard?new=1")
          : "/login",
    )
  const userId = session.user.id
  const sites = await db.site.findMany({
    where: { OR: [{ userId }, { members: { some: { id: userId } } }] },
    select: { id: true, title: true, subdomain: true, url: true, userId: true, memberRoles: true, settings: true },
    orderBy: { createdAt: "desc" },
  })
  if (id && !sites.some((s) => s.id === id)) notFound()
  if (id && panel === "links") {
    const site = sites.find((s) => s.id === id && s.userId === userId)
    if (!site) notFound()
    return <PreviewLinks key={id} siteId={id} title={site.title} />
  }
  if (id && panel === "preview") {
    const initial = await workspace(id)
    if (!initial?.docs.home || !initial.docs.site) redirect("/dashboard/" + id)
    return (
      <DashboardPreview
        siteId={id}
        docs={initial.docs}
        share={
          sites.some((s) => s.id === id && s.userId === userId)
            ? { generation: initial.generation }
            : undefined
        }
        canPublish={sites.some((s) => s.id === id && s.userId === userId)}
      />
    )
  }
  if (id && panel === "publish") {
    const site = sites.find((s) => s.id === id && s.userId === userId)
    if (!site) notFound()
    const initial = await workspace(id)
    if (!initial?.docs.site) redirect("/dashboard/" + id)
    // Load only live revisions that differ from the draft, pinned to the reviewed generation.
    const changed = Object.fromEntries(
      Object.entries(initial.live).filter(([key, rev]) => initial.draft[key] !== rev),
    )
    const previous = Object.keys(changed).length ? await materialize(id, changed) : {}
    const options = sites.map(s => ({
      id: s.id, title: s.title, owner: s.userId === userId, favicon: appearance(s.settings).favicon,
    }))
    const selected = options.find(s => s.id === id)!
    return (
      <WorkspaceFrame
        section="publish"
        site={selected}
        account={{ name: session.user.name || session.user.email || "Account", email: session.user.email, sites: options }}
      >
        <DashboardPublish
          key={id + ":" + initial.generation}
          siteId={id}
          initial={initial}
          previous={previous}
          favicon={selected.favicon}
          website={publishedSiteUrl(site)}
        />
      </WorkspaceFrame>
    )
  }
  if (id && (panel === "analytics" || panel === "settings")) {
    const initial = await workspace(id)
    if (!initial?.docs.site)
      redirect(
        "/dashboard/" + id + "/projects/" + (panel === "settings" ? "settings" : "website/analytics"),
      )
    return (
      <DashboardPanel
        key={id}
        siteId={id}
        panel={panel}
        initial={initial}
        owner={sites.some((s) => s.id === id && s.userId === userId)}
      />
    )
  }
  const states = await db.studioWorkspace.findMany({
    where: { siteId: { in: sites.map((s) => s.id) } },
    select: { siteId: true, release: true, draft: true },
  })
  const projects = sites.map((s) => {
    const state = states.find((w) => w.siteId === s.id)
    return {
      id: s.id,
      title: s.title,
      favicon: appearance(s.settings).favicon,
      domain: s.subdomain || s.title,
      url: publishedSiteUrl(s),
      owner: s.userId === userId,
      role: memberRole(s.memberRoles, userId),
      status: state?.release ? "Published" : state ? "Draft" : "Set up",
    }
  })
  const selected = projects.find((project) => project.id === id)
  const section = sitePanelKeys.find((key) => key === panel)
  if (selected && section) {
    const ownerId = sites.find((site) => site.id === selected.id)!.userId
    const where = ownerId ? { siteId: selected.id, ownerId } : null
    const [usage, bindings, events, members] = await Promise.all([
      section === "hosting" ? mediaUsage(selected.id) : undefined,
      section === "security" && where ? db.domainBinding.findMany({ where, orderBy: { host: "asc" } }) : [],
      section === "security" && selected.owner && where
        ? db.domainEvent.findMany({
            where,
            orderBy: { at: "desc" },
            take: 12,
            select: { host: true, message: true, at: true },
          })
        : [],
      section === "security" && selected.owner
        ? db.site.findUnique({
            where: { id: selected.id },
            select: { _count: { select: { members: true } } },
          })
        : null,
    ])
    return (
      <WorkspaceFrame
        section={section}
        site={selected}
        account={{
          name: session.user.name || session.user.email || "Account",
          email: session.user.email,
          sites: projects,
        }}
      >
        <SiteServices
          key={selected.id + section}
          section={section}
          site={selected}
          usage={usage}
          members={members?._count.members}
          domains={bindings.map((row) => ({
            host: row.host,
            active: ready(row),
            dns: row.address,
            verified: row.txt,
            expires: row.certificateEnd?.toISOString(),
            checked: row.checkedAt?.toISOString(),
          }))}
          events={events.map((row) => ({ ...row, at: row.at.toISOString() }))}
        />
      </WorkspaceFrame>
    )
  }
  const recent = await db.studioVersion.findFirst({
    where: {
      siteId: { in: id ? [id] : projects.map((p) => p.id) },
      author: userId,
      kind: "document",
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, siteId: true, snapshot: true },
  })
  const today = Math.floor(Date.now() / 86400000)
  const owner = sites.find((site) => site.id === id)?.userId
  const [w, usage, activity, domains] = id
    ? await Promise.all([
        workspace(id),
        mediaUsage(id),
        db.studioVersion.findMany({
          where: {
            siteId: id,
            kind: "document",
            createdAt: { gte: new Date((today - 6) * 86400000) },
          },
          select: { createdAt: true },
        }),
        owner ? db.domainBinding.findMany({ where: { siteId: id, ownerId: owner } }) : [],
      ])
    : ([null, undefined, [], []] as const)
  const days = Array<number>(7).fill(0)
  for (const entry of activity) {
    const index = Math.floor(entry.createdAt.getTime() / 86400000) - today + 6
    if (index >= 0 && index < 7) days[index]++
  }
  const docs = Object.values(w?.docs || {})
  const count = (kind: Kind) => docs.filter((x) => x.kind === kind).length
  const stats = [
    count("page"),
    count("article"),
    count("collection"),
    count("item"),
    count("widget"),
    count("product"),
  ]
  const last = recent?.snapshot as unknown as { id: string; kind: Kind; title: string } | undefined
  const map = states.find((s) => s.siteId === recent?.siteId)?.draft as Record<string, string> | undefined
  const page = last && map?.[last.id] === recent?.id ? last : undefined
  return (
    <Dashboard
      key={id}
      domains={{ total: domains.length, active: domains.filter(ready).length }}
      invitations={id ? [] : await receivedInvitations()}
      developer={!!session.user.developerMode}
      email={session.user.email}
      name={session.user.name || session.user.email || "Account"}
      sites={projects}
      active={id}
      cover={
        imageUrl(w?.docs.home?.data.social) ||
        imageUrl(w?.docs.home?.data.cover) ||
        appearance(sites.find((site) => site.id === id)?.settings).social
      }
      stats={stats}
      usage={usage}
      days={days}
      edits={
        w
          ? [...new Set([...Object.keys(w.draft), ...Object.keys(w.live)])].filter(
              (k) => w.live[k] !== w.draft[k],
            ).length
          : 0
      }
      documents={
        w
          ? docs.flatMap((d) =>
              d.kind === "page" || d.kind === "article" || d.kind === "collection" || d.kind === "item"
                ? [
                    {
                      id: d.id,
                      kind: d.kind,
                      title: d.title,
                      path: pathOf(d, w.docs),
                      collection: d.kind === "item" ? d.data.collection : undefined,
                      status: w.live[d.id]
                        ? w.live[d.id] === w.draft[d.id]
                          ? "Published"
                          : "Changes"
                        : "Draft",
                    },
                  ]
                : [],
            )
          : []
      }
      recent={
        page && recent
          ? { ...{ id: page.id, title: page.title, kind: page.kind }, site: recent.siteId }
          : undefined
      }
    />
  )
}
