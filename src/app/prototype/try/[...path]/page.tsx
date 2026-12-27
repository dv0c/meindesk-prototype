import { demoDocument } from "@/builder/studios"
import LocalEditor from "@/builder/LocalEditor"
import { notFound } from "next/navigation"
export default async function Try({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  if (!["builder", "articles", "widgets", "theme"].includes(path[0])) notFound()
  return (
    <LocalEditor
      id={path[1] || demoDocument(path[0])}
    />
  )
}
