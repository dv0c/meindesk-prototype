import { demoDocument } from "@/builder/studios"
import LocalEditor from "@/builder/LocalEditor"
import { notFound } from "next/navigation"
const demos = new Map([
  ["builder", "Visual Builder"],
  ["articles", "Article Editor"],
  ["widgets", "Widget Studio"],
  ["theme", "Theme Builder"],
])

type Props = { params: Promise<{ path: string[] }> }

export async function generateMetadata({ params }: Props) {
  const { path } = await params
  const name = demos.get(path[0])
  if (!name) notFound()
  return {
    title: name + " demo",
    description: `Try the Prototype ${name} in your browser without creating an account.`,
    robots: { index: false, follow: false },
  }
}

export default async function Try({ params }: Props) {
  const { path } = await params
  if (!demos.has(path[0])) notFound()
  return <LocalEditor id={path[1] || demoDocument(path[0])} />
}
