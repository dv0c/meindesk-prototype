import { prismaClient as db } from "@/lib/prisma-client"
import type { TourId, TourUpdate } from "./tourProgress"

const progressId = (userId: string, area: TourId) => userId + ":" + area
export function readProgress(userId: string, area: TourId) {
  return db.studioTourProgress.findUnique({
    where: { id: progressId(userId, area) },
    select: { step: true, state: true },
  })
}

export async function saveProgress(userId: string, update: TourUpdate) {
  const { area, state, step } = update
  const id = progressId(userId, area)
  await db.studioTourProgress.upsert({
    where: { id },
    create: { id, userId, area, state, step },
    update: { state, step },
  })
}
