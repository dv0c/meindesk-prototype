import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { Role } from "@prisma/client"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

async function requireStudioAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== Role.ADMIN) {
    return null
  }
  return session
}

export async function GET(req: NextRequest) {
  const session = await requireStudioAdmin()
  if (!session) return unauthorized()

  const sourceParam = req.nextUrl.searchParams.get("source")
  const source =
    sourceParam === "start" || sourceParam === "contact" ? sourceParam : undefined

  const inquiries = await db.studioInquiry.findMany({
    where: source ? { source } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  return NextResponse.json({ ok: true, inquiries })
}

export async function PATCH(req: NextRequest) {
  const session = await requireStudioAdmin()
  if (!session) return unauthorized()

  const body = (await req.json().catch(() => ({}))) as {
    id?: string
    status?: string
  }

  const id = typeof body.id === "string" ? body.id.trim() : ""
  const status = body.status === "read" || body.status === "new" ? body.status : null

  if (!id || !status) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 })
  }

  try {
    const inquiry = await db.studioInquiry.update({
      where: { id },
      data: { status },
    })
    return NextResponse.json({ ok: true, inquiry })
  } catch {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 })
  }
}
