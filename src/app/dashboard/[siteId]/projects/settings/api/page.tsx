
import {Ui} from "@/builder/Preferences"
import { getActiveTeam } from "@/lib/actions/helpers/team"
import { ApiPlayground } from "@/components/Settings/ApiPlayground"
import { redirect } from "next/navigation"

export default async function ApiSettingsPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const team = await getActiveTeam(siteId)

  if (!team) return redirect("/dashboard")

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium"><Ui text="API Connections" /></h3>
        <p className="text-sm text-muted-foreground">
          <Ui text="Inspect published content and test endpoints for this project." />
        </p>
      </div>

      <div className="ws-settings-card">
        <h3><Ui text="Published website" /></h3>
        <code><Ui text="GET /api/v1/" />{siteId}<Ui text="/render" /></code>
        <p>
          <Ui text="Use this endpoint for Prototype pages, sections, articles, and products. Publish a first version to make the data available. Drafts require a preview token." />
        </p>
        <a
          className="font-medium underline underline-offset-4"
          href={`/prototype/${siteId}/developers`}
        >
          <Ui text="Get section IDs and Next.js examples" />
        </a>
      </div>

      <ApiPlayground siteId={team.id} />
    </div>
  )
}
