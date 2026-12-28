"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import type { Workspace } from "./model"
import { ProjectPanel } from "./ProjectPanel"
import { useWorkspace } from "./useWorkspace"

export function DashboardPanel({
  siteId,
  initial,
  panel,
  owner,
}: {
  siteId: string
  initial: Workspace
  panel: "analytics" | "settings"
  owner: boolean
}) {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const workspace = useWorkspace(siteId, initial)
  const back = "/dashboard/" + siteId
  useEffect(() => setReady(true), [])
  if (!ready) return null
  async function navigate(name: string) {
    if (await workspace.beforeLeave()) router.push(back + (name ? "?panel=" + name : ""))
  }
  return (
    <ProjectPanel
      dashboard
      siteId={siteId}
      panel={panel}
      owner={owner}
      back={back}
      docs={workspace.docs}
      change={workspace.change}
      live={initial.live}
      status={workspace.issue || workspace.status}
      renameProject={() => router.refresh()}
      preview={() => void navigate("preview")}
      publish={() => void navigate("publish")}
      showPanel={navigate}
    />
  )
}
