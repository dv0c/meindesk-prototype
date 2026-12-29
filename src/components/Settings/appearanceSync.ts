"use client"

import { useEffect, useEffectEvent } from "react"
import { readAppearance, saveAppearance } from "./saveAppearance"
import type { Appearance } from "./FeaturesSettings"

export function appearanceChanges(saved: Appearance, draft: Appearance) {
  const keys = ["indexable", "favicon", "social", "apple", "titleFormat", "verification"] as const
  return Object.fromEntries(
    keys.filter((k) => draft[k] !== undefined && saved[k] !== draft[k]).map((k) => [k, draft[k]]),
  ) as Partial<Appearance>
}

export async function persistAppearance(siteId: string, changes: Partial<Appearance>) {
  const result = await saveAppearance(siteId, changes)
  if (result) {
    window.dispatchEvent(new Event("appearance:" + siteId))
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel("appearance:" + siteId)
      channel.postMessage("refresh")
      channel.close()
    }
  }
  return result
}

// Only signal invalidation across tabs. Read the actual settings with the current session.
export function useAppearanceSync(siteId: string, receive: (fresh: Appearance) => void) {
  const apply = useEffectEvent(receive)
  useEffect(() => {
    if (!siteId || siteId === "try") return
    const name = "appearance:" + siteId
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(name) : null
    let version = 0
    function refresh() {
      const id = ++version
      readAppearance(siteId)
        .then((data) => {
          if (id === version) apply(data)
        })
        .catch(() => {
          /* Keep the current draft if the session or connection expired. */
        })
    }
    function restore(e: PageTransitionEvent) {
      if (e.persisted) refresh()
    }
    window.addEventListener("pageshow", restore)
    window.addEventListener(name, refresh)
    channel?.addEventListener("message", refresh)
    return () => {
      version++
      window.removeEventListener("pageshow", restore)
      window.removeEventListener(name, refresh)
      channel?.close()
    }
  }, [siteId])
}
