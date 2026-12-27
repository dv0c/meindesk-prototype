import DashboardServer from "@/builder/DashboardServer"
export default async function Project({params}:{params:Promise<{siteId:string}>}){
 return <DashboardServer id={(await params).siteId}/>
}
