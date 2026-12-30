import assert from "node:assert/strict"
import { after, test } from "node:test"
import { prismaClient as db } from "../src/lib/prisma-client"
import { makePreview, listPreviews, recordPreviewOpen, removePreview } from "../src/builder/sharedPreview"
import { change, workspace, published, history } from "../src/builder/repository"
import { confirmPayment, expire, reserve, priceKey } from "../src/builder/commerce"
import { quote } from "../src/builder/cart"
import {
  checkMediaLimit,
  createMediaFolder,
  copyMedia,
  editMediaFolder,
  moveMedia,
  uploadMedia,
  mediaLibrary,
  deleteMedia,
  updateMedia,
} from "../src/builder/mediaStore"
import { readFile } from "node:fs/promises"
import { nanoid } from "nanoid"
import type { Library } from "../src/builder/model"

test("private drafts, atomic releases, conflict detection, tenant isolation and stock", async () => {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || ""))
    throw Error("Use a disposable local meincheck replica set")
  const id = nanoid(8).toLowerCase()
  const create = async (s: string) => {
    const user = await db.user.create({ data: { email: s + "@example.invalid", name: s } })
    const site = await db.site.create({
      data: { title: s, url: "http://" + s + ".localhost", subdomain: s, userId: user.id },
    })
    return { user, site }
  }
  const a = await create("a" + id),
    b = await create("b" + id)
  try {
    for (const { user, site } of [a, b]) {
      await db.article.create({
        data: {
          siteId: site.id,
          authorId: user.id,
          title: site.title,
          slug: "same",
          html: "<p>Original</p>",
          authorIds: [],
          categories: [],
        },
      })
      await change(site.id, user.id, { op: "start", starter: "Blog" })
      const state = (await workspace(site.id))!
      assert.equal(await published(site.id), null)
      await change(site.id, user.id, { op: "publish", generation: 0, ids: Object.keys(state.docs) })
    }
    const siteId = a.site.id
    const preview = (await makePreview(siteId, a.user.id, 1))!
    await recordPreviewOpen(preview, a.user.id)
    await recordPreviewOpen(preview + "invalid")
    const [unopened] = await listPreviews(siteId, a.user.id)
    assert.equal(unopened.opens, 0)
    assert.equal(unopened.lastOpened, null)
    await Promise.all([recordPreviewOpen(preview), recordPreviewOpen(preview)])
    const [opened] = await listPreviews(siteId, a.user.id)
    assert.equal(opened.opens, 2)
    assert.ok(opened.lastOpened)
    await removePreview(siteId, a.user.id, opened.id)
    await recordPreviewOpen(preview)
    assert.deepEqual(await listPreviews(siteId, a.user.id), [])
    const bytes = await readFile("public/images/templates/blue.webp")
    const file = new File([new Uint8Array(bytes)], "image.webp", { type: "image/webp" })
    await assert.rejects(
      uploadMedia(siteId, new File(["not an image"], "bad.png", { type: "image/png" })),
      /does not match/,
    )
    await assert.rejects(
      uploadMedia(siteId, new File([new Uint8Array(4_000_001)], "large.png", { type: "image/png" })),
      /4 MB/,
    )
    const [image, duplicate] = await Promise.all([uploadMedia(siteId, file), uploadMedia(siteId, file)])
    await db.studioAsset.create({
      data: { name: "private", mime: "image/webp", data: bytes, private: true, siteId },
    })
    const library = await mediaLibrary(siteId, a.user.id)
    assert.equal(library.used, 2 * bytes.length)
    assert.equal(library.limit, 250_000_000)
    assert.equal(library.plan, "Free")
    assert.equal(library.items.length, 2)
    assert.doesNotThrow(() => checkMediaLimit("Free", library.limit - 1, 1))
    assert.throws(() => checkMediaLimit("Free", library.limit - 1, 2), /full/)
    assert.equal((await mediaLibrary(b.site.id, b.user.id)).used, 0)
    await assert.rejects(updateMedia(b.site.id, { id: image.id, name: "wrong site", alt: "", caption: "" }))
    await createMediaFolder(siteId, "Coast")
    await assert.rejects(createMediaFolder(siteId, "coast"))
    const ids = [image.id, duplicate.id]
    await moveMedia(siteId, ids, "Coast")
    const moved = await mediaLibrary(siteId, a.user.id)
    assert.deepEqual(moved.folders, ["Coast"])
    assert.deepEqual(
      moved.items.map((i) => i.src),
      library.items.map((i) => i.src),
    )
    assert.ok(moved.items.every((i) => i.folder === "Coast"))
    await assert.rejects(moveMedia(b.site.id, ids, null))
    await assert.rejects(moveMedia(siteId, ids, "Missing"))
    await createMediaFolder(siteId, "North", "Coast")
    await createMediaFolder(siteId, "Harbour", "Coast/North")
    await moveMedia(siteId, [image.id], "Coast/North/Harbour")
    await createMediaFolder(siteId, "Archive")
    await assert.rejects(copyMedia(siteId, { source: "Coast", destination: "Coast/North" }))
    await assert.rejects(copyMedia(b.site.id, { source: ids, destination: null }))
    const treeCopy = await copyMedia(siteId, { source: "Coast", destination: null })
    assert.equal(treeCopy.root, "Coast copy")
    const copied = await mediaLibrary(siteId, a.user.id)
    assert.equal(copied.used, library.used * 2)
    assert.ok(copied.items.some((i) => i.folder === "Coast copy/North/Harbour" && i.src !== image.src))
    assert.ok(copied.items.some((i) => i.folder === "Coast copy" && i.src !== duplicate.src))
    await deleteMedia(siteId, treeCopy.ids)
    const moveFolder = (source: string, parent: string | null) =>
      editMediaFolder(siteId, { op: "mediaFolderMove", source, parent })
    await assert.rejects(moveFolder("Coast", "Coast/North/Harbour"), /itself/)
    await assert.rejects(moveFolder("Coast", "Missing"))
    await moveFolder("Coast", "Archive")
    await editMediaFolder(siteId, { op: "mediaFolderRename", source: "Archive/Coast", name: "Sea" })
    await createMediaFolder(siteId, "North", "Archive")
    const deleteFolder = (source: string) => editMediaFolder(siteId, { op: "mediaFolderDelete", source })
    await assert.rejects(deleteFolder("Archive/Sea"), /already exists/)
    await deleteFolder("Archive/North")
    await deleteFolder("Archive/Sea")
    const promoted = await mediaLibrary(siteId, a.user.id)
    assert.equal(promoted.items.find((i) => i.id === image.id)?.folder, "Archive/North/Harbour")
    assert.equal(promoted.items.find((i) => i.id === duplicate.id)?.folder, "Archive")
    assert.deepEqual(
      promoted.items.map((i) => i.src),
      library.items.map((i) => i.src),
    )
    await deleteFolder("Archive")
    await createMediaFolder(siteId, "Coast")
    await moveMedia(siteId, ids, null)
    const extra = await uploadMedia(siteId, file, "", "", undefined, "Coast")
    await assert.rejects(deleteMedia(siteId, [extra.id, b.site.id]))
    await db.article.updateMany({ where: { siteId }, data: { cover: duplicate.src } })
    await assert.rejects(deleteMedia(siteId, [extra.id, duplicate.id]), /Used by/)
    await db.article.updateMany({ where: { siteId }, data: { cover: null } })
    await deleteMedia(siteId, [duplicate.id, extra.id])
    assert.equal((await mediaLibrary(siteId, a.user.id)).used, bytes.length)
    const run = (input: unknown) => change(siteId, a.user.id, input)
    const first = (await workspace(siteId))!,
      article = Object.values(first.docs).find((d) => d.kind === "article")!
    const original = first.release
    assert.equal((await published(b.site.id))![article.id], undefined)
    const other = (await workspace(b.site.id))!
    const second = Object.values(other.docs).find((d) => d.kind === "article")!
    await assert.rejects(
      change(b.site.id, b.user.id, {
        op: "unpublishArticle",
        generation: other.generation,
        id: "home",
      }),
      /published article/,
    )
    await change(b.site.id, b.user.id, {
      op: "unpublishArticle",
      generation: other.generation,
      id: second.id,
    })
    assert.equal((await published(b.site.id))![second.id], undefined)
    assert.equal((await workspace(b.site.id))!.docs[second.id].title, second.title)
    const newer = { ...article, title: "Draft B" }
    await run({
      op: "save",
      changes: [newer, { ...first.docs.about, title: "Private edit" }],
      deleted: [],
      generation: 1,
    })
    await assert.rejects(run({ op: "save", generation: 1, changes: [], deleted: [] }), /Another editor/)
    assert.equal((await published(siteId))![article.id].title, a.site.title)
    await run({ op: "publish", ids: [article.id], generation: 2 })
    assert.equal((await published(siteId))!.about.title, "About")
    assert.equal((await published(siteId))![article.id].title, "Draft B")
    await run({ op: "save", generation: 3, changes: [{ ...newer, slug: "" }], deleted: [] })
    await assert.rejects(run({ op: "publish", generation: 4, ids: [article.id] }), /path/)
    assert.equal((await published(siteId))![article.id].title, "Draft B")
    await run({ op: "rollback", generation: 4, version: original })
    assert.equal((await published(siteId))![article.id].title, a.site.title)
    assert.equal((await workspace(siteId))!.docs.about.title, "Private edit")
    await assert.rejects(run({ op: "restore", generation: 5, version: (await history(b.site.id))[0].id }))
    await assert.rejects(
      run({ op: "save", generation: 5, deleted: ["articleTemplate"], changes: [] }),
      /required part/,
    )
    await run({ op: "save", generation: 5, deleted: [article.id], changes: [] })
    assert.equal((await workspace(siteId))!.docs[article.id], undefined)
    assert.equal((await published(siteId))![article.id].title, a.site.title)
    await run({ op: "publish", generation: 6, ids: [article.id] })
    assert.equal((await published(siteId))![article.id], undefined)
    const docs = (await published(siteId)) as Library
    docs.book = { ...article, kind: "product", id: "book", data: { price: "1650" } }
    const cart = [{ product: "book", variant: "Standard", qty: 1 }]
    const buyer = { name: "A", address: "Example", country: "GR", email: "buyer@example.invalid" }
    const input = { cart, buyer, price: priceKey(quote(docs, cart, "GR")) }
    await db.studioStock.create({ data: { siteId, sku: "book:Standard", available: 1 } })
    await assert.rejects(reserve(siteId, docs, { ...input, price: "wrong" }))
    const results = await Promise.allSettled([reserve(siteId, docs, input), reserve(siteId, docs, input)])
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1)
    const order = await db.studioOrder.findFirstOrThrow({ where: { siteId } })
    await db.studioOrder.update({ where: { id: order.id }, data: { expires: new Date(0) } })
    await expire(siteId)
    await expire(siteId)
    assert.equal((await db.studioStock.findFirstOrThrow({ where: { siteId } })).available, 1)
    const paid = await reserve(siteId, docs, input)
    for (const ref of ["one", "two"]) {
      const attempt = await db.studioPayment.create({
        data: {
          siteId,
          reference: ref,
          mode: "test",
          provider: "Stripe",
          state: "pending",
          orderId: paid.id,
        },
      })
      await confirmPayment(siteId, attempt.id, ref)
      await confirmPayment(siteId, attempt.id, ref)
    }
    assert.equal(await db.studioEvent.count({ where: { siteId, kind: "confirmation" } }), 1)
    assert.equal(await db.studioEvent.count({ where: { siteId, kind: "payment review" } }), 1)
    assert.equal((await db.studioStock.findFirstOrThrow({ where: { siteId } })).available, 0)
  } finally {
    for (const { user, site } of [a, b]) {
      const where = { siteId: site.id }
      await db.studioAsset.deleteMany({ where })
      await db.studioStock.deleteMany({ where })
      await db.studioOrder.deleteMany({ where })
      await db.studioPayment.deleteMany({ where })
      await db.studioEvent.deleteMany({ where })
      await db.studioWorkspace.deleteMany({ where })
      await db.studioVersion.deleteMany({ where })
      await db.article.deleteMany({ where })
      await db.site.delete({ where: { id: site.id } })
      await db.user.delete({ where: { id: user.id } })
    }
  }
})

