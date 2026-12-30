import { readFile } from "node:fs/promises"
import { extname, join } from "node:path"

export const dynamic = "force-dynamic"

const types: Record<string, string> = {
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".ico": "image/x-icon",
  ".gif": "image/gif",
  ".ttf": "font/ttf",
}

type Context = { params: Promise<{ folder: string; file: string }> }

// Only reached on a local filesystem miss. Never proxy a caller-supplied URL.
export async function GET(_request: Request, context: Context) {
  const { folder, file } = await context.params
  const root = process.env.MEINDESK_ASSET_STORE
  const type = types[extname(file)]
  if (root && type && /^[\w-]+$/.test(folder) && /^[\w~-][\w.~_-]*$/.test(file)) {
    try {
      const bytes = await readFile(join(root, folder, file))
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": type,
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
          "X-Meindesk-Asset": "shared",
        },
      })
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
    }
  }
  return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } })
}
