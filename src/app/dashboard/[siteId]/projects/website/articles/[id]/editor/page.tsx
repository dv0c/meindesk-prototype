import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import LegacyArticle from "./LegacyArticle"
export default async function Page({
  params,
}: {
  params: Promise<{ siteId: string; id: string }>
}) {
  const { siteId, id } = await params
  if (await db.studioWorkspace.findUnique({ where: { siteId }, select: { id: true } }))
    redirect("/prototype/" + siteId + "/articles/" + id)
  return <LegacyArticle params={params} />
}
