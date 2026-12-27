"use client"
import { usePathname } from "next/navigation"
export function DashboardChrome({
  children,
  header,
  footer,
}: {
  children: React.ReactNode
  header: React.ReactNode
  footer: React.ReactNode
}) {
  const path = usePathname()
  if (/^\/dashboard(\/[^/]+(\/projects\/settings(\/[^/]+)?)?)?\/?$/.test(path)) return children
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      {header}
      <div className="flex-1 flex flex-col min-h-0">{children}</div>
      {footer}
    </main>
  )
}
