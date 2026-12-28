import { dimensions, matches } from "@/lib/analytics/breakdown"
import { db } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"
import { createErrorResponse, requireAuth, requireSiteAccess } from "@/lib/security/route-auth"
import { parseFiltersFromSearchParams, runAnalyticsQuery } from "@/lib/analytics/query-service"

export async function GET(req: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params

  try {
    const session = await requireAuth()
    if (!session.user) throw new Error("Unauthorized")
    await requireSiteAccess(siteId, session.user.id)

    const filters = parseFiltersFromSearchParams(req.nextUrl.searchParams)
    const query = req.nextUrl.searchParams
    const selection = query.has("breakdown")
      ? Object.fromEntries(
          dimensions.flatMap((key) => {
            const value = query.get("by." + key)
            return value ? [[key, value]] : []
          }),
        )
      : undefined
    const { range, comparison, result } = await runAnalyticsQuery(siteId, filters, selection)

    const live = req.nextUrl.searchParams.has("live")
      ? await db.analyticsEvent.findMany({
          where: {
            siteId,
            isBot: false,
            createdAt: { gte: new Date(Date.now() - 300000) },
            ...(filters.device ? { device: filters.device } : {}),
          },
        })
      : undefined
    const res = NextResponse.json({
      ...result,
      liveVisitors:
        live &&
        new Set(
          live
            .filter((e) => !selection || matches(e, selection))
            .map((e) => e.visitorId || e.ipAddress)
            .filter(Boolean),
        ).size,
      meta: {
        from: range.from.toISOString(),
        to: range.to.toISOString(),
        label: range.label,
        compareFrom: comparison?.from.toISOString(),
        compareTo: comparison?.to.toISOString(),
      },
    })
    res.headers.set("Cache-Control", "private, max-age=60")
    return res
  } catch (err) {
    return createErrorResponse(err)
  }
}
