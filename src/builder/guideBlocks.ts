import {
  guideHeader,
  navigation,
  contents,
  playground,
  heading,
  noteStyle,
  sectionStyle,
  codeStyle,
  part,
} from "./nativeGuide"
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
  "Documentation header",
  "Smart search",
  "Documentation sidebar",
  "Table of contents",
  "API playground",
  "OpenAPI download",
  "Project ID",
] as const
export type GuideTool = (typeof guideTools)[number]
export function insertGuideBlock(page: Doc, selected: string, tool: GuideTool) {
  const layers = walk(page.nodes)
  const container = layers.find((n) => n.p.guideRole === "content")
  const sections = container?.children || page.nodes
  const owner = sections.find((n) => n.type === "Section" && walk([n]).some((b) => b.id === selected))
  const additions = {
    "Documentation header": () => guideHeader(page),
    "Smart search": () =>
      part(
        "GuideSearch",
        "Search documentation",
        { padding: "10", border: "1px solid #dddded", borderRadius: "10" },
        { placeholder: "Search guides…" },
      ),
    "Documentation sidebar": navigation,
    "Table of contents": contents,
    "API playground": () => playground(page),
    "OpenAPI download": () => part("GuideSchema", "Download OpenAPI"),
    "Project ID": () => part("GuideProject", "Project ID"),
  }
  if (Object.hasOwn(additions, tool)) {
    const block = additions[tool as keyof typeof additions]()
    if (tool === "Documentation header") page.nodes.unshift(block)
    else if (tool === "API playground") {
      if (layers.some((n) => n.p.anchor === "try-api")) block.p.anchor = "play-" + uid()
      sections.push(block)
    } else {
      const target =
        layers.find((n) => n.id === selected && ["Grid", "Stack", "Section"].includes(n.type)) ||
        owner ||
        container
      ;(target?.children || page.nodes).push(block)
    }
    return block.id
  }
  const sample = node(
    "Component",
    {
      component: "DocumentationCode",
      version: "1",
      label: "Terminal",
      code: "curl API_ORIGIN/api/v2/YOUR_SITE_ID/site",
    },
    { ...codeStyle },
    [],
    "Code sample",
  )
  const child =
    tool === "Note"
      ? node("Quote", { text: "Add a note for readers." }, { ...noteStyle })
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
    { ...sectionStyle },
    [
      node("Heading", { text: title, level: "2" }, heading(false)),
      ...(method ? [node("Text", { text: "**" + method + "** /api/v2/{siteId}/resource" })] : []),
      node("Text", { text: "Add a description." }),
      ...(method || inline ? [child] : []),
    ],
    title,
  )
  sections.splice(owner ? sections.indexOf(owner) + 1 : sections.length, 0, section)
  return section.id
}
