import { encode, decode } from "next-auth/jwt"
import { cookies } from "next/headers"
import { z } from "zod"

const name = "md-agent-v1"
const ttl = 90 * 86400
const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api",
}
const salt = "meindesk-agent-connection-v1"
const secret = () => process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
export const credential = z.object({
  provider: z.enum(["openai", "gemini"]),
  model: z.string().regex(/^[a-zA-Z0-9._-]{1,90}$/),
  key: z.string().trim().min(8).max(512).regex(/^\S+$/),
})
export async function savedConnection(userId: string) {
  const token = (await cookies()).get(name)?.value
  const password = secret()
  if (!token || !password || !userId) return
  const value = await decode({ token, salt, secret: password }).catch(() => null)
  if (value?.sub !== userId) return
  return credential.safeParse(value).data
}
export async function saveConnection(userId: string, value: z.infer<typeof credential>) {
  const password = secret()
  if (!password || !userId) throw Error("Unavailable")
  const token = await encode({ token: { ...value, sub: userId }, salt, secret: password, maxAge: ttl })
  ;(await cookies()).set(name, token, { ...options, maxAge: ttl })
}
export async function forgetConnection() {
  ;(await cookies()).set(name, "", { ...options, maxAge: 0 })
}
