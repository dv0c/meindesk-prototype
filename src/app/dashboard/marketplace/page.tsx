import { getAuthSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { workspaceAccount } from "@/builder/workspaceAccount"
import { WorkspaceFrame } from "@/builder/WorkspaceFrame"
import Marketplace from "@/builder/Marketplace"

export default async function MarketplacePage() {
  const user = (await getAuthSession())?.user
  if (!user?.id) redirect("/login?callbackUrl=%2Fdashboard%2Fmarketplace")
  const account = await workspaceAccount(user)
  return (
    <WorkspaceFrame section="marketplace" account={account}>
      <Marketplace />
    </WorkspaceFrame>
  )
}
