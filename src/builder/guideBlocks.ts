import { node, uid, walk, type Doc } from "./model"
export const guideTools = [
  "Section",
  "GET",
  "POST",
  "PATCH",
  "DELETE",
  "Code sample",
  "Note",
  "Parameters",
] as const
export type GuideTool = (typeof guideTools)[number]
export function insertGuideBlock(page: Doc, selected: string, tool: GuideTool) {
  const owner = page.nodes.find((n) => n.type === "Section" && walk([n]).some((b) => b.id === selected))
  const sample = node(
    "Component",
    {
      component: "DocumentationCode",
      version: "1",
      label: "Terminal",
      code: "curl API_ORIGIN/api/v2/YOUR_SITE_ID/site",
    },
    {},
    [],
    "Code sample",
  )
  const child =
    tool === "Note"
      ? node("Quote", { text: "Add a note for readers." })
      : tool === "Parameters"
        ? node("Table", { text: "Parameter|Type|Description\nlimit|integer|Number of results" })
        : sample
  const inline = ["Code sample", "Note", "Parameters"].includes(tool)
  if (owner && inline) {
    const index = owner.children.findIndex((c) => c.id === selected)
    owner.children.splice(index < 0 ? owner.children.length : index + 1, 0, child)
    return child.id
  }
  const method = inline || tool === "Section" ? "" : tool
  if (method) sample.p.code = "curl -X " + method + " API_ORIGIN/api/v2/YOUR_SITE_ID/resource"
  const title = method ? "New endpoint" : "New section"
  const section = node(
    "Section",
    { anchor: "guide-" + uid(), docMethod: method },
    {},
    [
      node("Heading", { text: title, level: "2" }),
      ...(method ? [node("Text", { text: "**" + method + "** /api/v2/{siteId}/resource" })] : []),
      node("Text", { text: "Add a description." }),
      ...(method || inline ? [child] : []),
    ],
    title,
  )
  page.nodes.splice(owner ? page.nodes.indexOf(owner) + 1 : page.nodes.length, 0, section)
  return section.id
}
