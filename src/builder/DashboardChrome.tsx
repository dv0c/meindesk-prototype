"use client"
import { DashboardAgentProvider } from "./DashboardAgent"
import { usePathname } from "next/navigation"
export function DashboardChrome({
  accountId,
  children,
  header,
  footer,
}: {
  accountId?: string
  children: React.ReactNode
  header: React.ReactNode
  footer: React.ReactNode
}) {
  const path = usePathname()
  if (/^\/dashboard(\/[^/]+(\/projects\/settings(\/[^/]+)?)?)?\/?$/.test(path)) {
    return <DashboardAgentProvider key={accountId} accountId={accountId}>{children}</DashboardAgentProvider>
  }
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      {header}
      <div className="flex-1 flex flex-col min-h-0">{children}</div>
      {footer}
    </main>
  )
}
