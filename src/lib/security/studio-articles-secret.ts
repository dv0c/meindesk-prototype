import { timingSafeEqual } from "crypto"
import type { NextRequest } from "next/server"

/**
 * Validates Muse / machine calls for studio article ingest.
 * Accepts Authorization: Bearer <STUDIO_ARTICLES_SECRET> or x-studio-articles-secret.
 */
export function verifyStudioArticlesSecret(req: NextRequest): boolean {
  const secret = process.env.STUDIO_ARTICLES_SECRET
  if (!secret) return false

  const candidates: string[] = []
  const auth = req.headers.get("authorization")
  if (auth?.startsWith("Bearer ")) {
    candidates.push(auth.slice("Bearer ".length).trim())
  }
  const headerSecret = req.headers.get("x-studio-articles-secret")
  if (headerSecret) candidates.push(headerSecret.trim())

  const expected = Buffer.from(secret)
  for (const candidate of candidates) {
    if (!candidate) continue
    const provided = Buffer.from(candidate)
    if (
      provided.length === expected.length &&
      timingSafeEqual(provided, expected)
    ) {
      return true
    }
  }
  return false
}
