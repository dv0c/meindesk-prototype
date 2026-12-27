import { z } from "zod"

export const tourArea = z.enum([
  "dashboard",
  "builder",
  "article",
  "cms",
  "store",
  "demo-builder",
  "demo-article",
])
export const tourUpdate = z
  .object({
    area: tourArea,
    step: z.number().int().min(0).max(64),
    state: z.enum(["active", "skipped", "completed"]),
  })
  .strict()
export type TourUpdate = z.infer<typeof tourUpdate>
export type TourId = TourUpdate["area"]
