import { IconHints } from "@/builder/IconHints"
import { GlobalHeader } from "@/components/nav/GlobalHeader"
import { ConditionalDashboardFooter } from "@/components/nav/ConditionalDashboardFooter"
import { DashboardChrome } from "@/builder/DashboardChrome"
export { metadata } from "../prototype/layout"
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <IconHints />
      <DashboardChrome header={<GlobalHeader />} footer={<ConditionalDashboardFooter />}>
        {children}
      </DashboardChrome>
    </>
  )
}
