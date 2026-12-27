import {redirect} from 'next/navigation'
export default async function Page({params}:{params:Promise<{siteId:string;pageId:string}>}){
 const {siteId,pageId}=await params
 redirect('/dashboard/'+siteId+'/projects/website/builder/'+pageId)
}