import { draftCredits } from "../src/builder/draftCredits"

test("draft revert preserves unrelated edits and live content and rejects stale revisions", async () => {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || ""))
    throw Error("Use a disposable local meincheck replica set")
  const name = "revert" + nanoid(8).toLowerCase()
  const user = await db.user.create({ data: { email: name + "@example.invalid", name } })
  const site = await db.site.create({
    data: { title: name, url: "http://" + name + ".localhost", subdomain: name, userId: user.id },
  })
  const siteId = site.id
  const run = (input: unknown) => change(siteId, user.id, input)
  try {
    await run({ op: "start", starter: "Blank" })
    const { docs } = (await workspace(siteId))!
    const { live } = await run({ op: "publish", generation: 0, ids: Object.keys(docs) })
    const home = docs.home
    const edited = { ...home, title: "Test draft", data: { ...home.data, extra: "retain" } }
    await run({ op: "save", generation: 1, changes: [edited], deleted: [] })
    const credits = await draftCredits(siteId, "home", 2)
    assert.deepEqual(
      credits.map((c) => c?.name),
      [name, name],
    )
    const revert = { op: "revertDraft", generation: 2, id: "home", path: ["title"] }
    await run(revert)
    await assert.rejects(run(revert))
    const after = (await workspace(siteId))!
    assert.equal(after.docs.home.title, home.title)
    assert.equal(after.docs.home.data.extra, "retain")
    assert.deepEqual(after.live, live)
    await run({ op: "revertDraft", generation: 3, id: "home" })
    assert.deepEqual((await workspace(siteId))!.draft, live)
    assert.deepEqual(await published(siteId), docs)
  } finally {
    await db.studioWorkspace.deleteMany({ where: { siteId } })
    await db.studioVersion.deleteMany({ where: { siteId } })
    await db.site.delete({ where: { id: siteId } })
    await db.user.delete({ where: { id: user.id } })
  }
})

