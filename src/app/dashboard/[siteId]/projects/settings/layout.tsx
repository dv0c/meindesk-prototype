import { db } from "@/lib/db"
import { siteOrigin } from "@/builder/tenantSeo"
import { WorkspaceFrame } from "@/builder/WorkspaceFrame"
import { workspaceAccount } from "@/builder/workspaceAccount"
import { getAuthSession } from "@/lib/auth"
import { notFound, redirect } from "next/navigation"
import { SettingsLayout } from "@/components/Settings/SettingsLayout"
import { getActiveTeam } from "@/lib/actions/helpers/team"

export default async function SettingsLayoutWrapper({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ siteId: string }>
}) {
  const { siteId } = await params
  const session = await getAuthSession()
  if (!session?.user?.id)
    redirect("/login?callbackUrl=" + encodeURIComponent("/dashboard/" + siteId + "/projects/settings"))
  const [team, account] = await Promise.all([getActiveTeam(siteId), workspaceAccount(session.user)])
  const site = account.sites.find((s) => s.id === siteId)
  if (!team || !site) notFound()

  const [origin, workspace] = await Promise.all([
    siteOrigin(team),
    db.studioWorkspace.findUnique({ where: { siteId }, select: { siteId: true } }),
  ])
  return (
    <WorkspaceFrame account={account} site={site} section="settings">
      <SettingsLayout
        siteId={siteId}
        title={team.title}
        favicon={site.favicon}
        owner={site.owner}
        origin={origin}
        workspace={!!workspace}
      >
        {children}
      </SettingsLayout>
    </WorkspaceFrame>
  )
}
