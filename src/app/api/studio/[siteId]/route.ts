import { checkout } from "@/builder/commerce"
import { rateLimit, getClientIdentifier } from "@/lib/security/rate-limit"
import { db } from "@/lib/db"
import type { Purchase } from "@/builder/cart"
type Args = { params: Promise<{ siteId: string }> }
export async function POST(req: Request, { params }: Args) {
  const { siteId } = await params
  if (!rateLimit("shop:" + siteId + getClientIdentifier(req), 40, 60000))
    return new Response(null, { status: 429 })
  try {
    const data = await req.json()
    if (data.op === "download") {
      const token = String(data.token),
        file = String(data.file)
      const order = await db.studioOrder.findFirstOrThrow({
        where: { siteId, token, state: { in: ["paid", "shipped"] } },
      })
      if (!(order.lines as unknown as Purchase[]).some((l) => l.file === file)) throw Error()
      const asset = await db.studioAsset.findFirstOrThrow({
        where: { siteId, id: file, private: true },
      })
      await db.studioEvent.create({
        data: { siteId, kind: "download", data: { order: order.id, file } },
      })
      return new Response(new Uint8Array(asset.data), {
        headers: {
          "Cache-Control": "private, no-store",
          "Content-Type": "application/octet-stream",
          "Content-Disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(asset.name),
        },
      })
    }
    return Response.json(await checkout(siteId, data))
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Error && e.name === "Error"
            ? e.message
            : "Check your details or refresh the store.",
      },
      { status: 400 },
    )
  }
}
