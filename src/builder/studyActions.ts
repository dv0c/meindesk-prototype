"use server"
import { requireAuth, requireSiteAccess, requireSiteOwnership } from "@/lib/security/route-auth"
import { db } from "@/lib/db"
import { layerCatalog, trackingCatalog } from "./trackingCatalog"
import { isTrackingGoal } from "@/lib/analytics/tracking"
import { published, workspace, json } from "./repository"
import { pathOf } from "./model"
import { measure, revise, studies, type Study, type Command } from "@/lib/analytics/experiments"
import { z } from "zod"
import { revalidatePath } from "next/cache"

async function catalog(siteId: string) {
  const docs = await published(siteId)
  const pages = docs
    ? Object.values(docs)
        .filter((d) => d.kind === "page")
        .map((d) => pathOf(d, docs))
        .filter(Boolean)
    : []
  return { pages, layers: layerCatalog(docs || {}), publishedGoals: trackingCatalog(docs || {}) }
}
export async function readBook(siteId: string) {
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  const site = await db.site.findUniqueOrThrow({
    where: { id: siteId },
    select: { settings: true, userId: true },
  })
  return {
    items: studies(site.settings),
    owner: user.id === site.userId,
    ...(await catalog(siteId)),
    draftGoals: trackingCatalog((await workspace(siteId))?.docs || {}),
  }
}
export async function changeStudy(siteId: string, command: Command, input: Study) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  const valid = z
    .object({
      id: z.string(),
      name: z.string().max(80),
      version: z.number().int(),
      kind: z.enum(["test", "funnel"]),
      steps: z.array(z.string().max(512)).max(10),
      split: z.number().int(),
    })
    .safeParse(input)
  if (!valid.success) return { error: "Check the name, steps and traffic split." }
  const { pages, publishedGoals, layers } = await catalog(siteId)
  const result = await db.$transaction(async (tx) => {
    const site = await tx.site.findUniqueOrThrow({
      where: { id: siteId, userId: user.id },
      select: { settings: true },
    })
    if (command === "start" || command === "B") {
      const test = studies(site.settings).find((s) => s.id === valid.data.id)
      if (
        test?.steps[1]?.startsWith("layer:") &&
        !layers.some((l) => l.path === test.steps[0] && l.token === test.steps[1])
      )
        return { error: "Publish this page with both layer variants first." }
      const goal = command === "start" && test?.steps[2]
      if (goal && isTrackingGoal(goal) && !publishedGoals.includes(goal))
        return { error: "Publish the selected Tracking ID before starting this test." }
    }
    let items: Study[]
    try {
      items = revise(
        studies(site.settings),
        command,
        valid.data as Study,
        pages,
        Date.now(),
        crypto.randomUUID(),
      )
    } catch (e) {
      return { error: (e as Error).message }
    }
    await tx.site.update({
      where: { id: siteId, userId: user.id },
      data: { settings: json({ ...((site.settings || {}) as object), builderStudies: items }) },
    })
    return { items, pages, publishedGoals, owner: true }
  })
  revalidatePath("/(tenant)/[tenantId]", "layout")
  return result
}
export async function studyResults(siteId: string, id: string, from: string, to: string) {
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  const site = await db.site.findUniqueOrThrow({
    where: { id: siteId },
    select: { settings: true },
  })
  const study = studies(site.settings).find((s) => s.id === id)
  if (!study) throw Error("Report missing")
  const start = new Date(from + "T00:00:00"),
    end = new Date(to + "T23:59:59.999")
  const hits = await db.analyticsEvent.findMany({
    where: { siteId, isBot: false, createdAt: { gte: start, lte: end } },
    select: {
      createdAt: true,
      visitorId: true,
      sessionId: true,
      ipAddress: true,
      isBot: true,
      path: true,
      eventType: true,
      metadata: true,
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  })
  return measure(study, hits)
}
