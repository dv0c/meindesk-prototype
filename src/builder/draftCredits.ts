import { prismaClient as db } from "@/lib/prisma-client"
import type { Dict, Doc } from "./model"
import { differences, unchangedAt, type Credit } from "./draftDiff"

// Walk checkpoint transitions, including removals and restores. Never send historical snapshots to the client.
export async function draftCredits(siteId: string, key: string, generation: number) {
  const state = await db.studioWorkspace.findUniqueOrThrow({ where: { siteId } })
  if (state.generation !== generation) throw Error("Draft changed. Reload the page.")
  const checkpoints = await db.studioVersion.findMany({
    where: { siteId, kind: "checkpoint" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 41,
    select: { snapshot: true, author: true, integration: true, createdAt: true },
  })
  const versions = checkpoints.map((c) => (c.snapshot as Dict)[key])
  const current = (state.draft as Dict)[key],
    live = (state.live as Dict)[key]
  if (versions[0] !== current) return []
  const ids = [...new Set([current, live, ...versions].filter(Boolean))]
  const rows = await db.studioVersion.findMany({
    where: { siteId, kind: "document", id: { in: ids } },
    select: { id: true, snapshot: true },
  })
  const docs = Object.fromEntries(rows.map((r) => [r.id, r.snapshot as unknown as Doc]))
  const users = await db.user.findMany({
    where: { id: { in: [...new Set(checkpoints.map((c) => c.author))] } },
    select: { id: true, name: true, username: true },
  })
  const result: (Credit | null)[] = differences(docs[live], docs[current]).map((diff) => {
    for (let i = 0; i < versions.length; i++) {
      if (i === 40) break
      const rev = versions[i],
        older = versions[i + 1]
      if (rev === older || unchangedAt(diff, docs[current], docs[older])) continue
      const c = checkpoints[i],
        user = users.find((u) => u.id === c.author)
      return { name: c.integration || user?.name || user?.username || "", time: c.createdAt.toISOString() }
    }
    return null
  })
  return result
}
