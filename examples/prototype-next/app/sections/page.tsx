import { getWebsite } from "../../prototype/sdk-server"
import { Renderer } from "../Renderer"
import { layout } from "../../prototype/model"
export const dynamic = "force-dynamic"
export default async function Sections() {
  const site = await getWebsite(),
    page = site.docs.home
  const sections = layout(page, site.docs)
  const articles = Object.values(site.docs).filter((d) => d.kind === "article")
  return (
    <main>
      <h1>External page</h1>
      {sections[0] && <Renderer site={site} pageId={page.id} sectionId={sections[0].id} />}
      <h2>Latest from the CMS</h2>
      {articles.map((d) => (
        <p key={d.id}>
          <a href={"/article/" + d.slug}>{d.title}</a>
        </p>
      ))}
      {sections[1] && <Renderer site={site} pageId={page.id} sectionId={sections[1].id} />}
    </main>
  )
}
