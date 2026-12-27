import { getAuthSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { workspaceAccount } from "@/builder/workspaceAccount"
import { WorkspaceFrame } from "@/builder/WorkspaceFrame"
import AccountSettings from "./AccountSettings"

export default async function AccountPage() {
  const session = await getAuthSession()
  if (!session?.user?.id) redirect("/prototype/login")
  const [account, progress, user] = await Promise.all([
    workspaceAccount(session.user),
    db.studioTourProgress.findMany({
      where: { userId: session.user.id },
      select: { area: true, state: true, step: true },
    }),
    db.user.findUniqueOrThrow({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        username: true,
        createdAt: true,
        developerMode: true,
        hashedPassword: true,
        accounts: { select: { provider: true } },
      },
    }),
  ])
  return (
    <WorkspaceFrame section="profile" account={{ ...account, name: user.name }}>
      <AccountSettings
        progress={progress}
        sites={account.sites}
        name={user.name}
        username={user.username || ""}
        email={user.email}
        joined={user.createdAt.toISOString().slice(0, 10)}
        password={!!user.hashedPassword}
        providers={user.accounts.map((a) => a.provider)}
        developer={user.developerMode}
      />
    </WorkspaceFrame>
  )
}
