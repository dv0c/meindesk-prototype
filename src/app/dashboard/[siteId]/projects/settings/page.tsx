import { ArrowUpRight, Globe, Search, Users } from "lucide-react"
import { Ui } from "@/builder/Preferences"
import { GeneralSettings } from "@/components/Settings/GeneralSettings"
import { DeleteWebsite } from "@/components/Settings/DeleteSite"
import { getActiveTeam } from "@/lib/actions/helpers/team"
import { getAuthSession } from "@/lib/auth"

export default async function SettingsGeneralPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const team = await getActiveTeam(siteId)
  if (!team)
    return (
      <div>
        <Ui text="Site not found" />
      </div>
    )

  const session = await getAuthSession()
  const isOwner = team.userId === session?.user?.id
  const base = "/dashboard/" + siteId + "/projects/settings"
  return (
    <div className="web-general">
      <GeneralSettings
        key={siteId}
        site={{ id: team.id, title: team.title, description: team.description }}
        owner={isOwner}
      />
      <aside className="ws-settings-card web-links">
        <h3>
          <Ui text="Quick access" />
        </h3>
        {(
          [
            [Search, "SEO & sharing", "Favicon, social previews and indexing", "features"],
            [Globe, "Domains", "DNS verification and SSL", "domains"],
            [Users, "Team", "Members and invitations", "team"],
          ] as const
        ).map(([Icon, title, hint, path]) => (
          <a href={base + "/" + path} key={path}>
            <Icon size={18} />
            <span>
              <strong>
                <Ui text={title} />
              </strong>
              <small>
                <Ui text={hint} />
              </small>
            </span>
            <ArrowUpRight size={16} />
          </a>
        ))}
      </aside>
      {isOwner && (
        <div className="web-danger">
          <DeleteWebsite siteId={team.id} title={team.title} />
        </div>
      )}
    </div>
  )
}
