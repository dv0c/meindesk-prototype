import PublicPage,{generateMetadata as pageMetadata} from '@/builder/public'
type Args={params:Promise<{tenantId:string;slug:string}>}
function articleRoute({params}:Args){
 return {params:params.then(({tenantId,slug})=>({tenantId,slug:'article',rest:[slug]}))}
}
export function generateMetadata(args:Args){return pageMetadata(articleRoute(args))}
export default function Page(args:Args){return PublicPage(articleRoute(args))}

export const viewport = { viewportFit: "cover" as const }
