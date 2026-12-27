import { z } from "zod"
import { easings, properties } from "./timeline"
import { nanoid } from "nanoid"

const num = z.number().finite().min(-100000).max(100000)
const label = z.string().trim().max(120)
const curve = z.tuple([num, num, num, num])
const pose = z.object({ x: num, y: num, scale: num, rotate: num, blur: num, ease: z.enum(easings) })
const frame = pose.extend({
  at: num.min(0).max(1000),
  opacity: num,
  curve: curve.optional(),
  group: z.string().max(256).optional(),
})
const unit = pose.extend({
  mask: z.boolean(),
  start: num,
  end: num,
  curve: curve.nullable().optional(),
  frames: z.array(frame).max(1001).optional(),
  shift: num.optional(),
  length: num.optional(),
})
const config = unit.extend({
  sourceCount: num.int().positive(),
  mode: z.enum(["Letters", "Words", "Lines"]),
  reverse: z.boolean(),
  stagger: num,
  units: z.record(z.string().regex(/^\d+$/), unit.partial()),
})
const base = z.object({
  name: label.min(1),
  customId: label.min(1).default(() => nanoid()),
  folder: label.default(""),
  category: label.default(""),
})
export const librarySchema = z
  .array(
    z.union([
      base.extend({ config, art: z.string().max(120) }),
      base.extend({
        keys: z
          .array(z.object({ id: z.string().max(512), time: num, prop: z.enum(properties), frame }))
          .min(1)
          .max(10000),
      }),
    ]),
  )
  .max(1000)
export type Entry = z.infer<typeof librarySchema>[number]
export const packSchema = z.object({
  format: z.literal("meindesk.motion"),
  version: z.literal(1),
  presets: librarySchema.min(1),
})
export function pack(items: Entry[]) {
  return JSON.stringify({ format: "meindesk.motion", version: 1, presets: items })
}
export function unpack(raw: string) {
  if (new Blob([raw]).size > 4000000) throw Error("File exceeds 4 MB")
  return packSchema.parse(JSON.parse(raw)).presets.map((p) => ({ ...p, customId: nanoid() }))
}

export type CreatorProfile = {
  creator: string
  author: string
  followers: number
  total: number
  following: boolean
  mine: boolean
}
export type CommunityComment = {
  id: string
  author: string
  body: string
  created: string
  canDelete: boolean
}
export type CommunityPost = {
  creator: string
  commentCount: number
  id: string
  author: string
  preset: Entry
  mine: boolean
  likes: number
  liked: boolean
  favorite: boolean
}

// Public copies carry no source layer IDs, group IDs, folder names or custom preview text.
export function publicPreset(source: Entry, id: string): Entry {
  const p = structuredClone(source)
  p.customId = id
  p.folder = ""
  const aliases = new Map<string, string>()
  function alias(value: string) {
    if (!aliases.has(value)) aliases.set(value, "ref" + aliases.size)
    return aliases.get(value)!
  }
  if ("keys" in p) {
    for (const k of p.keys) {
      k.id = alias(k.id)
      if (k.frame.group) k.frame.group = alias(k.frame.group)
    }
  } else {
    p.art =
      p.config.mode === "Letters"
        ? "Motion"
        : p.config.mode === "Words"
          ? "Out of office"
          : "New\nWave"
    for (const u of [p.config, ...Object.values(p.config.units)])
      for (const f of u.frames ?? []) if (f.group) f.group = alias(f.group)
  }
  return p
}
