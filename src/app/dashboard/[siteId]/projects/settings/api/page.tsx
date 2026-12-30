import {WriteKeys} from "@/components/Settings/WriteKeys"
import {getAuthSession} from "@/lib/auth"
import { SettingsIntro } from "@/components/Settings/SettingsSidebar"
import { openDocumentation } from "@/app/prototype/docs/create"
import { docsPage } from "@/builder/docsTemplate"
import { workspace } from "@/builder/repository"
import { Button } from "@/components/ui/button"

import { Ui } from "@/builder/Preferences"
import { getActiveTeam } from "@/lib/actions/helpers/team"
import { ApiPlayground } from "@/components/Settings/ApiPlayground"
import { redirect } from "next/navigation"

export default async function ApiSettingsPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const team = await getActiveTeam(siteId)

  if (!team) return redirect("/dashboard")

  const session=await getAuthSession()
  const current = await workspace(team.id)
  const page = current && docsPage(current.docs)
  return (
    <div className="space-y-6">
      <SettingsIntro
        area="Connections"
        title="API Connections"
        hint="Inspect published content and test endpoints for this project."
      />

      {session?.user?.id===team.userId&&<WriteKeys siteId={team.id} key={team.id}/>}
      <form
        action={openDocumentation.bind(null, team.id)}
        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5"
      >
        <div>
          <h4 className="font-semibold">{page?.title || "API documentation"}</h4>
          <p className="text-sm text-muted-foreground">
            {!current
              ? "Set up the Visual Builder before adding documentation."
              : !page
                ? "Start with the React and Next.js guide as an editable draft."
                : current.live[page.id] === current.draft[page.id]
                  ? "Published"
                  : "Draft · Publish in Studio to update the public guide."}
          </p>
        </div>
        <Button type="submit" variant="outline">
          {!current ? "Set up Studio" : page ? "Edit in Studio" : "Create docs page"}
        </Button>
      </form>
      <ApiPlayground key={"playground-"+team.id} siteId={team.id} allowWrites preferV2={!!current} />
      <div className="flex flex-wrap gap-5 text-sm font-medium underline underline-offset-4">
        <a href="/prototype/docs">Sites API v2 documentation</a>
        <a href={`/prototype/docs?site=${team.id}#react`}>
          <Ui text="React integration guide" />
        </a>
        <a href={`/prototype/${team.id}/developers`}>
          <Ui text="Get section IDs and Next.js examples" />
        </a>
      </div>
    </div>
  )
}
