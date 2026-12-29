"use server"
import { appearance } from "@/builder/siteSeo"
import { requireAuth, requireSiteAccess, requireSiteOwnership } from "@/lib/security/route-auth"
import { revalidatePath, revalidateTag } from "next/cache"
import { db } from "@/lib/db"
import { z } from "zod"
import type { Appearance } from "./FeaturesSettings"

export async function readAppearance(siteId: string) {
  const { user } = await requireAuth()
  await requireSiteAccess(siteId, user.id)
  const site = await db.site.findUniqueOrThrow({ where: { id: siteId }, select: { settings: true } })
  return appearance(site.settings)
}

export async function saveAppearance(siteId: string, input: Partial<Appearance>) {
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
    .object({
      indexable: z.boolean(),
      social: image,
      favicon: image,
      apple: image.optional(),
      titleFormat: z
        .string()
        .trim()
        .max(120)
        .refine((v) => !v || v.includes("{page}"))
        .optional(),
      verification: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9_-]{0,200}$/)
        .optional(),
    })
    .partial()
    .safeParse(input)
  if (!result.success) return null
  const data = Object.fromEntries(Object.entries(result.data).filter(([, v]) => v !== undefined)) as Partial<Appearance>
  if (!Object.keys(data).length) return null
  const updated = await db.$transaction(async (tx) => {
    const site = await tx.site.findUniqueOrThrow({
      where: { id: siteId, userId: user.id },
      select: { settings: true },
    })
    for (const src of [data.favicon, data.social, data.apple || ""])
      if (src?.startsWith(prefix)) {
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
    return tx.site.update({
      select: { settings: true },
      where: { id: siteId, userId: user.id },
      data: {
        settings: {
          ...((site.settings || {}) as object),
          appearance: { ...(site.settings as { appearance?: Appearance } | null)?.appearance, ...data },
        },
      },
    })
  })
  revalidateTag("active-team", { expire: 0 })
  revalidatePath("/(tenant)/[tenantId]", "layout")
  revalidatePath("/dashboard", "layout")
  return appearance(updated.settings)
}
