import { encode, decode } from "next-auth/jwt"
import { requireSiteAccess } from "@/lib/security/route-auth"
function secret() {
  const key = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
  if (!key) throw Error("Missing session secret")
  return "prototype-preview:" + key
}
export function previewToken(siteId: string, user: string) {
  return encode({
    secret: secret(),
    maxAge: 600,
    token: { purpose: "prototype-preview", siteId, editor: user },
  })
}
export async function allowPreview(siteId: string, bearer: string) {
  const token = await decode({ secret: secret(), token: bearer })
  if (
    token?.purpose !== "prototype-preview" ||
    token.siteId !== siteId ||
    typeof token.editor !== "string"
  )
    return false
  await requireSiteAccess(siteId, token.editor)
  return true
}
