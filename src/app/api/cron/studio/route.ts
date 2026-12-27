import type { NextRequest } from "next/server"
import { verifyInternalCronRequest } from "@/lib/security/internal-cron"
import { db } from "@/lib/db"
import { expire, reconcile, sendEvent } from "@/builder/commerce"
import { merchant } from "@/builder/payments"
export async function GET(req: NextRequest) {
  if (!verifyInternalCronRequest(req)) return new Response(null, { status: 404 })
  const sites = await db.studioWorkspace.findMany({
    where: { release: { not: null } },
    select: { siteId: true },
  })
  const counts = { verified: 0, deliveryAttempts: 0, errors: 0 }
  for (const { siteId } of sites) {
    const pending = await db.studioPayment.findMany({
      where: { siteId, state: "pending", createdAt: { gte: new Date(Date.now() - 86400000) } },
      distinct: ["orderId"],
      take: 60,
    })
    for (const { orderId } of pending) {
      try {
        await reconcile(siteId, orderId)
        counts.verified++
      } catch {
        counts.errors++
      }
    }
    await expire(siteId)
    if (merchant(siteId).notify) {
      const events = await db.studioEvent.findMany({
        where: { siteId, delivery: { in: ["queued", "failed"] } },
        take: 50,
        orderBy: { createdAt: "asc" },
      })
      for (const event of events) {
        try {
          await sendEvent(siteId, event.id)
          counts.deliveryAttempts++
        } catch {
          counts.errors++
        }
      }
    }
  }
  return Response.json(counts)
}
