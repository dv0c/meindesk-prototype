import {marketSite,marketSchema} from "@/builder/marketTemplate"
import {visualDraft} from "@/builder/visualTemplate"
import { publishedSiteUrl } from "@/builder/workspaceAccount"
import { workspaceAccount } from "@/builder/workspaceAccount"
import Studio from "@/builder/Studio"
import { workspace } from "@/builder/repository"
import { getAuthSession } from "@/lib/auth"
import { requireSiteAccess } from "@/lib/security/route-auth"
import { db } from "@/lib/db"
import { notFound, redirect } from "next/navigation"
import { studioPath, studios, type StudioName } from "@/builder/studios"
type Props = {
  params: Promise<{ siteId: string; studio: StudioName; document?: string[] }>
  searchParams: Promise<{ panel?: string; preview?: string }>
}
export async function generateMetadata({ params }: Props) {
  return { title: studios[(await params).studio] || "Studio" }
}
export default async function Page({ params, searchParams }: Props) {
  const { siteId, studio, document } = await params
  const template = studio === "builder" && /^market-[a-f0-9-]{36}$/.test(siteId)
  if (
    !Object.hasOwn(studios, studio) ||
    (!template && !/^[a-f0-9]{24}$/i.test(siteId)) ||
    (document?.length || 0) > 1
  )
    notFound()
  const { panel, preview } = await searchParams
  const session = await getAuthSession()
  if (!session?.user?.id)
    redirect(
      "/login?callbackUrl=" +
        encodeURIComponent(
          studioPath(siteId, studio, document?.[0]) +
            (panel ? "?panel=" + encodeURIComponent(panel) : preview === "1" ? "?preview=1" : ""),
        ),
    )
  if (template) {
    const row = await db.studioMarketTemplate.findFirst({
      where: { id: siteId.replace(/^market-/, "community:"), owner: session.user.id },
    })
    if (!row) notFound()
    const t = marketSchema.parse(JSON.parse(row.draftBlueprint ?? row.blueprint))
    const docs = row.visualDraft ? visualDraft.parse(JSON.parse(row.visualDraft)) : marketSite(t)
    const pageId = document?.[0] || "home"
    if (!Object.hasOwn(docs, pageId)) notFound()
    return <Studio key={siteId} siteId={siteId} title={t.name} preferred="Blank" pageId={pageId}
      market={{revision: row.revision ?? 0, unpublished: !!row.unpublished}}
      initial={{docs, generation: row.visualGeneration ?? 0, draft: {}, live: {}}} />
  }
  let access
  try {
    access = await requireSiteAccess(siteId, session.user.id)
  } catch {
    notFound()
  }
  if (access.role === "Reviewer" || (access.role === "Writer" && studio !== "cms" && studio !== "articles"))
    redirect("/dashboard/" + siteId + "?panel=preview")
  const site = await db.site.findUniqueOrThrow({
    where: { id: siteId },
    select: {
      title: true,
      url: true,
      subdomain: true,
      settings: true,
      home_Id: true,
      userId: true,
      user: { select: { name: true, image: true } },
      members: { select: { name: true, image: true } },
    },
  })
  const [initial, account] = await Promise.all([workspace(siteId), workspaceAccount(session.user)])
  const id = document?.[0]
  if (id && initial && id !== site.home_Id && !Object.hasOwn(initial.docs, id)) notFound()
  const pageId = !id || id === site.home_Id ? "home" : id
  if (access.role === "Writer" && studio === "articles" && initial?.docs[pageId]?.kind !== "article")
    redirect(studioPath(siteId, "cms") + "?panel=Articles")
  return (
    <Studio
      account={account}
      key={siteId}
      members={site.user ? [site.user, ...site.members] : site.members}
      siteId={siteId}
      title={site.title}
      website={publishedSiteUrl(site) ?? undefined}
      owner={site.userId === session.user.id}
      pageId={pageId}
      initial={initial}
      preferred={(site.settings as { type?: string })?.type || "blog"}
    />
  )
}
