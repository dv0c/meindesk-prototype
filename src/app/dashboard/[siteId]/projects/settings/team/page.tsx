
import {Ui} from "@/builder/Preferences"
import { getTeamMembers } from "@/lib/actions/team-actions"
import { TeamAccess } from "@/builder/TeamAccess"
import { redirect } from "next/navigation"

export default async function TeamSettingsPage({
  params,
}: {
  params: Promise<{ siteId: string }>
}) {
  const { siteId } = await params
  const initial = await getTeamMembers(siteId)
  if (!initial.members) redirect("/dashboard")
  return (
    <section className="ws-settings-card">
      <h3><Ui text="Website team" /></h3>
      <TeamAccess siteId={siteId} initial={initial} />
    </section>
  )
}
