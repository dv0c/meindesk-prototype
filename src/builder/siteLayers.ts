import { node, type Block, type Doc, type Library, type Dict, type Device, devices } from "./model"

export const isBox = (b: Block) => ["Section", "Grid", "Stack"].includes(b.type) && !b.p.tag
export const isGlobal = (b: Block) => b.p.globalScope === "all" || b.p.globalScope === "selected"
export const canShare = (d: Doc) => d.kind === "page" || ["header", "footer"].includes(d.id)

export function sharedLayers(docs: Library, page: Doc, editing = false) {
  const result: { owner: Doc; block: Block }[] = []
  function collect(nodes: Block[], owner: Doc) {
    for (const block of nodes) {
      if (!isGlobal(block)) {
        collect(block.children, owner)
        continue
      }
      if (
        block.p.globalScope === "all" ||
        block.p.globalPages?.split(" ").includes(page.id) ||
        (editing && owner.id === page.id)
      )
        result.push({ owner, block })
    }
  }
  for (const doc of Object.values(docs))
    if (canShare(doc)) collect(doc.id === page.id ? page.nodes : doc.nodes, doc)
  return result
}
export function localLayers(nodes: Block[]): Block[] {
  let result: Block[] | undefined
  for (const [index, b] of nodes.entries()) {
    const skip = isGlobal(b)
    const children = skip || !b.children.length ? b.children : localLayers(b.children)
    if (skip || children !== b.children) result ??= nodes.slice(0, index)
    if (!skip) result?.push(children === b.children ? b : { ...b, children })
  }
  return result ?? nodes
}
export function anchor(index: number): Dict {
  const x = index % 3,
    y = Math.floor(index / 3)
  return {
    left: ["0", "50%", "auto"][x],
    right: x === 2 ? "0" : "auto",
    top: ["0", "50%", "auto"][y],
    bottom: y === 2 ? "0" : "auto",
    translate: (x === 1 ? "-50%" : "0") + " " + (y === 1 ? "-50%" : "0"),
  }
}
export function hiddenCSS(selector: string, hidden: string, tablet: number, phone: number) {
  const query: Record<Device, string> = {
    desktop: "(width >= " + tablet + "px)",
    tablet: "(" + phone + "px <= width < " + tablet + "px)",
    phone: "(width < " + phone + "px)",
  }
  return devices
    .filter((d) => hidden?.split(" ").includes(d))
    .map((d) => "@container site " + query[d] + "{" + selector + "{display:none!important}}")
    .join("")
}
export function iconBlock(icon = "Home") {
  return node(
    "Image",
    { icon, iconSet: "Lucide", alt: "" },
    { width: "22px", height: "22px", flex: "none" },
    [],
    "Icon",
  )
}
export function mobileNavigation(docs: Doc[], icons = ["Home", "Grid", "Heart", "User"]) {
  const pages = docs
    .filter((d) => d.kind === "page")
    .sort((a, b) => Number(b.id === "home") - Number(a.id === "home"))
  const items = icons.map((icon, i) => {
    const target = pages[i]
    const label = target?.title || ["Home", "Explore", "Saved", "Account"][i]
    return node(
      "Stack",
      { link: target?.id || "", activeColor: "#ff8143", activeMotion: "Lift" },
      {
        flex: "1 1 0%",
        alignItems: "center",
        justifyContent: "center",
        gap: "4px",
        minHeight: "48px",
        borderRadius: "12px",
      },
      [
        iconBlock(icon),
        node(
          "Text",
          { text: label },
          { fontSize: "11px", fontWeight: "600", lineHeight: "1.2", textAlign: "center" },
        ),
      ],
      label,
    )
  })
  return node(
    "Stack",
    {
      globalScope: "all",
      hiddenDevices: "desktop tablet",
      persistent: "yes",
      safeArea: "yes",
      reserveBottom: "yes",
      navigationLabel: "Mobile navigation",
    },
    {
      position: "fixed",
      ...anchor(7),
      width: "100%",
      zIndex: "1000",
      flexDirection: "row",
      alignItems: "stretch",
      gap: "4px",
      padding: "7px 10px",
      background: "#18181c",
      color: "#eeeeef",
      boxShadow: "0 -3px 20px #00000014",
    },
    items,
    "Mobile Bottom Navigation",
  )
}
