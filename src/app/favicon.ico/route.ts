// Tenant requests are rewritten to [tenantId]/favicon.ico by proxy.ts.
export function GET() {
  return new Response(null, {
    status: 307,
    headers: { Location: "/PrototypeFav.png", "Cache-Control": "public, max-age=3600" },
  })
}
