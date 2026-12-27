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
  searchParams: Promise<{ panel?: string }>
}
export async function generateMetadata({ params }: Props) {
  return { title: studios[(await params).studio] || "Studio" }
}
export default async function Page({ params, searchParams }: Props) {
  const { siteId, studio, document } = await params
  if (
    !Object.hasOwn(studios, studio) ||
    !/^[a-f0-9]{24}$/i.test(siteId) ||
    (document?.length || 0) > 1
  )
    notFound()
  const { panel } = await searchParams
  const session = await getAuthSession()
  if (!session?.user?.id)
    redirect(
      "/login?callbackUrl=" +
        encodeURIComponent(
          studioPath(siteId, studio, document?.[0]) +
            (panel ? "?panel=" + encodeURIComponent(panel) : ""),
        ),
    )
  try {
    await requireSiteAccess(siteId, session.user.id)
  } catch {
    notFound()
  }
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
