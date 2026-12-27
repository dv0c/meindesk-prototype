import {db} from "@/lib/db"
import {redirect} from "next/navigation"
import { CollectionsView } from "@/components/CollectionsView"

export const metadata = {
    title: "Collections | PROTOTYPE",
}

export default async function Page({ params }: { params: Promise<{ siteId: string }> }) {
    const { siteId } = await params
    if(await db.studioWorkspace.findUnique({where:{siteId},select:{id:true}}))redirect("/prototype/"+siteId+"/cms?panel=Collections")
    return <CollectionsView siteId={siteId} />
}
