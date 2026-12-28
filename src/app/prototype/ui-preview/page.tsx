import { components, makeUI } from "@/builder/shadcnCatalog"
import Shadcn from "@/builder/Shadcn"
import { notFound } from "next/navigation"
export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ item?: string; mode?: string }>
}) {
  const { item, mode } = await searchParams
  if (!item || !components.includes(item)) notFound()
  return (
    <main
      className={
        (mode === "dark" ? "dark " : "") +
        "grid min-h-dvh place-items-center bg-background p-6 text-foreground"
      }
    >
      <div className="w-full max-w-sm text-sm">
        <Shadcn p={makeUI(item).p} />
      </div>
    </main>
  )
}
