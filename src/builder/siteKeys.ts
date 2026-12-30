import { createHash, randomBytes } from "node:crypto"
import { z } from "zod"
import { prismaClient as db } from "@/lib/prisma-client"
import { writeScopes } from "./contentV2"

const policy = z
  .object({
    name: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .regex(/^[\p{L}\p{M}\p{N} ._-]+$/u),
    days: z.number().int().min(1).max(365),
    scopes: z
      .array(z.string().refine((s) => writeScopes.includes(s)))
      .min(1)
      .max(writeScopes.length),
  })
  .strict()

export const digest = (key: string) => createHash("sha256").update(key).digest("hex")
export async function issueKey(siteId: string, ownerId: string, input: unknown) {
  const { name, days, scopes } = policy.parse(input)
  await db.site.findFirstOrThrow({
    where: { id: siteId, userId: ownerId, status: "active" },
    select: { id: true },
  })
  const token = "mdw_" + randomBytes(32).toString("base64url")
  const handle = randomBytes(10).toString("hex")
  await db.siteWriteKey.create({
    data: {
      id: digest(token),
      ownerId,
      siteId,
      name,
      handle,
      scopes: [...new Set(scopes)],
      expiresAt: new Date(Date.now() + days * 86400000),
    },
  })
  return { token, handle }
}
export function listKeys(siteId: string, ownerId: string) {
  return db.siteWriteKey.findMany({
    where: { siteId, ownerId, revoked: false },
    orderBy: { createdAt: "desc" },
    select: { handle: true, name: true, scopes: true, expiresAt: true, lastUsedAt: true },
  })
}
export async function revokeKey(siteId: string, ownerId: string, handle: string) {
  return db.siteWriteKey.updateMany({
    where: { siteId, ownerId, handle, revoked: false },
    data: { revoked: true },
  })
}
