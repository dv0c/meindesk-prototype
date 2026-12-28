"use client"
import { useEffect, useState } from "react"
import { starter } from "./starters"
import Studio from "./Studio"
import StudioPending from "./BuilderLoader"
import type { Workspace } from "./model"

export default function LocalEditor({ id }: { id: string }) {
  const [workspace, set] = useState<Workspace>()
  useEffect(() => {
    let old: Workspace | undefined
    try {
      old = JSON.parse(localStorage.getItem("prototype:try:1") || "null")
    } catch {}
    if (old?.docs?.home && old.docs.site) {
      // Older local drafts can predate the demo article or its shared template.
      const missing = ["milos", "articleTemplate"].filter((key) => !old?.docs[key])
      if (missing.length) {
        const samples = starter("Studio", "Site")
        for (const key of missing) {
          old.docs[key] = samples[key]
          old.draft[key] = "1"
        }
      }
      set(old)
      return
    }
    const docs = starter("Studio", "Site")
    const initial: Workspace = {
      docs,
      generation: 0,
      draft: Object.fromEntries(Object.keys(docs).map((id) => [id, "1"])),
      live: {},
    }
    // Keep generated layer IDs identical across tabs before the first edit.
    try {
      localStorage.setItem("prototype:try:1", JSON.stringify(initial))
    } catch {}
    set(initial)
  }, [])
  if (!workspace) return <StudioPending />
  return <Studio siteId="try" title="Site" initial={workspace} preferred="Studio" pageId={id} />
}
