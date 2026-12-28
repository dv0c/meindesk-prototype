import { getAuthSession } from "@/lib/auth"
import { IconHints } from "@/builder/IconHints"
import { GlobalHeader } from "@/components/nav/GlobalHeader"
import { ConditionalDashboardFooter } from "@/components/nav/ConditionalDashboardFooter"
import { DashboardChrome } from "@/builder/DashboardChrome"
export { metadata } from "../prototype/layout"
export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession()
  return (
    <>
      <IconHints />
      <DashboardChrome accountId={session?.user.id} header={<GlobalHeader />} footer={<ConditionalDashboardFooter />}>
        {children}
      </DashboardChrome>
    </>
  )
}
