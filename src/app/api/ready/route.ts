import { existsSync } from "node:fs"

export const dynamic = "force-dynamic"

export function GET() {
  const draining = existsSync("/tmp/meindesk-draining")
  return new Response(draining ? "draining" : "ready", {
    status: draining ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  })
}
