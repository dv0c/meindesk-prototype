import {redirect} from "next/navigation"
import {studioPath} from "@/builder/studios"
export default async function Legacy({params,searchParams}:{params:Promise<{siteId:string,pageId:string}>,searchParams:Promise<{mode?:string,panel?:string}>}){
 const {siteId,pageId}=await params,{mode,panel}=await searchParams
 redirect(studioPath(siteId,mode==="write"?"articles":"builder",pageId)+(panel?"?panel="+encodeURIComponent(panel):""))
}
