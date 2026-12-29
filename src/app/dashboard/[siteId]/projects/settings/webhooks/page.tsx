import { SettingsIntro } from "@/components/Settings/SettingsSidebar"

import { Ui } from "@/builder/Preferences"
import { getActiveTeam } from "@/lib/actions/helpers/team"
import { getAuthSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { WebhookSettings } from "@/components/Settings/WebhookSettings"

export default async function WebhooksSettingsPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const team = await getActiveTeam(siteId)

  if (!team) return redirect("/dashboard")
  if (team.userId !== (await getAuthSession())?.user.id)
    return (
      <p>
        <Ui text="Only the website owner can manage webhooks." />
      </p>
    )

  return (
    <div className="space-y-6">
      <SettingsIntro
        area="Webhooks"
        title="Webhooks"
        hint="Configure webhook endpoints to automatically revalidate your frontend when content changes in the CMS."
      />

      <WebhookSettings siteId={siteId} />
    </div>
  )
}
