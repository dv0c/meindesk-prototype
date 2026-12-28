import { plan, response } from "./agentPlan"
import { librarySchema, unpack, type Entry } from "./motionLibrary"
import type { Library } from "./model"

export function importAgentFile(raw: string, docs: Library, page: string) {
  const data = JSON.parse(raw)
  if (data?.format === "meindesk.motion") {
    return { ...plan(docs, page, []), presets: unpack(raw), review: true }
  }
  if (data?.kind !== "template" || !Array.isArray(data.blocks) || !data.blocks.length)
    throw Error("Choose a template with title and blocks or a meindesk.motion pack.")
  const parsed = response.parse({ message: "", actions: [{ ...data, op: "create" }] })
  return { ...plan(docs, page, parsed.actions), review: true }
}

export async function saveAgentPresets(presets: Entry[], demo: boolean) {
  const url = "/api/studio/motion-library"
  const headers = { "Content-Type": "application/json" }
  const key = "prototype:motion:1"
  const row = demo
    ? { items: localStorage.getItem(key) }
    : await fetch(url, { cache: "no-store" }).then((r) => {
        if (!r.ok) throw Error("Motion library unavailable.")
        return r.json()
      })
  const existing = librarySchema.parse(JSON.parse(row.items || "[]"))
  const items = librarySchema.parse([
    ...existing,
    ...presets.filter((p) => !existing.some((e) => e.customId === p.customId)),
  ])
  const content = JSON.stringify(items)
  if (new Blob([content]).size > 4000000) throw Error("Motion library exceeds 4 MB.")
  if (demo) localStorage.setItem(key, content)
  else {
    const saved = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ revision: row.revision, items }),
    })
    if (!saved.ok)
      throw Error(
        saved.status === 409
          ? "Library changed. Retry the import."
          : "Could not save motion library.",
      )
  }
  window.dispatchEvent(new Event("motion-library-changed"))
}
