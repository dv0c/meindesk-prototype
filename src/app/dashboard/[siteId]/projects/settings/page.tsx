
import { db } from "@/lib/db"
import {Ui} from "@/builder/Preferences"
import { GeneralSettings } from "@/components/Settings/GeneralSettings"
import { DeleteWebsite } from "@/components/Settings/DeleteSite"
import { getActiveTeam } from "@/lib/actions/helpers/team"
import { getAuthSession } from "@/lib/auth"

export default async function SettingsGeneralPage({
  params,
}: {
  params: Promise<{ siteId: string }>
}) {
  const { siteId } = await params
  const team = await getActiveTeam(siteId)
  if (!team) return <div><Ui text="Site not found" /></div>

  const [session, workspace] = await Promise.all([
    getAuthSession(),
    db.studioWorkspace.findUnique({ where: { siteId }, select: { siteId: true } }),
  ])
  const isOwner = team.userId === session?.user?.id

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium"><Ui text="General" /></h3>
        <p className="text-sm text-muted-foreground">
          <Ui text="The project name and fallback description also appear in search results." />
        </p>
      </div>

      {workspace && <a className="inline-flex text-sm underline underline-offset-4" href={`/dashboard/${siteId}?panel=settings`}>Site and page settings →</a>}
      <GeneralSettings
        site={{ id: team.id, title: team.title, description: team.description }}
        owner={isOwner}
      />

      {isOwner && (
        <div className="mt-10">
          <DeleteWebsite siteId={team.id} title={team.title} />
        </div>
      )}
    </div>
  )
}
