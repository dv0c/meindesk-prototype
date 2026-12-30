import { node, walk, type Block, type Dict, type Doc } from "./model"
import { guideFields, type GuideField } from "./guideLayout"

export const parts = {
  GuideSearch: "Smart search",
  GuideNavigation: "Documentation sidebar",
  GuideContents: "Table of contents",
  GuidePlayground: "API playground",
  GuideSchema: "OpenAPI download",
  GuideProject: "Project ID",
}
export type Part = keyof typeof parts
export const part = (component: Part, label: string, style: Dict = {}, extra: Dict = {}) =>
  node("Component", { component, version: "1", label, ...extra }, style, [], parts[component])
const text = (name: string, text: string, style: Dict = {}, p: Dict = {}) =>
  node("Text", { text, ...p }, style, [], name)
const label = (page: Doc, key: GuideField) => page.data[key] || guideFields[key][1]
const muted = "#696978",
  accent = "#5941cc",
  ink = "#1b1b25"
const frame = { maxWidth: "1440", width: "100%", margin: "0 auto" }
const pin = {
  position: "sticky",
  top: "92",
  alignSelf: "start",
  maxHeight: "calc(100dvh - 112px)",
  overflow: "auto",
}
function responsive(b: Block, tablet: Dict, phone: Dict) {
  b.styles.tablet = tablet
  b.styles.phone = phone
  return b
}
export function guideHeader(page: Doc) {
  return responsive(
    node(
      "Stack",
      { guideRole: "header" },
      {
        ...frame,
        flexDirection: "row",
        alignItems: "center",
        padding: "16px 32px",
        gap: "14",
        background: "#ffffff",
        position: "sticky",
        top: "0",
        zIndex: "8",
        boxShadow: "0 1px 0 #e7e7ef",
        fontFamily: "system-ui",
        fontSize: "14",
        color: ink,
      },
      [
        text("Logo", "{ }", {
          background: ink,
          color: "#ffffff",
          borderRadius: "10",
          padding: "6px 9px",
          fontWeight: "700",
        }),
        responsive(
          text("Brand", label(page, "guideBrand"), {
            fontSize: "19",
            fontWeight: "700",
            letterSpacing: "-0.7",
          }),
          {},
          { fontSize: "16" },
        ),
        responsive(text("Area", label(page, "guideArea"), { color: muted }), {}, { display: "none" }),
        responsive(
          part(
            "GuideSearch",
            label(page, "guideSearch"),
            {
              margin: "0 0 0 auto",
              width: "min(32%, 340px)",
              border: "1px solid #e4e3ec",
              background: "#f7f7fa",
              color: muted,
              borderRadius: "11",
              padding: "8px 12px",
              fontSize: "13",
            },
            { placeholder: "Search guides, endpoints or parameters…" },
          ),
          {},
          { width: "38", padding: "9" },
        ),
        responsive(
          text(
            "Console link",
            label(page, "guideConsole") + " ↗",
            { fontSize: "13", fontWeight: "600", color: accent },
            { href: "#try-api" },
          ),
          {},
          { fontSize: "12" },
        ),
      ],
      "Documentation header",
    ),
    { padding: "14px 22px" },
    { gap: "9", padding: "12px 14px" },
  )
}
export function navigation() {
  return responsive(
    part(
      "GuideNavigation",
      "Get started",
      { ...pin, fontSize: "13", color: "#555560" },
      { reference: "API reference", resources: "Resources" },
    ),
    {},
    { position: "relative", top: "0", width: "100%", maxHeight: "160" },
  )
}
export function contents() {
  return part("GuideContents", "On this page", { fontSize: "13", color: muted }, { limit: "6" })
}
export function playground(page: Doc) {
  return node(
    "Section",
    { anchor: "try-api", guideRole: "playground" },
    { borderTop: "1px solid #e5e5ea", padding: "30px 0" },
    [
      node(
        "Heading",
        { text: label(page, "guidePlayground"), level: "2" },
        heading(false),
        [],
        "Playground title",
      ),
      part("GuidePlayground", "API Console", {}, { versionApi: "v2" }),
    ],
    "API playground",
  )
}
export function heading(first: boolean): Dict {
  return {
    fontFamily: "system-ui",
    fontSize: first ? "clamp(34px, 4cqw, 50px)" : "clamp(24px, 2.4cqw, 32px)",
    fontWeight: "680",
    letterSpacing: "-0.04em",
    lineHeight: "1.15",
    color: ink,
  }
}
export const noteStyle = {
  fontFamily: "system-ui",
  lineHeight: "1.65",
  background: "#f4f2ff",
  color: "#413578",
  border: "1px solid #e4defd",
  borderRadius: "12",
  padding: "16",
  fontSize: "14",
}
export const codeStyle = {
  background: "#191a24",
  color: "#efedff",
  borderRadius: "13",
  overflow: "hidden",
  fontFamily: "ui-monospace, monospace",
  fontSize: "13",
  lineHeight: "1.75",
}
export const sectionStyle = { padding: "30px 0", gap: "17", borderTop: "1px solid #e5e5ea" }
export function nativeGuide(page: Doc) {
  if (page.data.guideLayout === "blocks") return false
  if (page.data.sitesGuide !== "v2" || !page.nodes.some((n) => n.p.anchor === "start"))
    throw Error("Unexpected guide")
  const sections = page.nodes
  if (walk(sections).some((n) => n.p.anchor === "try-api")) throw Error("Playground anchor already in use")
  for (const s of sections) {
    if (s.type !== "Section") continue
    s.styles.desktop = { ...sectionStyle, ...s.styles.desktop }
    if (s.p.anchor?.startsWith("ref-") && !s.p.docMethod) s.p.docMethod = "GET"
    for (const b of s.children) {
      let defaults: Dict = {}
      if (b.type === "Heading") defaults = heading(s.p.anchor === "start")
      if (b.p.component === "DocumentationCode") defaults = codeStyle
      if (b.p.text?.startsWith("**Public reads, private writes.")) {
        b.type = "Quote"
        b.name = "Publishing note"
        defaults = noteStyle
      }
      if (b.p.text?.startsWith("**GET** /")) {
        b.name = "Endpoint path"
        defaults = {
          fontFamily: "ui-monospace, monospace",
          fontSize: "14",
          color: "#087655",
          background: "#effaf6",
          padding: "12",
          borderRadius: "10",
        }
      }
      b.styles.desktop = { ...defaults, ...b.styles.desktop }
    }
    if (s.p.anchor === "pagination" && !s.children.some((b) => b.type === "Table"))
      s.children.splice(
        3,
        0,
        node(
          "Table",
          {
            text: "Parameter|Type|Description\npage|integer|First page is 1\nlimit|integer|1–100, default 20\nq|string|Up to 120 characters\nsort|string|order, title or -title",
          },
          { fontSize: "14", overflow: "auto" },
          [],
          "Query parameters",
        ),
      )
    if (s.p.anchor === "start") {
      const sample = s.children.find((b) => b.p.component === "DocumentationCode")
      if (sample && !sample.p.code2)
        Object.assign(sample.p, {
          label2: "JavaScript",
          code2:
            'const response = await fetch("API_ORIGIN/api/v2/YOUR_SITE_ID/site")\nconsole.log(await response.json())',
        })
    }
  }
  const main = node(
    "Stack",
    { guideRole: "content" },
    { gap: "0", lineHeight: "1.75" },
    [
      text("Version", "Documentation    /    " + label(page, "guideVersion"), {
        fontWeight: "600",
        color: accent,
        fontSize: "13",
        padding: "0 0 18px",
      }),
      ...sections,
      playground(page),
    ],
    "Documentation content",
  )
  const tools = responsive(
    node(
      "Stack",
      {},
      { ...pin, fontSize: "13", color: muted, gap: "15" },
      [
        text("Tools heading", label(page, "guideTools"), { fontWeight: "650", color: ink }),
        text("Playground link", label(page, "guideTry") + " ↗", { color: accent }, { href: "#try-api" }),
        part("GuideSchema", "OpenAPI 3.1 ↓"),
        part("GuideProject", "Project ID"),
        contents(),
      ],
      "Developer tools",
    ),
    { gridColumn: "2", position: "relative", top: "0", maxHeight: "none" },
    { gridColumn: "1" },
  )
  page.nodes = [
    guideHeader(page),
    responsive(
      node(
        "Grid",
        { guideRole: "layout" },
        {
          ...frame,
          padding: "34px 32px 90px",
          gap: "4cqw",
          gridTemplateColumns: "215px minmax(0, 1fr) 182px",
          fontFamily: "system-ui",
          fontSize: "15",
          color: "#494955",
          background: "#ffffff",
        },
        [navigation(), main, tools],
        "Documentation layout",
      ),
      { gridTemplateColumns: "190px minmax(0, 1fr)", padding: "24px 22px" },
      { gridTemplateColumns: "minmax(0, 1fr)", padding: "16px", gap: "22" },
    ),
  ]
  page.data.guideLayout = "blocks"
  return true
}
