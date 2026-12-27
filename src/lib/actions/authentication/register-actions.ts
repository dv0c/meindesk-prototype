"use server"

import bcrypt from "bcrypt"
import { z } from "zod"
import { db } from "../../db"

const registration = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  username: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9_-]{3,32}$/,
      "Use 3–32 letters, numbers, underscores or hyphens for your username.",
    ),
  email: z.string().trim().email("Enter a valid email address.").max(254).toLowerCase(),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .refine((value) => Buffer.byteLength(value) <= 72, "Use a shorter password (up to 72 bytes)."),
})

export async function signup(formData: FormData) {
  const values = registration.safeParse(Object.fromEntries(formData))
  if (!values.success) return { error: values.error.issues[0].message }
  const { name, username, email, password } = values.data
  const unavailable = { error: "This email or username is already in use." }
  try {
    const existing = await db.user.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: "insensitive" } },
          { username: { equals: username, mode: "insensitive" } },
        ],
      },
      select: { id: true },
    })
    if (existing) return unavailable
    await db.user.create({
      data: { email, name, username, hashedPassword: await bcrypt.hash(password, 12) },
      select: { id: true },
    })
    return { error: null }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return unavailable
    return { error: "We couldn't create your account. Please try again." }
  }
}
