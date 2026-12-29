import { tenantFile } from "@/builder/tenantSeo"

export const dynamic = "force-dynamic"

export async function GET(_: Request, {params}: {params: Promise<{tenantId: string}>}) {
  return tenantFile((await params).tenantId, "favicon")
}
