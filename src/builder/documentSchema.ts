import { z } from "zod"
import { kinds, types, type Block } from "./model"
export const id = z
  .string()
  .regex(/^[A-Za-z0-9_-]{1,80}$/)
  .refine((k) => !(k in Object.prototype))
const strings = z.record(id, z.string())
const patch = z.object({
  p: strings.optional(),
  bind: strings.optional(),
  styles: z.record(z.enum(["desktop", "tablet", "phone"]), strings).optional(),
})
const overrides = z.record(id, patch)
const block: z.ZodType<Block> = z.lazy(() =>
  z.object({
    id,
    type: z.enum(types),
    name: z.string(),
    styles: z.record(z.enum(["desktop", "tablet", "phone"]), strings),
    children: z.array(block),
    p: strings,
    bind: strings,
    overrides: overrides.optional(),
  }),
)
export const documentSchema = z.object({
  id,
  title: z.string(),
  kind: z.enum(kinds),
  slug: z.string(),
  nodes: z.array(block),
  data: strings,
  overrides,
  fields: z.array(
    z.object({
      id,
      name: z.string(),
      type: id,
      target: z.string().optional(),
      required: z.boolean().optional(),
    }),
  ),
})
