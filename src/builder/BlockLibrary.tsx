import {canShare,iconBlock,mobileNavigation} from "./siteLayers"
import {enablePanels} from "./panelLayers"
import { groups as uiGroups, makeUI, titleOf } from "./shadcnCatalog"
import { uiSections } from "./uiSections"
import { type Block, type Doc, type Type, node } from "./model"
import { listing, productCard, makeBlock, hero } from "./starters"
import { routeGuide } from "./showcase"
import { writingBlock } from "./WriterTools"
import {
  LayoutPanelTop,
  Rows3,
  Grid2X2,
  Heading,
  Image,
  Type as TypeIcon,
  MousePointer2,
  Quote,
  List,
  Table,
  Music,
  Images,
  CodeXml,
  Archive,
  Component,
  Video,
  Minus,
  FileInput,
  Menu,
  Database,
  Blocks,
  PanelTop,
  PanelsTopLeft,
  GalleryHorizontal,
  PanelTopOpen,
  FileText,
  ShoppingBag,
  ShoppingCart,
  Package,
  LockKeyhole,
} from "lucide-react"

const icons = {
  Section: LayoutPanelTop,
  Stack: Rows3,
  Grid: Grid2X2,
  Heading,
  Text: TypeIcon,
  Image,
  Button: MousePointer2,
  Quote,
  List,
  Table,
  Audio: Music,
  Gallery: Images,
  Shortcode: CodeXml,
  Archives: Archive,
  Component,
  Video,
  Divider: Minus,
  Form: FileInput,
  Navigation: Menu,
  Collection: Database,
  Widget: Blocks,
  Tabs: PanelTop,
  Accordion: PanelsTopLeft,
  Slider: GalleryHorizontal,
  Popup: PanelTopOpen,
  Body: FileText,
  Buy: ShoppingBag,
  Cart: ShoppingCart,
  HTML: CodeXml,
}
const groups: [string, Type[]][] = [
  ["Layout", ["Section", "Stack", "Grid", "Navigation", "Divider", "Body"]],
  ["Text", ["Heading", "Text", "Button", "List", "Quote", "Table"]],
  ["Media", ["Image", "Gallery", "Video", "Audio"]],
  ["Interactive", ["Form", "Accordion", "Tabs", "Slider", "Popup"]],
  ["CMS & code", ["Collection", "Component", "Archives", "Shortcode"]],
]
export function library(docs: Doc[], current: Doc, design: boolean, writerTypes: Type[]) {
  const results: {
    group: string
    key: string
    label: string
    icon: typeof Blocks
    make: () => Block
  }[] = []
  for (const [group, types] of groups)
    for (const t of types) {
      if (
        (t === "Body" && current.kind !== "template") ||
        (!design && !writerTypes.includes(t) && !["Section", "Gallery", "Archives"].includes(t))
      )
        continue
      results.push({
        group,
        key: t,
        label: t === "Text" && !design ? "Paragraph" : t,
        icon: icons[t],
        make: () => (design ? makeBlock(t) : writingBlock(t)),
      })
    }
  if (design) {
    results.push(
      {group:"Layout",key:"emptyStack",label:"Empty Stack",icon:Rows3,make:()=>node("Stack",{}, {minHeight:"48px"})},
      {group:"Media",key:"svgIcon",label:"SVG Icon",icon:Image,make:()=>iconBlock()},
      {group:"Layout",key:"mobileNavigation",label:"Mobile Bottom Navigation",icon:PanelTop,make:()=>{const bar=mobileNavigation(docs);if(!canShare(current))delete bar.p.globalScope;return bar}},
      {
        group: "Store",
        key: "products",
        label: "Product grid",
        icon: Grid2X2,
        make: () => listing("product"),
      },
      {
        group: "Store",
        key: "Buy",
        label: "Add to cart",
        icon: ShoppingBag,
        make: () => node("Buy", { label: "Add to cart" }, {}, [], "Add to cart"),
      },
      {
        group: "Store",
        key: "Cart",
        label: "Cart & checkout",
        icon: ShoppingCart,
        make: () => node("Cart"),
      },
    )
    for (const d of docs.filter((d) => d.kind === "product"))
      results.push({
        group: "Product cards",
        key: "product:" + d.id,
        label: d.title,
        icon: Package,
        make: () => productCard(d),
      })
  }
  for (const d of docs.filter((d) => d.kind === "widget" && d !== current)) {
    results.push({
      group: "Reusable blocks",
      key: "widget:" + d.id,
      label: d.title,
      icon: Blocks,
      make: () => node("Widget", { widget: d.id }, {}, [], d.title),
    })
  }
  results.push({
    group: "Patterns",
    key: "cover",
    label: "Split cover",
    icon: LayoutPanelTop,
    make: () => hero("Your headline", "A short introduction"),
  })
  if (!design)
    results.push({
      group: "Patterns",
      key: "guide",
      label: "Οδηγός διαδρομής",
      icon: LockKeyhole,
      make: routeGuide,
    })
  if (design)
    for (const [group, list] of Object.entries(uiGroups))
      for (const key of list.split(" "))
        results.push({
          group,
          key: "shadcn:" + key,
          label: titleOf(key),
          icon: Component,
          make: () => {
            const block=makeUI(key)
            enablePanels(block)
            if(group==="Overlays")block.p.triggerLayer=""
            return block
          },
        })
  if (design) for (const section of uiSections) results.push({ ...section, icon: LayoutPanelTop })
  return results
}
