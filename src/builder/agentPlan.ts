import { teamRoles, type TeamRole } from "./teamRoles"
import { installMobileNav, type NavCheck } from "./agentNavigation"
import { marketSchema, marketSite } from "./marketTemplate"
import { effects } from "./motionCatalog"
import { agentProps } from "./agentProps"
import { librarySchema, type Entry } from "./motionLibrary"
import { estimate } from "../lib/agent-budget"
import {
  easings,
  trackKeys,
  readFrames,
  readProperties,
  encodeProperties,
  trackFor,
  properties,
} from "./timeline"
import { z } from "zod"
import {
  types,
  containers,
  node,
  walk,
  find,
  parent,
  move,
  copy,
  slugify,
  pathOf,
  safeURL,
  type Block,
  type Dict,
  type Library,
  type Doc,
  validateRelease,
} from "./model"
import { newDoc, ensureBlog, storePages } from "./starters"
import { deletionBlocker, duplicateDocument } from "./documentActions"

const id = z
  .string()
  .regex(/^[A-Za-z0-9_-]{1,80}$/)
  .refine((k) => !(k in Object.prototype))
const map = z.record(
  id,
  z.union([z.string().max(30000), z.number(), z.boolean()]).transform(String),
)
const styles = z
  .object({ desktop: map.optional(), tablet: map.optional(), phone: map.optional() })
  .strict()
const patch = {
  name: z.string().max(150).optional(),
  p: map.optional(),
  styles: styles.optional(),
  bind: map.optional(),
}
const destinations = new WeakMap<Block, string>()
const refs = new WeakMap<Block, string>()
const tree: z.ZodType<Block, z.ZodTypeDef, unknown> = z.lazy(() =>
  z
    .object({
      type: z.enum(types),
      ref: id.optional(),
      ...patch,
      children: z.array(tree).optional(),
    })
    .strict()
    .transform((raw, ctx) => {
      try {
        if (raw.type === "HTML" || raw.type === "Component")
          throw Error("Custom code is unavailable in Agent mode.")
        const block = node(raw.type, {}, {}, raw.children, raw.name)
        if (raw.ref) refs.set(block, raw.ref)
        const destination = internalDestination(raw.p)
        if (destination) {
          destinations.set(block, destination)
          delete raw.p!.href
        }
        applyLayer(block, raw)
        return block
      } catch (error) {
        if (!(error instanceof Error)) throw error
        ctx.addIssue({ code: "custom", message: error.message })
        return z.NEVER
      }
    }),
)
const target = { doc: id.optional() }
const position = { parent: id.optional(), index: z.number().int().nonnegative().optional() }
const fields = z
  .array(
    z.object({
      id,
      name: z.string(),
      type: id,
      target: id.optional(),
      required: z.boolean().optional(),
    }),
  )
  .max(100)
const metadata = {
  title: z.string().trim().min(1).max(240).optional(),
  slug: z.string().max(200).optional(),
  data: map.optional(),
  fields: fields.optional(),
}
const setting = z
  .object({
    op: z.literal("settings"),
    title: z.string().trim().min(1).max(70).optional(),
    description: z.string().max(500).optional(),
    indexable: z.boolean().optional(),
    favicon: z.string().max(2048).optional(),
    apple: z.string().max(2048).optional(),
    titleFormat:z.string().trim().max(120).refine(v=>!v||v.includes("{page}")).optional(),
    social: z.string().max(2048).optional(),
  })
  .strict()
export type LiveSettings = z.infer<typeof setting>
const frame = z
  .object({
    at: z.number().int().min(0).max(1000),
    ease: z.enum(easings).optional(),
    curve: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    scale: z.number().optional(),
    rotate: z.number().optional(),
    opacity: z.number().optional(),
    blur: z.number().optional(),
  })
  .strict()
