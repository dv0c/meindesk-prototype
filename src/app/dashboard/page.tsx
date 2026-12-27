import DashboardServer from "@/builder/DashboardServer"
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; templates?: string }>
}) {
  const query = await searchParams
  return <DashboardServer create={query.new === "1"} templates={query.templates === "1"} />
}
