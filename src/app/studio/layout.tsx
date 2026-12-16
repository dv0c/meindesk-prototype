import type { Metadata } from "next"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Studio Inbox — MEINDESK",
  description: "Admin inbox for MEINDESK Studio start briefs and contact messages.",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function StudioAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/login?callbackUrl=/studio")
  }

  if (session.user.role !== "ADMIN") {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-[#0c0b0a] text-[#F6F5F1]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A3A097]">
              MEINDESK
            </p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">Studio Inbox</h1>
          </div>
          <p className="truncate text-sm text-[#A3A097]">{session.user.email}</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  )
}