const domainAction = z
  .object({
    op: z.literal("domain"),
    action: z.enum(["connect", "primary", "retry", "disconnect"]),
    host: z
      .string()
      .toLowerCase()
      .regex(/^[a-z0-9.-]{3,242}$/),
    pair: z.boolean().optional(),
  })
  .strict()
export const agentAction = z.union([
  z.object({ op: z.literal("mobileNav"), links: z.array(id).min(2).max(5) }).strict(),
  domainAction,
  z.object({ op: z.literal("marketTemplate"), template: marketSchema.refine(t=>!t.canvas) }).strict(),
  z
    .object({
      op: z.literal("effect"),
      ...target,
      id,
      name: z.string().min(1),
      device: z.enum(["desktop", "tablet", "phone"]).default("desktop"),
    })
    .strict(),
  z.object({ op: z.literal("invite"), role: z.enum(teamRoles).optional(), email: z.string().trim().email().max(254) }).strict(),
  z
    .object({
      op: z.literal("preset"),
      ...target,
      id,
      name: z.string().trim().min(1).max(120),
      device: z.enum(["desktop", "tablet", "phone"]).default("desktop"),
      community: z.boolean().default(false),
    })
    .strict(),
  z
    .object({
      op: z.literal("customWidget"),
      ...target,
      ...position,
      title: z.string().trim().min(1).max(100),
      source: z.string().trim().min(1).max(30000),
      height: z.number().int().min(40).max(2400),
      widget: id.optional(),
    })
    .strict(),
  z
    .object({
      op: z.literal("animate"),
      ...target,
      id,
      property: z.enum(properties),
      device: z.enum(["desktop", "tablet", "phone"]).default("desktop"),
      frames: z.array(frame).max(120),
    })
    .strict(),
  z
    .object({
      op: z.literal("create"),
      ...metadata,
      kind: z.enum(["page", "article", "template", "widget", "product", "collection", "item"]),
      alias: id.optional(),
      collection: id.optional(),
      blocks: z.array(tree).optional(),
    })
    .strict(),
  z.object({ op: z.literal("edit"), ...target, ...metadata }).strict(),
  z.object({ op: z.literal("layer"), ...target, id, ...patch }).strict(),
  z
    .object({
      op: z.enum(["append", "replace"]),
      ...target,
      ...position,
      blocks: z.array(tree).min(1),
    })
    .strict(),
  z.object({ op: z.literal("move"), ...target, id, ...position }).strict(),
  z.object({ op: z.literal("remove"), ...target, id }).strict(),
  z.object({ op: z.literal("duplicate"), ...target, id: id.optional() }).strict(),
  z.object({ op: z.enum(["read", "focus", "publish", "delete"]), ...target }).strict(),
  setting,
])
export const response = z
  .object({ message: z.string().max(12000), actions: z.array(agentAction).max(60) })
  .strict()
const restricted =
  /sandboxSource|secret|pass(word)?|token|key$|(?:^|custom|head|body|footer)script|tracking|html|webhook|credential|customcss|cookie|analytics|integration|private|^code$|^file$|^gutenberg$/i
