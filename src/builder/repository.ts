import { memberRole, canSaveDraft } from "./teamRoles"
import { differences, revertField } from "./draftDiff"
import { blockHTML } from "@/article-editor/html"
import { prismaClient as db } from "@/lib/prisma-client"
import { deletionBlocker } from "./documentActions"
import { checkWriter } from "./writerAccess"
import type { Prisma } from "@/generated/client"
import { z } from "zod"
import sanitize from "sanitize-html"
import {
  doc,
  node,
  walk,
  releaseMap,
  validateRelease,
  type Dict,
  type Library,
  type Doc,
  type Workspace,
  type Block,
} from "./model"
import { starter, starters, newDoc } from "./starters"
import { applyStyle } from "./setup"

import { id, documentSchema } from "./documentSchema"
export const command = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("save"),
    generation: z.number().int(),
    changes: z.array(documentSchema),
    deleted: z.array(id),
    label: z.string().max(120).optional(),
  }),
  z.object({
    op: z.literal("revertDraft"),
    generation: z.number().int(),
    id,
    path: z
      .array(z.union([id, z.number().int().nonnegative()]))
      .nonempty()
      .optional(),
  }),
  z.object({ op: z.literal("publish"), generation: z.number().int(), ids: z.array(id).nonempty() }),
  z.object({ op: z.literal("unpublishArticle"), generation: z.number().int(), id }),
  z.object({ op: z.literal("restore"), generation: z.number().int(), version: id }),
  z.object({ op: z.literal("rollback"), generation: z.number().int(), version: id }),
  z.object({ op: z.literal("import"), generation: z.number().int() }),
  z.object({
    op: z.literal("start"),
    starter: z.string(),
    palette: z.enum(["Original", "Clay", "Sea", "Forest", "Night"]).optional(),
    typeface: z.enum(["Original", "Modern", "Editorial", "Studio"]).optional(),
    accent: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
  }),
])
type Tx = Prisma.TransactionClient
export const json = (value: unknown): Prisma.InputJsonValue => JSON.parse(JSON.stringify(value))
export const conflict = "Another editor saved changes. Reload or download your local copy."
const plain = (v: unknown) => sanitize(String(v ?? ""), { allowedTags: [], allowedAttributes: {} })
export function cleanHTML(text: string) {
  return sanitize(text, {
    allowedTags: [...sanitize.defaults.allowedTags, "img", "figure", "figcaption", "h1", "h2"],
    allowedAttributes: { a: ["href", "title"], img: ["src", "alt", "width", "height"] },
    allowProtocolRelative: false,
  })
}
function lexical(value: unknown): string {
  const v = value as { text?: string; children?: unknown[]; root?: unknown; src?: string }
  if (!v) return ""
  return v.root ? lexical(v.root) : v.text || v.src || v.children?.map(lexical).join(" ") || ""
}
export async function originals(siteId: string, tx: Tx = db) {
  const where = { siteId }
  const [site, pages, articles, collections, snippets, categories] = await Promise.all([
    tx.site.findUniqueOrThrow({
      where: { id: siteId },
      select: {
        id: true,
        title: true,
        home_Id: true,
        settings: true,
        theme: true,
        logo: true,
        url: true,
      },
    }),
    tx.page.findMany({ where }),
    tx.article.findMany({ where, include: { author: { select: { name: true } } } }),
    tx.collection.findMany({ where, include: { items: true } }),
    tx.snippet.findMany({ where }),
    tx.category.findMany({ where }),
  ])
  return { site, pages, articles, collections, snippets, categories }
}
function legacySEO(value: unknown): Dict {
  const root = (value || {}) as Record<string, unknown>
  const fields = (root.seo || root) as Record<string, unknown>
  const text = (v: unknown) => (typeof v === "string" ? v : "")
  return {
    seo: text(fields.metaTitle || fields.title),
    description: text(fields.metaDescription || fields.description),
    social: text(fields.ogImage),
  }
}
export function imported(raw: Awaited<ReturnType<typeof originals>>, type: string) {
  const { site, pages, articles, collections, categories } = raw
  const docs = starter(type, site.title)
  if ((site.settings as { mode?: string })?.mode === "cms") docs.site.data.api = "legacy"
  if (articles.length) for (const d of Object.values(docs)) if (d.kind === "article") delete docs[d.id]
  for (const a of articles) {
    if (["DELETED", "BANNED"].includes(a.status)) continue
    const html = cleanHTML(a.html || "")
    const body = html.trim()
      ? node("HTML", { html })
      : node("Text", { text: lexical(a.content) || plain(a.excerpt) })
    body.styles.desktop = { maxWidth: "760px", margin: "auto", padding: "5%", fontSize: "19px" }
    const content = a.content as {
      format?: string
      blocks?: { source: string; label: string }[]
    } | null
    const blocks =
      content?.format === "gutenberg-v1" &&
      Array.isArray(content.blocks) &&
      content.blocks.every((b) => typeof b?.source === "string")
        ? content.blocks.map((b) =>
            node("HTML", { gutenberg: b.source, html: blockHTML(b.source) }, {}, [], b.label || "Block"),
          )
        : [body]
    docs[a.id] = doc(
      "article",
      a.title,
      blocks,
      {
        template: "articleTemplate",
        date: a.createdAt.toISOString(),
        author: a.author.name || "",
        category: categories
          .filter((c) => a.categories.includes(c.id))
          .map((c) => c.name)
          .join(", "),
        excerpt: a.excerpt || "",
        cover: a.cover || "",
        ...legacySEO(a.metadata),
        originalStatus: a.status,
      },
      a.id,
      a.slug,
    )
  }
  for (const p of pages) {
    if (
      p.id === site.home_Id ||
      p.slug === "home" ||
      p.status === "ARCHIVED" ||
      (["article", "articles"].includes(p.slug) && p.locked)
    )
      continue
    const existing = Object.values(docs).find((d) => d.kind === "page" && d.slug === p.slug)
    if (existing) delete docs[existing.id]
    docs[p.id] = doc(
      "page",
      p.title,
      existing?.nodes || [],
      {
        ...legacySEO(p.meta),
        order: String(p.order || 0),
        excerpt: p.excerpt || "",
        originalStatus: p.status,
      },
      p.id,
      p.slug,
    )
  }
  for (const c of collections) {
    const list = newDoc("collection", c.name)
    list.id = c.id
    list.slug = c.slug
    list.nodes[0].p.source = c.id
    const fields = Array.isArray(c.fields) ? (c.fields as Dict[]) : []
    list.fields = fields.map((f, i) => ({
      name: f.label || f.name,
      type: f.type || "text",
      id: "field_" + c.id + "_" + i,
      ...(f.type === "relation" && f.relatedCollectionId ? { target: f.relatedCollectionId } : {}),
    }))
    fields.forEach((f, i) => (list.data["legacy_" + list.fields[i].id] = f.name))
    docs[c.id] = list
    for (const r of c.items) {
      if (r.status === "ARCHIVED") continue
      const data = r.data as Dict
      const item = newDoc("item", String(data.title || data.name || r.slug), c.id)
      item.id = r.id
      item.slug = r.slug
      item.data.originalStatus = r.status
      for (const key of ["cover", "excerpt", "author", "category"])
        if (typeof data[key] === "string") item.data[key] = data[key]
      fields.forEach((f, i) => (item.data[list.fields[i].id] = String(data[f.name] ?? "")))
      docs[r.id] = item
    }
  }
  return docs
}
export async function materialize(siteId: string, map: Dict, tx: Tx = db): Promise<Library> {
  const rows = await tx.studioVersion.findMany({
    where: { siteId, kind: "document", id: { in: Object.values(map) } },
    select: { snapshot: true },
  })
  if (rows.length !== Object.keys(map).length) throw Error("Missing document version")
  return Object.fromEntries(
    rows.map((row) => {
      const d = row.snapshot as unknown as Doc
      return [d.id, d]
    }),
  )
}
export async function published(siteId: string) {
  const s = await db.studioWorkspace.findUnique({ where: { siteId } })
  if (!s?.release) return null
  return materialize(siteId, s.live as Dict)
}
export async function workspace(siteId: string): Promise<Workspace | null> {
  const row = await db.studioWorkspace.findUnique({ where: { siteId } })
  if (!row) return null
  const draft = row.draft as Dict
  return {
    generation: row.generation,
    draft,
    live: row.live as Dict,
    release: row.release,
    docs: await materialize(siteId, draft),
  }
}
export async function history(siteId: string) {
  return db.studioVersion.findMany({
    where: { siteId, kind: { in: ["checkpoint", "release"] } },
    select: { id: true, label: true, kind: true, createdAt: true, author: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  })
}
export function versions(tx: Tx, siteId: string, author: string, integration?:string) {
  const save = async (kind: string, label: string, data: unknown) =>
    (
      await tx.studioVersion.create({
        data: { kind, label, author, siteId, integration, snapshot: json(data) },
        select: { id: true },
      })
    ).id
  async function write(map: Dict, changes: Doc[]) {
    for (const d of changes) {
      const blocks = walk(d.nodes)
      if (new Set(blocks.map((n) => n.id)).size !== blocks.length) throw Error("Duplicate layer")
      for (const n of blocks) {
        if (n.type === "HTML" && n.p.gutenberg) n.p.html = blockHTML(n.p.gutenberg)
        else if (n.p.html) n.p.html = cleanHTML(n.p.html)
        for (const change of Object.values(n.overrides || {}))
          if (change.p?.html) change.p.html = cleanHTML(change.p.html)
      }
      for (const change of Object.values(d.overrides))
        if (change.p?.html) change.p.html = cleanHTML(change.p.html)
      map[d.id] = await save("document", d.title, d)
    }
  }
  return { save, write }
}
export async function initialize(
  tx: Tx,
  siteId: string,
  author: string,
  input: Extract<z.infer<typeof command>, { op: "start" }>,
  raw: Awaited<ReturnType<typeof originals>>,
  customize?: (docs: Library) => void,
) {
  if (!starters.includes(input.starter)) throw Error("Unknown starting point")
  const { save, write } = versions(tx, siteId, author)
  // Keep untouched originals in their own collection and in a private snapshot.
  const archive = JSON.stringify(raw)
  // Split large sites to stay below the MongoDB per-document limit.
  for (let offset = 0; offset < archive.length; offset += 2000000) {
    await save("archive", String(offset), { chunk: archive.slice(offset, offset + 2000000) })
  }
  const draft: Dict = {}
  const initial = imported(raw, input.starter)
  applyStyle(initial.site.data, input)
  customize?.(initial)
  await write(draft, Object.values(initial))
  await save("checkpoint", "Initial draft", draft)
  return tx.studioWorkspace.create({ data: { siteId, draft, live: {} } })
}
export async function change(siteId: string, author: string, request: unknown) {
  // Media uploads increment mediaRevision on the same row as autosaves.
  // Retry only aborted transactions. Each attempt still checks generation.
  for (let attempt = 0; ; attempt++) {
    try {
      return await commit(siteId, author, request)
    } catch (error) {
      // The cached client can belong to a different module instance after a dev reload.
      if (attempt >= 4 || (error as { code?: string } | null)?.code !== "P2034") throw error
      await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt))
    }
  }
}
async function commit(siteId: string, author: string, request: unknown) {
  const input = command.parse(request)
  const raw = input.op === "start" || input.op === "import" ? await originals(siteId) : null
  return db.$transaction(
    async (tx) => {
      const row = await tx.studioWorkspace.findUnique({ where: { siteId } })
      const { save, write } = versions(tx, siteId, author)
      if (input.op === "start" && raw) {
        if (row) throw Error(conflict)
        return initialize(tx, siteId, author, input, raw)
      }
      if (!row || input.op === "start" || row.generation !== input.generation) throw Error(conflict)
      let draft = { ...(row.draft as Dict) },
        live = { ...(row.live as Dict) },
        release = row.release
      if (input.op === "import") {
        const incoming = Object.values(imported(raw!, "Blank")).filter(
          (d) => !draft[d.id] && ["article", "collection", "item", "page"].includes(d.kind),
        )
        await write(draft, incoming)
        await save("checkpoint", "Imported " + incoming.length + " CMS entries", draft)
      } else if (input.op === "save") {
        const site = await tx.site.findUniqueOrThrow({
          where: { id: siteId },
          select: { userId: true, memberIds: true, memberRoles: true },
        })
        if (site.userId !== author || input.deleted.length) {
          const before = await materialize(siteId, draft, tx)
          if (site.userId !== author) {
            if (!site.memberIds.includes(author) ||
                !canSaveDraft(memberRole(site.memberRoles, author), before, input.changes, input.deleted))
              throw Error("Forbidden: You cannot edit these drafts.")
            checkWriter(before, input.changes, input.deleted)
          }
          if (input.deleted.length) {
            const after = { ...before }
            for (const key of input.deleted) delete after[key]
            for (const item of input.changes) after[item.id] = item
            for (const key of input.deleted) {
              if (!before[key] || after[key]) continue
              const reason = deletionBlocker(before[key], after)
              if (reason) throw Error(reason)
            }
          }
        }
        for (const key of input.deleted) delete draft[key]
        await write(draft, input.changes)
        if (!draft.home || !draft.site) throw Error("Home and site settings are required")
        await save("checkpoint", input.label || "Autosave", draft)
      } else if (input.op === "revertDraft") {
        const key = input.id
        if (draft[key] === live[key]) throw Error(conflict)
        const docs = await materialize(siteId, draft, tx)
        const current = docs[key]
        const original = live[key] ? (await materialize(siteId, { [key]: live[key] }, tx))[key] : undefined
        if (!original) {
          if (input.path || !current) throw Error(conflict)
          delete docs[key]
          const reason = deletionBlocker(current, docs)
          if (reason) throw Error(reason)
          delete draft[key]
        } else {
          if (input.path && !current) throw Error(conflict)
          const next = input.path
            ? documentSchema.parse(revertField(original, current, input.path))
            : original
          docs[key] = next
          if (!differences(original, next).length) draft[key] = live[key]
          else await write(draft, [next])
        }
        validateRelease(docs)
        await save(
          "checkpoint",
          ("Revert " + (current || original!).title + " " + (input.path?.join(".") || "")).slice(0, 120),
          draft,
        )
      } else if (input.op === "unpublishArticle") {
        const current = await materialize(siteId, live, tx)
        const article = current[input.id]
        if (!article || article.kind !== "article" || !draft[input.id])
          throw Error("Choose a published article with a draft.")
        delete live[input.id]
        delete current[input.id]
        validateRelease(current)
        release = await save("release", "Unpublished " + article.title.slice(0, 90), live)
      } else if (input.op === "publish") {
        const docs = await materialize(siteId, draft, tx)
        live = releaseMap(docs, draft, live, input.ids)
        const next = await materialize(siteId, live, tx)
        validateRelease(next)
        for (const d of Object.values(next)) {
          if (d.kind === "product" && d.data.digital === "yes")
            await tx.studioAsset.findFirstOrThrow({
              where: { siteId, id: d.data.file, private: true },
              select: { id: true },
            })
        }
        release = await save(
          "release",
          "Published " +
            input.ids
              .map((k) => docs[k]?.title || "removal")
              .join(", ")
              .slice(0, 100),
          live,
        )
      } else {
        const back = await tx.studioVersion.findFirstOrThrow({
          where: {
            siteId,
            id: input.version,
            kind: { in: input.op === "rollback" ? ["release"] : ["release", "checkpoint"] },
          },
        })
        if (input.op === "rollback") {
          live = back.snapshot as Dict
          release = await save("release", "Rolled back to " + back.label, live)
        } else {
          draft = back.snapshot as Dict
          await save("checkpoint", "Restored " + back.label, draft)
        }
      }
      const result = await tx.studioWorkspace.updateMany({
        where: { siteId, generation: row.generation },
        data: { generation: { increment: 1 }, draft, live, release },
      })
      if (!result.count) throw Error(conflict)
      return { draft, live, release, generation: row.generation + 1 }
    },
    { timeout: 30000 },
  )
}
