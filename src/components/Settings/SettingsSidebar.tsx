"use client"
import {Ui} from "@/builder/Preferences"

import Link from "next/link"
import { Settings2, Globe, Code2, Image, Webhook, Users } from "lucide-react"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

interface SettingsSidebarProps extends React.HTMLAttributes<HTMLElement> {
  items: {
    href: string
    title: string
  }[]
}

export function SettingsSidebar({ className, items, ...props }: SettingsSidebarProps) {
  const pathname = usePathname()

  return (
    <nav
      className={cn("flex", className)}
      {...props}
    >
      {items.map((item, i) => {
        const Icon = [Settings2, Globe, Code2, Image, Webhook, Users][i] || Settings2
        return (
          <Link
            aria-current={pathname === item.href ? "page" : undefined}
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200",
              pathname === item.href
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon aria-hidden />
            <Ui text={item.title}/>
          </Link>
        )
      })}
    </nav>
  )
}
