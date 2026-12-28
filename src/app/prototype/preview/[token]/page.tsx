import { notFound } from "next/navigation"
import DashboardPreview from "@/builder/DashboardPreview"
import { readPreview } from "@/builder/sharedPreview"

export const dynamic = "force-dynamic"
export const metadata = {
  title: "Website preview",
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer" as const,
}
export default async function ClientPreview({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { token } = await params
  const snapshot = await readPreview(token)
  if (!snapshot) notFound()
  const { page } = await searchParams
  const start = typeof page === "string" && Object.hasOwn(snapshot.docs, page) ? page : "home"
  return <DashboardPreview {...snapshot} start={start} guestToken={token} />
}
