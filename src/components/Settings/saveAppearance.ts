"use server"
import { requireAuth, requireSiteOwnership } from "@/lib/security/route-auth"
import { revalidatePath, revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import { z } from "zod"
import type { Appearance } from "./FeaturesSettings"

export async function saveAppearance(siteId: string, input: Appearance) {
  const { user } = await requireAuth()
  await requireSiteOwnership(siteId, user.id)
  const prefix = "/api/studio/" + siteId + "/images/"
  const image = z
    .string()
    .trim()
    .max(2048)
    .refine(
      (s) =>
        !s ||
        (s.startsWith(prefix) && /^[a-f0-9]{24}$/.test(s.slice(prefix.length))) ||
        (s.startsWith("https://") &&
          URL.canParse(s) &&
          !/[\s\\]/.test(s) &&
          !new URL(s).username &&
          !new URL(s).password),
    )
  const result = z
    .object({ indexable: z.boolean(), social: image, favicon: image })
    .safeParse(input)
  if (!result.success) return null
  const data = result.data
  await db.$transaction(async (tx) => {
    const site = await tx.site.findUniqueOrThrow({
      where: { id: siteId, userId: user.id },
      select: { settings: true },
    })
    for (const src of [data.favicon, data.social])
      if (src.startsWith(prefix)) {
        await tx.studioAsset.findFirstOrThrow({
          where: {
            id: src.slice(prefix.length),
            siteId,
            private: false,
            mime: { startsWith: "image/" },
          },
          select: { id: true },
        })
      }
    await tx.site.update({
      where: { id: siteId, userId: user.id },
      data: { settings: { ...((site.settings || {}) as object), appearance: data } },
    })
  })
  revalidateTag("active-team", { expire: 0 })
  revalidatePath("/(tenant)/[tenantId]", "layout")
  return data
}
