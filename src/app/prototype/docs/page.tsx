import { db } from "@/lib/db"
import { published } from "@/builder/repository"
import { docsPage } from "@/builder/docsTemplate"
import { notFound, redirect } from "next/navigation"
import Reader from "./Reader"

export const metadata = { title: "Content API documentation" }
export default async function Docs({ searchParams }: { searchParams: Promise<{ site?: string }> }) {
  const { site } = await searchParams
  const id = site ?? process.env.PROTOTYPE_DOCS_SITE_ID
  if (!id) redirect("/dashboard")
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id)) notFound()
  const active = await db.site.findFirst({ where: { id, status: "active" }, select: { id: true } })
  if (!active) notFound()
  const docs = await published(id)
  const page = docs && docsPage(docs)
  if (!docs || !page) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="text-2xl font-semibold">Documentation is not published yet</h1>
        <p className="my-4">
          Create or edit your documentation in Studio, then publish the page to make it available
          here.
        </p>
        <a className="underline" href={"/dashboard/" + id + "/projects/settings/api"}>
          Open API settings
        </a>
      </main>
    )
  }
  for (const d of Object.values(docs)) {
    delete d.data.file
    delete d.data.originalStatus
  }
  return <Reader id={id} docs={docs} pageId={page.id} />
}
