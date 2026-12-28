import { z } from "zod"
import { documentSchema, id } from "./documentSchema"
import { walk, safeURL, validateRelease, type Dict } from "./model"
import { agentProps } from "./agentProps"

const dataKeys = new Set(
  "type ink paper accent heading font currency vat shipping nav order description template date parent pageCut reduceMotion social noindex cover price collection detail timelineMs timelineDriver timelineLoop timelineEase".split(
    " ",
  ),
)
const props = new Set([
  ...agentProps,
  ..."when search sort empty timeline timelinePhone timelineTablet timelineClip timelinePhoneClip timelineTabletClip splitText".split(
    " ",
  ),
])
function safe(values: Dict, keys: Set<string>) {
  return Object.entries(values).every(
    ([key, value]) =>
      keys.has(key) && (!["src", "poster", "href", "social", "cover"].includes(key) || !value || !!safeURL(value)),
  )
}
export const visualDraft = z
  .record(id, documentSchema)
  .refine(
    (docs) =>
      docs.site?.kind === "site" &&
      docs.home?.kind === "page" &&
      Object.entries(docs).every(([key, d]) => d.id === key) &&
      JSON.stringify(docs).length <= 2000000,
    "Keep a home page and a template under 2 MB.",
  )
export const visualLibrary = visualDraft.superRefine((docs, ctx) => {
  try {
    for (const d of Object.values(docs)) {
      if (!safe(d.data, dataKeys)) throw Error("Unsupported template settings in " + d.title)
      const patches = Object.values(d.overrides)
      for (const b of walk(d.nodes)) {
        if (["HTML", "Component"].includes(b.type) || !safe(b.p, props))
          throw Error("Unsupported Marketplace layer or properties in " + b.name)
        patches.push(...Object.values(b.overrides || {}))
      }
      if (patches.some((p) => p.p && !safe(p.p, props))) throw Error("Unsupported widget override")
    }
    validateRelease(docs)
  } catch (e) {
    ctx.addIssue({ code: "custom", message: (e as Error).message })
  }
})
