import { metadataFor } from "@/app/prototype/seo"
import { Index, type Props } from "../blog/IndexView"
export const generateMetadata = metadataFor("/prototype/resources")
export default async function Resources({ searchParams }: Props) {
  return <Index resources en={(await searchParams).lang === "en"} />
}
