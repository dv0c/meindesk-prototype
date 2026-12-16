"use client"

import { AnalyticsTracker } from "@/components/AnalyticsTracker"

export function StudioAnalyticsBeacon({
  siteId,
  ingestToken,
}: {
  siteId: string
  ingestToken?: string | null
}) {
  return (
    <AnalyticsTracker
      siteId={siteId}
      dedupeKey="meindesk.gr"
      ingestToken={ingestToken}
    />
  )
}
