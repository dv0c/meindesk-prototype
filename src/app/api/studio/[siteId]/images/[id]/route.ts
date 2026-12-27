import { imageVersion } from "@/builder/imageVersion"
import { db } from "@/lib/db"
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string; siteId: string }> },
) {
  const { id, siteId } = await params
  const file = await db.studioAsset.findFirst({ where: { id, siteId, private: false } })
  if (!file) return new Response(null, { status: 404 })
  const etag = imageVersion(file.data)
  const headers = { "Cache-Control": "public, no-cache, must-revalidate", ETag: etag }
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers })
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "X-Content-Type-Options": "nosniff",
      ...headers,
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  })
}
