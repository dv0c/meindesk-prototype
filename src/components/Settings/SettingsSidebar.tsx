"use client"

import { Ui, useText } from "@/builder/Preferences"
import { websiteSettings } from "@/builder/websiteSettings"
import { Settings2, Globe, Code2, Search, Webhook, Users } from "lucide-react"
import { usePathname } from "next/navigation"

const icons = {
  Settings: Settings2,
  Domains: Globe,
  Connections: Code2,
  SEO: Search,
  Webhooks: Webhook,
  Team: Users,
}

export function SettingsSidebar({ siteId }: { siteId: string }) {
  const pathname = usePathname()
  const t = useText()
  return (
    <nav aria-label={t("Website settings")}>
      {websiteSettings(siteId).map(({ title, key, href }) => {
        const Icon = icons[key]
        return (
          <a aria-current={pathname === href ? "page" : undefined} key={href} href={href}>
            <Icon aria-hidden />
            <Ui text={title} />
          </a>
        )
      })}
    </nav>
  )
}

export function SettingsIntro({
  area,
  title,
  hint,
}: {
  area: keyof typeof icons
  title: string
  hint: string
}) {
  const Icon = icons[area]
  return (
    <div className="web-intro">
      <Icon size={20} />
      <div>
        <h2>
          <Ui text={title} />
        </h2>
        <p>
          <Ui text={hint} />
        </p>
      </div>
    </div>
  )
}
