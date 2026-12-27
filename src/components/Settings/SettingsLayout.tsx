"use client"
import {Ui} from "@/builder/Preferences"


import { SettingsSidebar } from "@/components/Settings/SettingsSidebar"

const getSidebarNavItems = (siteId: string) => {
  const items = [
    {
      title: "General",
      href: `/dashboard/${siteId}/projects/settings`,
    },
    {
      title: "Domains",
      href: `/dashboard/${siteId}/projects/settings/domains`,
    },
    {
      title: "Connections", // API / Developers
      href: `/dashboard/${siteId}/projects/settings/api`,
    },
    {
      title: "Search & media",
      href: `/dashboard/${siteId}/projects/settings/features`,
    },
    {
      title: "Webhooks",
      href: `/dashboard/${siteId}/projects/settings/webhooks`,
    },
    {
      title: "Team",
      href: `/dashboard/${siteId}/projects/settings/team`,
    },
  ]

  return items
}

interface SettingsLayoutProps {
  children: React.ReactNode
  siteId: string
}

export function SettingsLayout({ children, siteId }: SettingsLayoutProps) {
  const sidebarNavItems = getSidebarNavItems(siteId)

  return (
    <div className="ws-settings">
      <h1><Ui text="Website settings" /></h1>
      <SettingsSidebar items={sidebarNavItems} />
      <section>{children}</section>
    </div>
  )
}
