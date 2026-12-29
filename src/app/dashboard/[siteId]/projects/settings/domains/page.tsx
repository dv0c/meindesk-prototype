import { SettingsIntro } from "@/components/Settings/SettingsSidebar"

import { Ui } from "@/builder/Preferences"
import { getAuthSession } from "@/lib/auth"
import { DomainsSettings } from "@/components/Settings/DomainsSettings"
import { getActiveTeam } from "@/lib/actions/helpers/team"

export default async function SettingsDomainsPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const team = await getActiveTeam(siteId)
  if (!team)
    return (
      <div>
        <Ui text="Site not found" />
      </div>
    )

  return (
    <div className="space-y-6">
      <SettingsIntro area="Domains" title="Domains" hint="Manage your custom domains and subdomains." />
      <DomainsSettings
        site={{ id: team.id, subdomain: team.subdomain, url: team.url }}
        owner={team.userId === (await getAuthSession())?.user.id}
        configured={!!(process.env.TENANT_ROUTING_SECRET && process.env.TENANT_ORIGIN_IPV4)}
      />
    </div>
  )
}