import { serve, charge } from "../src/builder/contentGateway"
import { quota } from "../src/builder/contentV2"
import { guideHome } from "../src/builder/siteApiGuide"

test("Sites API isolates drafts, revalidates releases and shares a resettable quota", async () => {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || ""))
    throw Error("Use a disposable local meincheck replica set")
  const name = "api" + nanoid(8).toLowerCase()
  const user = await db.user.create({ data: { email: name + "@example.invalid", name } })
  const site = await db.site.create({
    data: { title: name, url: "http://" + name + ".localhost", subdomain: name, userId: user.id },
  })
  const siteId = site.id
  const run = (input: unknown) => change(siteId, user.id, input)
  const get = (path: string, headers?: Record<string, string>) =>
    serve(new Request("http://localhost/" + path, { headers }), siteId, path.split("?")[0].split("/"))
  try {
    await run({ op: "start", starter: "Blank" })
    assert.equal((await get("site")).status, 404)
    const w = (await workspace(siteId))!
    await run({ op: "publish", generation: 0, ids: Object.keys(w.docs) })
    const first = await get("pages")
    assert.equal(first.status, 200)
    assert.equal(first.headers.get("x-cache"), "MISS")
    const tag = first.headers.get("etag")!
    assert.equal((await get("pages", { "if-none-match": tag })).status, 304)
    await run({ op: "save", generation: 1, changes: [guideHome()], deleted: [] })
    assert.equal((await get("pages", { "if-none-match": tag })).status, 304)
    await run({ op: "publish", generation: 2, ids: ["home"] })
    const changed = await get("pages", { "if-none-match": tag })
    assert.equal(changed.status, 200)
    assert.equal(
      (await changed.json()).data.find((d: { id: string }) => d.id === "home").title,
      "Sites API",
    )
    assert.equal((await get("pages/home")).headers.get("x-cache"), "HIT")
    assert.equal((await get("pages?limit=101")).status, 400)
    assert.equal((await get("search?q=sites")).status, 200)
    assert.equal((await get("pages?limit=5&limit=1")).status, 400)
    assert.equal((await get("pages", { authorization: "Bearer sample" })).status, 400)
    assert.equal((await get("openapi.json")).status, 200)
    const now = Date.now()
    await db.$runCommandRaw({
      update: "SiteApiWindow",
      updates: [{ q: { _id: siteId }, u: { $set: { count: quota, window: Math.floor(now / 60000) } } }],
    })
    const limited = await get("site")
    assert.equal(limited.status, 429)
    assert.ok(Number(limited.headers.get("Retry-After")) > 0)
    const batch = await Promise.all(Array.from({ length: 6 }, () => charge(siteId, now + 60000)))
    assert.deepEqual(batch.map((b) => b.count).sort(), [1, 2, 3, 4, 5, 6])
  } finally {
    await db.$runCommandRaw({ delete: "SiteApiWindow", deletes: [{ q: { _id: siteId }, limit: 1 }] })
    await db.studioWorkspace.deleteMany({ where: { siteId } })
    await db.studioVersion.deleteMany({ where: { siteId } })
    await db.site.delete({ where: { id: siteId } })
    await db.user.delete({ where: { id: user.id } })
  }
})
after(async () => {
  await db.$disconnect()
})

