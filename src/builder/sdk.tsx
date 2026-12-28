"use client"
import React from "react"
import { sectionWithOverlays } from "./overlayLinks"
import { Sheet } from "./view"
import { find, layout, type Library } from "./model"
import type { ComponentRegistry } from "./Registry"
export type WebsiteData = {
  siteId: string
  schema: 1
  docs: Library
  paths: Record<string, string>
  version: string | number
  preview: boolean
}
export function Website({
  site,
  pageId,
  sectionId,
  registry,
  uiHandlers,
  uiBindings,
}: {
  site: WebsiteData
  pageId: string
  sectionId?: string
  uiBindings?: import("./shadcnEvents").UIBindings
  uiHandlers?: import("./shadcnEvents").UIHandlers
  registry?: ComponentRegistry
}) {
  const page = site.docs[pageId]
  if (!page || site.schema !== 1) throw Error("Invalid Prototype document")
  const block = sectionId && find(layout(page, site.docs), sectionId)
  if (sectionId && !block) throw Error("Unknown section " + sectionId)
  const view = block
    ? { ...page, kind: "widget" as const, data: { ...page.data, template: "" }, nodes: sectionWithOverlays(layout(page,site.docs),block) }
    : page
  return (
    <Sheet
      siteId={site.siteId}
      docs={site.docs}
      page={view}
      registry={registry}
      uiHandlers={uiHandlers}
      uiBindings={uiBindings}
      preview={site.preview}
    />
  )
}
