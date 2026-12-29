"use client"
import { useState } from "react"
import { createPortal } from "react-dom"
import { ProjectAnalytics } from "./ProjectAnalytics"

import "./project-panel.css"

export function DashboardReports({ siteId }: { siteId: string }) {
  const [open, set] = useState(false)
  return (
    <div className="flex justify-end">
      <button className="rounded-lg border px-3 py-2 text-sm" onClick={() => set(true)}>
        Funnels &amp; A/B tests
      </button>
      {open &&
        createPortal(
          <div className="pp-shell" role="dialog" aria-label="Project analytics">
            <header>
              <button autoFocus onClick={() => set(false)}>
                ← Dashboard
              </button>
              <span>Analytics</span>
              <a href={"/dashboard/" + siteId + "/projects/settings"}>Settings</a>
            </header>
            <ProjectAnalytics siteId={siteId} pages={[]} />
          </div>,
          document.body,
        )}
    </div>
  )
}