import { issueKey, listKeys, revokeKey } from "../src/builder/siteKeys"
import { writeContent } from "../src/builder/contentWrite"
test("scoped write keys mutate only drafts, respect revocation and preserve published content", async () => {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || ""))
    throw Error("Use a disposable local meincheck replica set")
  const name = "write" + nanoid(8).toLowerCase()
  const user = await db.user.create({ data: { email: name + "@example.invalid", name } })
  const site = await db.site.create({
    data: { title: name, url: "http://" + name + ".localhost", subdomain: name, userId: user.id },
  })
  const siteId = site.id
  try {
    await change(siteId, user.id, { op: "start", starter: "Blank" })
    const w = (await workspace(siteId))!
    await change(siteId, user.id, { op: "publish", generation: 0, ids: Object.keys(w.docs) })
    const original = await published(siteId)
    const scopes = [
      "articles:create",
      "articles:update",
      "articles:delete",
      "collections:create",
      "collections:update",
      "collections:delete",
      "items:create",
      "items:delete",
      "pages:create",
      "pages:update",
      "pages:delete",
    ]
    const { token, handle } = await issueKey(siteId, user.id, { name: "Test", days: 7, scopes })
    assert.ok(!JSON.stringify(await listKeys(siteId, user.id)).includes(token))
    const call = (
      method: string,
      path: string,
      body?: unknown,
      match?: string,
      secret = token,
      tenant = siteId,
    ) =>
      writeContent(
        new Request("http://localhost/" + path, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + secret,
            ...(match ? { "If-Match": match } : {}),
          },
          body: JSON.stringify(body),
        }),
        tenant,
        path.split("/"),
      )
    assert.equal((await call("POST", "articles", {}, "", "bad")).status, 401)
    assert.equal((await call("POST", "articles", {}, "", token, user.id)).status, 401)
    assert.equal((await call("POST", "products", { title: "No" })).status, 403)
    assert.equal((await call("DELETE", "pages/home")).status, 409)
    assert.equal((await call("POST", "articles", { title: "A", nodes: [] })).status, 422)
    for (const resource of ["articles", "pages"]) {
      const res = await call("POST", resource, { title: "API test", text: "A" })
      assert.equal(res.status, 201)
      const { data } = await res.json()
      const path = resource + "/" + data.id
      assert.equal((await call("PATCH", path, { text: "B" }, '"old"')).status, 412)
      assert.equal((await call("PATCH", path, { text: "B" }, '"' + data.revision + '"')).status, 200)
      assert.equal((await workspace(siteId))!.docs[data.id].nodes[0].p.text, "B")
      assert.equal((await call("DELETE", path)).status, 200)
    }
    const c = await call("POST", "collections", {
      title: "Places",
      fields: [{ name: "City", type: "text" }],
    })
    assert.equal(c.status, 201)
    const parent = (await c.json()).data
    const item = await call("POST", "items", {
      title: "Entry",
      collection: parent.id,
      values: { [parent.fields[0].id]: "Athens" },
    })
    assert.equal(item.status, 201)
    assert.equal((await call("DELETE", "collections/" + parent.id)).status, 409)
    assert.equal((await call("DELETE", "items/" + (await item.json()).data.id)).status, 200)
    assert.equal((await call("DELETE", "collections/" + parent.id)).status, 200)
    assert.deepEqual(await published(siteId), original)
    await revokeKey(siteId, user.id, handle)
    assert.equal((await call("POST", "pages", { title: "No" })).status, 401)
  } finally {
    await db.siteWriteKey.deleteMany({ where: { siteId } })
    await db.studioWorkspace.deleteMany({ where: { siteId } })
    await db.studioVersion.deleteMany({ where: { siteId } })
    await db.site.delete({ where: { id: siteId } })
    await db.user.delete({ where: { id: user.id } })
  }
})
