"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { usePathname } from "next/navigation"
import "./prototype-toast.css"
import { useTheme } from "@/components/Providers/ThemeProvider"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const prototype = /^\/(prototype|dashboard)(\/|$)/.test(usePathname() || "")
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className={prototype ? "toaster group prototype-toasts" : "toaster group"}
      {...(prototype
        ? {
            closeButton: true,
            position: "bottom-center" as const,
            expand: true,
            visibleToasts: 3,
            duration: 3600,
            gap: 10,
            offset: 18,
          }
        : {})}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
