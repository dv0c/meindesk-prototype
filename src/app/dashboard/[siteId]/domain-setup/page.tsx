import {redirect} from "next/navigation"

export default async function DomainSetup({params}:{params:Promise<{siteId:string}>}){
  redirect("/dashboard/"+(await params).siteId+"/projects/settings/domains")
}
