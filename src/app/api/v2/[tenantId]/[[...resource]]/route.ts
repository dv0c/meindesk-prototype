import { serve, preflight } from "@/builder/contentGateway"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export function OPTIONS() {
  return preflight()
}
export async function GET(
  req: Request,
  { params }: { params: Promise<{ tenantId: string; resource?: string[] }> },
) {
  const { tenantId, resource } = await params
  return serve(req, tenantId, resource || [])
}