function internalDestination(p?: Dict) {
  const href = p?.href?.trim()
  return href && !p?.link && /^[\p{L}\p{N}_-]+$/u.test(href) ? href : ""
}
function checkValues(values: Dict, layer = false) {
  for (const [key, value] of Object.entries(values)) {
    if (restricted.test(key) || (layer && !agentProps.has(key)))
      throw Error("Unsupported field: " + key)
    if (layer && key === "locked" && value !== "" && value !== "yes") throw Error("Use yes or an empty string for locked.")
    if (["src", "href", "cover", "poster", "social"].includes(key) && value && !safeURL(value))
      throw Error("Invalid link: " + key)
  }
}
const layerSchema = z.object(patch)
function applyLayer(b: Block, a: z.infer<typeof layerSchema>) {
  if (b.type === "HTML" || b.type === "Component") throw Error("Edit custom code in the editor.")
  if (a.name) b.name = a.name
  if (a.p) {
    checkValues(a.p, true)
    Object.assign(b.p, a.p)
  }
  if (a.bind) {
    for (const k of Object.keys(a.bind))
      if (!agentProps.has(k)) throw Error("Unsupported binding: " + k)
    Object.assign(b.bind, a.bind)
  }
  for (const key of ["desktop", "tablet", "phone"] as const) {
    const delta = a.styles?.[key]
    if (!delta) continue
    if (Object.values(delta).some((v) => /url\s*\(|expression\s*\(|[{};<>\\]/i.test(v)))
      throw Error("Use plain CSS values only.")
    b.styles[key] = { ...b.styles[key], ...delta }
  }
}

export function plan(before: Library, current: string, actions: z.infer<typeof agentAction>[]) {
  let docs = structuredClone(before)
  let market: z.infer<typeof marketSchema> | undefined
  const aliases = new Map<string, string>(),
    logs: string[] = []
  const layerRefs = new Map<string, string>()
  const presets: Entry[] = []
  const sources: string[] = []
  let inviteRole: TeamRole = "Editor"
  let invite = "",
    community = false
  let domain: z.infer<typeof domainAction> | undefined
  let focus = current,
    publish = "",
    review = false,
    settings: LiveSettings | undefined
  const resolve = (key: string) => aliases.get(key) || key
  function pageLink(destination: string) {
    const key = resolve(destination)
    if (Object.hasOwn(docs, key) && pathOf(docs[key], docs)) return key
    const page = Object.values(docs).find((d) => d.kind === "page" && d.slug === destination)
    if (!page) throw Error("Invalid link: href")
    return page.id
  }
  const get = (key: string) => {
    const d = docs[resolve(key)]
    if (!d) throw Error("Unknown document: " + key)
    return d
  }
  let navigation: NavCheck | undefined
  for (const a of actions) {
    if (a.op === "mobileNav") {
      if (actions.length !== 1) throw Error("Use mobileNav alone.")
      const result = installMobileNav(docs, a.links)
      navigation = result.check
      review = result.review
      if (!navigation.pages.includes(focus)) focus = "home"
      logs.push("Mobile navigation · " + navigation.pages.length + " pages")
      continue
    }
    if (a.op === "marketTemplate") {
      if (actions.length !== 1) throw Error("Review a standalone Marketplace template separately.")
      market = a.template
      docs = marketSite(market)
      focus = "home"
      review = true
      break
    }
    if (a.op === "invite") {
      if (actions.length !== 1) throw Error("Review one invitation separately.")
      inviteRole = a.role ?? "Editor"
      invite = a.email
      review = true
      continue
    }
    if (a.op === "domain") {
      if (domain) throw Error("Request one domain change at a time.")
      domain = a
      review = true
      continue
    }
    if (a.op === "settings") {
      review = true
      settings = { ...settings, ...a }
      continue
    }
    if (a.op === "read") throw Error("Inspection must be a separate step.")
    let d: Doc
    if (a.op === "create") {
      if (!a.title) throw Error("A title is required.")
      const collection = a.collection ? get(a.collection) : undefined
      if (a.kind === "item" && collection?.kind !== "collection")
        throw Error("Choose a CMS collection first.")
      d = newDoc(a.kind, a.title, collection?.id)
      if (a.blocks) d.nodes = a.blocks
      if (a.alias) aliases.set(a.alias, d.id)
      docs[d.id] = d
      if (d.kind === "article") ensureBlog(docs)
      if (d.kind === "product") storePages(docs)
    } else d = get(a.doc || focus)
    if (a.op === "customWidget") {
      const w = a.widget ? get(a.widget) : newDoc("widget", a.title)
      if (
        w.kind !== "widget" ||
        (a.widget && (w.nodes.length !== 1 || !w.nodes[0].p.sandboxSource))
      )
        throw Error("Choose an existing sandbox widget.")
      w.nodes = [
        node(
          "HTML",
          { sandboxSource: a.source },
          { width: "100%", height: a.height + "px" },
          [],
          a.title,
        ),
      ]
      docs[w.id] = w
      if (!a.widget) {
        const parentLayer = a.parent ? find(d.nodes, a.parent) : undefined
        if (a.parent && (!parentLayer || !containers.includes(parentLayer.type)))
          throw Error("Invalid widget parent.")
        const list = parentLayer?.children || d.nodes
        list.splice(
          a.index ?? list.length,
          0,
          node("Widget", { widget: w.id }, { width: "100%" }, [], a.title),
        )
      }
      sources.push(a.source)
      logs.push("Sandbox widget · " + w.title)
      review = true
      focus = d.id
      continue
    }
    if (a.op === "preset") {
      if (presets.length) throw Error("Save one preset at a time.")
      const item = find(d.nodes, layerRefs.get(a.id) || a.id)
      if (!item) throw Error("Select an animated layer.")
      const tracks = readProperties(trackFor(item.p, a.device))
      const keys = properties.flatMap((prop) =>
        tracks[prop].map((frame) => ({ id: item.id, time: frame.at, prop, frame })),
      )
      if (!keys.length) throw Error("The selected layer has no keyframes.")
      presets.push(...librarySchema.parse([{ name: a.name, keys }]))
      community = a.community
      review = true
      continue
    }
    if ("blocks" in a && a.blocks) {
      for (const b of walk(a.blocks)) {
        const destination = destinations.get(b)
        if (destination) b.p.link = pageLink(destination)
        const ref = refs.get(b)
        if (ref) {
          if (layerRefs.has(ref) || find(d.nodes, ref)) throw Error("Use unique layer references.")
          layerRefs.set(ref, b.id)
        }
        for (const k of ["link", "record", "source", "widget"]) if (b.p[k]) b.p[k] = resolve(b.p[k])
      }
    }
    if (a.op === "publish") {
      publish = d.id
      continue
    }
    if (d.kind !== "site") focus = d.id
    if (a.op === "focus") continue
    logs.push(a.op + " · " + d.title)
    if (a.op === "edit" || a.op === "create") {
      if (a.title) d.title = a.title
      if (a.slug !== undefined || a.op === "create") {
        if (d.id === "home") throw Error("The homepage path is fixed.")
        d.slug = slugify(a.slug || d.title) || d.id
        const root = d.slug
        let i = 1
        while (
          pathOf(d, docs) &&
          Object.values(docs).some((o) => o.id !== d.id && pathOf(o, docs) === pathOf(d, docs))
        )
          d.slug = root + "-" + ++i
      }
      if (a.data) {
        checkValues(a.data)
        for (const [k, v] of Object.entries(a.data))
          d.data[k] = ["template", "parent", "collection", "detail"].includes(k) ? resolve(v) : v
      }
      if (a.fields) {
        review = true
        d.fields = a.fields
      }
    } else if (a.op === "delete") {
      const blocked = deletionBlocker(d, docs)
      if (blocked) throw Error(blocked)
      review = true
      delete docs[d.id]
      focus = "home"
    } else if (a.op === "duplicate" && !a.id) {
      const duplicate = duplicateDocument(d, docs)
      docs[duplicate.id] = duplicate
      focus = duplicate.id
    } else if (a.op === "replace") {
      review = true
      d.nodes = a.blocks
    } else {
      const item = "id" in a && a.id ? find(d.nodes, layerRefs.get(a.id) || a.id) : undefined
      if ("id" in a && !item) throw Error("Layer not found. Inspect the document again.")
      const dest = "parent" in a && a.parent ? find(d.nodes, a.parent) : undefined
      if ("parent" in a && a.parent && (!dest || !containers.includes(dest.type)))
        throw Error("Invalid parent layer.")
      const children = dest?.children || d.nodes
      if (a.op === "append") children.splice(a.index ?? children.length, 0, ...a.blocks)
      else if (item) {
        if (item.p.locked && (a.op === "move" || a.op === "remove")) throw Error("Unlock the layer before moving or deleting it.")
        if (a.op === "layer" && a.p?.locked === "" && item.p.locked) review = true
        const siblings = parent(d.nodes, item.id)?.children || d.nodes
        if (a.op === "effect") {
          const effect = effects.find((e) => e.name.toLowerCase() === a.name.toLowerCase())
          if (!effect) throw Error("Unknown motion effect.")
          const tracks = readProperties(trackFor(item.p, a.device))
          for (const prop of properties) {
            const frames = effect.keys.filter((k) => k.prop === prop).map((k) => k.frame)
            if (frames.length) tracks[prop] = frames
          }
          item.p[trackKeys[a.device]] = encodeProperties(tracks)
        }
        if (a.op === "animate") {
          const tracks = readProperties(trackFor(item.p, a.device))
          tracks[a.property] = readFrames(JSON.stringify(a.frames))
          if (!a.frames.length) review = true
          item.p[trackKeys[a.device]] = encodeProperties(tracks)
        }
        if (a.op === "layer") {
          const destination = internalDestination(a.p)
          if (destination) applyLayer(item, { ...a, p: { ...a.p, href: "", link: pageLink(destination) } })
          else if (a.p?.link) applyLayer(item, { ...a, p: { ...a.p, link: resolve(a.p.link) } })
          else if (a.p?.href && a.p.link === undefined) applyLayer(item, { ...a, p: { ...a.p, link: "" } })
          else applyLayer(item, a)
        }
        if (a.op === "duplicate") siblings.splice(siblings.indexOf(item) + 1, 0, ...copy([item]))
        if (a.op === "remove") {
          review = true
          siblings.splice(siblings.indexOf(item), 1)
        }
        if (a.op === "move") {
          if (find([item], a.parent || "")) throw Error("A layer cannot contain itself.")
          move(d.nodes, item.id, a.parent || "", a.index ?? children.length)
        }
      }
    }
  }
  const changed = market
    ? []
    : [...new Set([...Object.keys(before), ...Object.keys(docs)])].filter(
        (k) => JSON.stringify(before[k]) !== JSON.stringify(docs[k]),
      )
  if (domain && actions.length > 1) throw Error("Review domain changes separately.")
  if (changed.length) {
    let validBefore = true
    try {
      validateRelease(before)
    } catch {
      validBefore = false
    }
    if (validBefore) validateRelease(docs)
  }
  if (publish && !docs[publish]) throw Error("Cannot publish a removed document.")
  return {
    market,
    navigation,
    docs,
    focus,
    logs,
    changed,
    review,
    publish,
    settings,
    domain,
    invite,
    inviteRole,
    presets,
    community,
    sources,
  }
}

function visible(values: Dict) {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([k, v]) =>
        !restricted.test(k) && typeof v === "string" && v.length < 5000 && !v.startsWith("data:"),
    ),
  )
}
export function context(
  docs: Library,
  current: string,
  reads: string[],
  selected: string,
  assets: unknown[],
  budget = 6600,
  task = "",
  pinDoc = "",
) {
  const index: unknown[] = [],
    details: unknown[] = [],
    media: unknown[] = []
  const payload = { current, selected, index, details, assets: media, partial: false }
  let left = budget - estimate(JSON.stringify(payload)) - 10
  function add(list: unknown[], item: unknown, floor = 0) {
    const n = estimate(JSON.stringify(item)) + 1
    if (left - n < floor) {
      payload.partial = true
      return false
    }
    list.push(item)
    left -= n
    return true
  }
  const keywords = task
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3)
    .slice(-40)
  const all = Object.values(docs)
  const ranked = all
    .map((d) => ({
      d,
      rank: keywords.some((w) => (d.title + " " + d.slug).toLowerCase().includes(w)) ? 1 : 0,
    }))
    .sort((a, b) => b.rank - a.rank)
  const focused = !!pinDoc && !reads.length
  const ids = [...new Set([pinDoc, ...reads, current, "site"].filter(Boolean))]
  const records = ids.flatMap((id) => {
    const d = docs[id]
    if (!d) return []
    const nodes: unknown[] = []
    const item = { id, kind: d.kind, title: d.title.slice(0, 100), nodes }
    if (!add(details, item)) return []
    return [{ d, nodes, item }]
  })
  function layer(b: Block, parent?: string, full = false) {
    const base = {
      id: b.id,
      type: b.type,
      sandboxWidget: b.p.sandboxSource ? true : undefined,
      parent,
      name: b.name !== b.type ? b.name : undefined,
    }
    const fields = visible(b.p)
    if (!full) return { ...base, text: fields.text?.slice(0, 90) }
    return {
      ...base,
      p: Object.keys(fields).length ? fields : undefined,
      styles: Object.keys(b.styles).length ? b.styles : undefined,
      bind: Object.keys(b.bind).length ? b.bind : undefined,
    }
  }
  for (const { d, nodes } of records) {
    if (!selected || (pinDoc && d.id !== pinDoc)) continue
    const target = find(d.nodes, selected)
    if (!target) continue
    const par = parent(d.nodes, selected)?.id
    if (!add(nodes, layer(target, par, true)) && !add(nodes, layer(target, par)))
      throw Error("Increase the context window to include the selected layer.")
  }
  const mediaFloor = left - Math.min(1200, left * 0.25)
  for (const asset of assets) if (!add(media, asset, mediaFloor)) break
  const indexFloor = left - Math.min(focused ? 350 : 1600, left * 0.3)
  for (const { d } of ranked) {
    if (ids.includes(d.id)) continue
    if (
      !add(
        index,
        { id: d.id, kind: d.kind, title: d.title.slice(0, 90), slug: d.slug.slice(0, 100) },
        indexFloor,
      )
    )
      break
  }
  for (const { d, item } of records) {
    const data = visible(d.data)
    const extra = {
      data: Object.keys(data).length ? data : undefined,
      fields: d.fields?.length ? d.fields : undefined,
    }
    const cost = estimate(JSON.stringify(extra)) + 1
    if (cost < left * 0.35 && (!focused || d.id === "site")) {
      Object.assign(item, extra)
      left -= cost
    } else if (cost > 2) payload.partial = true
  }
  for (const { d, nodes } of records) {
    if (focused) {
      payload.partial = true
      continue
    }
    function visit(blocks: Block[], parentId?: string) {
      for (const b of blocks) {
        if (left < 24) {
          payload.partial = true
          return
        }
        if (b.id !== selected || (pinDoc && pinDoc !== d.id)) {
          const full = reads.includes(d.id) || (!selected && d.id === current)
          if (!full || !add(nodes, layer(b, parentId, true), Math.min(500, budget * 0.15)))
            add(nodes, layer(b, parentId))
        }
        visit(b.children, b.id)
      }
    }
    visit(d.nodes)
  }
  return JSON.stringify(payload)
}

// Zod reports the entire action union when a nested block fails validation.
export function editIssue(error: z.ZodError) {
  const first = error.issues[0]
  if (first.code !== "invalid_union") return first
  const matching = first.unionErrors.find((branch) =>
    branch.issues.every((issue) => issue.path[first.path.length] !== "op"),
  )
  return matching?.issues[0] ?? first
}

export function editFeedback(reason: string) {
  if (reason.startsWith("Select a widget for "))
    return "Nothing applied. Regenerate all actions. Create a native widget with alias first, then use that exact alias in each Widget p.widget."
  const hint = reason.startsWith("Invalid link: href")
    ? "For navigation use p.link with an existing document ID. Use p.href only for /paths, #anchors, https://, mailto: or tel: URLs."
    : reason.slice(0, 160)
  return "Nothing applied. Regenerate the complete original request with valid actions. " + hint
}
