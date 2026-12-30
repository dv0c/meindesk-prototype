import {draftCredits} from "@/builder/draftCredits"
import {id as documentId} from "@/builder/documentSchema"
import {broadcast} from "@/builder/canvasRoom"
import {
  requireAuth,
  requireSiteAccess,
  requireSiteOwnership,
  createErrorResponse,
} from "@/lib/security/route-auth"
import {
  createMediaFolder,
  copyMedia,
  editMediaFolder,
  moveMedia,
  mediaLibrary,
  uploadMedia,
  updateMedia,
  deleteMedia,
} from "@/builder/mediaStore"
import { previewToken } from "@/builder/access"
import { db } from "@/lib/db"
import { change, history, workspace, materialize, conflict } from "@/builder/repository"
import { ZodError } from "zod"
import { manage } from "@/builder/commerce"
import { triggerFrontendRevalidate } from "@/lib/frontend-revalidate"
import { revalidatePath } from "next/cache"
type Params = { params: Promise<{ siteId: string }> }
export async function GET(req: Request, { params }: Params) {
  try {
    const { siteId } = await params
    const { user } = await requireAuth()
    await requireSiteAccess(siteId, user.id)
    const key = new URL(req.url).searchParams.get("get")
    if (key === "archive" || key === "manage") {
      await requireSiteOwnership(siteId, user.id)
      if (key === "manage") return Response.json(await manage(siteId))
      const archive = await db.studioVersion.findMany({ where: { siteId, kind: "archive" } })
      if (!archive.length) return new Response(null, { status: 404 })
      const raw = archive
        .sort((a, b) => Number(a.label) - Number(b.label))
        .map((row) => (row.snapshot as { chunk?: string }).chunk || JSON.stringify(row.snapshot))
        .join("")
      return new Response(raw, {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "private, no-store",
          "Content-Disposition": 'attachment; filename="original-site.json"',
        },
      })
    }
    if (key === "history") return Response.json(await history(siteId))
    if (key === "bucket")
      return Response.json(await mediaLibrary(siteId, user.id), {
        headers: { "Cache-Control": "private, no-store" },
      })
    if (key === "assets")
      return Response.json(
        await db.studioAsset.findMany({
          where: { siteId, private: false, mime: { startsWith: "image/" } },
          select: { id: true, name: true, alt: true },
        }),
      )
    const w = await workspace(siteId)
    if (key === "live") return Response.json(w ? await materialize(siteId, w.live) : {})
    return Response.json(w)
  } catch (e) {
    return createErrorResponse(e)
  }
}
export async function POST(req: Request, { params }: Params) {
  try {
    const { siteId } = await params
    const { user } = await requireAuth()
    const { role } = await requireSiteAccess(siteId, user.id)
    if (req.headers.get("content-type")?.includes("multipart/form-data")) {
      if (role === "Reviewer" || role === "Writer") throw Error("Forbidden: Editor permission required")
      const data = await req.formData()
      const file = data.get("file"),
        restricted = data.has("private")
      if (restricted) await requireSiteOwnership(siteId, user.id)
      if (!(file instanceof File) || file.size > 4000000 || !file.size)
        return Response.json({ error: "Choose a valid file up to 4 MB" }, { status: 400 })
      if (data.has("replace")) {
        await requireSiteOwnership(siteId, user.id)
        return Response.json(
          await uploadMedia(siteId, file, "", "", {
            id: String(data.get("replace")),
            version: String(data.get("version")),
          }),
        )
      }
      if (!restricted)
        return Response.json(
          await uploadMedia(
            siteId,
            file,
            String(data.get("alt") || ""),
            String(data.get("caption") || ""),
            undefined,
            data.get("folder"),
          ),
        )
      return Response.json(
        await db.studioAsset.create({
          data: {
            siteId,
            private: restricted,
            name: file.name,
            mime: file.type,
            data: new Uint8Array(await file.arrayBuffer()),
          },
          select: { id: true, name: true },
        }),
      )
    }
    if (!req.headers.get("content-type")?.includes("application/json"))
      return new Response(null, { status: 415 })
    const input = await req.json()
    if (role === "Reviewer" && input.op !== "preview")
      throw Error("Forbidden: This website is read-only.")
    if (role === "Writer" && !["save", "preview"].includes(input.op))
      throw Error("Forbidden: You can edit article drafts only.")
    if (input.op === "mediaFolder")
      return Response.json(await createMediaFolder(siteId, input.name, input.parent))
    if (["mediaFolderRename", "mediaFolderMove", "mediaFolderDelete"].includes(input.op)) {
      if (input.op === "mediaFolderDelete") await requireSiteOwnership(siteId, user.id)
      return Response.json(await editMediaFolder(siteId, input))
    }
    if (input.op === "mediaCopy") return Response.json(await copyMedia(siteId, input))
    if (input.op === "mediaMove")
      return Response.json(await moveMedia(siteId, input.ids, input.folder))
    if (input.op === "mediaUpdate") return Response.json(await updateMedia(siteId, input))
    if (input.op === "mediaDelete") {
      await requireSiteOwnership(siteId, user.id)
      return Response.json(await deleteMedia(siteId, input.ids ?? input.id))
    }
    if (input.op === "preview")
      return Response.json(
        { token: await previewToken(siteId, user.id) },
        { headers: { "Cache-Control": "no-store" } },
      )
    if (
      ["revertDraft","draftCredits","restore", "publish", "unpublishArticle", "rollback", "manage", "start", "import"].includes(
        input.op,
      )
    )
      await requireSiteOwnership(siteId, user.id)
    if(input.op==="draftCredits") return Response.json(await draftCredits(siteId,documentId.parse(input.id),input.generation),{headers:{"Cache-Control":"private, no-store"}})
    if (input.op === "manage") return Response.json(await manage(siteId, input))
    const result = await change(siteId, user.id, input)
    broadcast(siteId,{type:"sync",generation:result.generation})
    if (["publish", "unpublishArticle", "rollback"].includes(input.op)) {
      revalidatePath("/(tenant)/[tenantId]", "layout")
      await triggerFrontendRevalidate(siteId)
    }
    return Response.json(result)
  } catch (e) {
    if (e instanceof ZodError)
      return Response.json({ error: e.issues[0]?.message }, { status: 400 })
    if (e instanceof Error && e.name === "Error" && !/Forbidden|Unauthorized/.test(e.message))
      return Response.json({ error: e.message }, { status: e.message === conflict ? 409 : 400 })
    return createErrorResponse(e)
  }
}
