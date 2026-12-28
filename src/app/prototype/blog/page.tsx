import { metadataFor } from "@/app/prototype/seo"
import { Index, type Props } from "./IndexView"
export const generateMetadata = metadataFor("/prototype/blog")
export default async function Blog({ searchParams }: Props) {
  return <Index en={(await searchParams).lang === "en"} />
}
