import { receivedInvitations } from "@/lib/actions/team-actions"
import { publishedSiteUrl } from "@/builder/workspaceAccount"
import { getAuthSession } from "@/lib/auth"
import { db } from "@/lib/db"
import { notFound, redirect } from "next/navigation"
import { mediaUsage } from "./mediaStore"
import Dashboard from "./Dashboard"
import { workspace } from "./repository"
import { type Kind, pathOf } from "./model"
export default async function DashboardServer({
  id,
  create,
  templates,
}: {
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
    select: { id: true, title: true, subdomain: true, url: true, userId: true },
    orderBy: { createdAt: "desc" },
  })
  if (id && !sites.some((s) => s.id === id)) notFound()
  const states = await db.studioWorkspace.findMany({
    where: { siteId: { in: sites.map((s) => s.id) } },
    select: { siteId: true, release: true, draft: true },
  })
  const projects = sites.map((s) => {
    const state = states.find((w) => w.siteId === s.id)
    return {
      id: s.id,
      title: s.title,
      domain: s.subdomain || s.title,
      url: publishedSiteUrl(s),
      owner: s.userId === userId,
      status: state?.release ? "Published" : state ? "Draft" : "Set up",
    }
  })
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
  const [w, usage, activity] = id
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
      ])
    : ([null, undefined, []] as const)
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
  const map = states.find((s) => s.siteId === recent?.siteId)?.draft as
    Record<string, string> | undefined
  const page = last && map?.[last.id] === recent?.id ? last : undefined
  return (
    <Dashboard
      invitations={id ? [] : await receivedInvitations()}
      developer={!!session.user.developerMode}
      email={session.user.email}
      name={session.user.name || session.user.email || "Account"}
      sites={projects}
      active={id}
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
              d.kind === "page" || d.kind === "article"
                ? [
                    {
                      id: d.id,
                      kind: d.kind,
                      title: d.title,
                      path: pathOf(d, w.docs),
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
