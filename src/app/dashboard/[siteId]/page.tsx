import DashboardServer from "@/builder/DashboardServer"

export default async function Project({ params, searchParams }: {
  params: Promise<{ siteId: string }>
  searchParams: Promise<{ panel?: string }>
}) {
  return <DashboardServer id={(await params).siteId} panel={(await searchParams).panel} />
}
