"use client"

import { useState } from "react"
import { Check, Copy, Globe, PanelsTopLeft, ArrowUpRight } from "lucide-react"
import { toast } from "sonner"
import { Ui, useText } from "@/builder/Preferences"
import { SiteIcon } from "@/builder/SiteIcon"
import { SettingsSidebar } from "./SettingsSidebar"
import "./website-settings.css"

type Props = {
  siteId: string
  title: string
  favicon?: string
  owner: boolean
  origin: string
  workspace: boolean
  children: React.ReactNode
}

export function SettingsLayout({ children, siteId, title, favicon, owner, origin, workspace }: Props) {
  const t = useText()
  const [copied, mark] = useState(false)
  return (
    <div className="ws-settings web-settings">
      <div className="web-heading">
        <h1>
          <Ui text="Website settings" />
        </h1>
        {workspace && (
          <a href={"/dashboard/" + siteId + "?panel=settings"}>
            <PanelsTopLeft size={16} />
            <Ui text="Page settings" />
            <ArrowUpRight size={14} />
          </a>
        )}
      </div>
      <header className="web-identity">
        <span>
          <SiteIcon src={favicon} size={34}>
            <Globe size={27} />
          </SiteIcon>
        </span>
        <div>
          <strong>{title}</strong>
          <div>
            <a href={origin} target="_blank" rel="noreferrer">
              {origin.replace(/^https?:\/\//, "")} <ArrowUpRight size={14} />
            </a>
            <button
              type="button"
              aria-label={t("Copy website address")}
              title={t("Copy website address")}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(origin)
                  mark(true)
                  setTimeout(() => mark(false), 1800)
                } catch {
                  toast.error(t("Could not copy the address."))
                }
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>
        <small>
          <Ui text={owner ? "Owner" : "Member"} />
        </small>
      </header>
      <SettingsSidebar siteId={siteId} />
      <section>{children}</section>
    </div>
  )
}
