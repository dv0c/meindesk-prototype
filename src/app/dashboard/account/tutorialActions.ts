"use server"
import { getAuthSession } from "@/lib/auth"
import { prismaClient as db } from "@/lib/prisma-client"
import { tourArea } from "@/builder/tourProgress"
import { revalidatePath } from "next/cache"

export async function resetTutorials(target: string) {
  const session = await getAuthSession()
  if (!session?.user?.id) throw Error("Sign in required")
  const userId = session.user.id
  const areas = target === "all" ? tourArea.options : [tourArea.parse(target)]
  await db.studioTourProgress.deleteMany({
    where: { userId, id: { in: areas.map((area) => userId + ":" + area) } },
  })
  revalidatePath("/dashboard/account")
}
