import { registerCoreBlocks, __experimentalGetCoreBlocks as core } from "@wordpress/block-library"
import {
  registerBlockType,
  registerBlockStyle,
  createBlock,
  parse,
  serialize,
  rawHandler,
  getBlockType,
} from "@wordpress/blocks"
import { useBlockProps, RichTextToolbarButton } from "@wordpress/block-editor"
import { registerFormatType, removeFormat } from "@wordpress/rich-text"
import "@wordpress/format-library"
import { addFilter } from "@wordpress/hooks"
import apiFetch from "@wordpress/api-fetch"
import { close } from "@wordpress/icons"

const supported =
  "paragraph heading list list-item quote pullquote preformatted code verse image gallery cover video audio file media-text group columns column separator spacer buttons button table details html embed shortcode missing".split(
    " ",
  )
registerCoreBlocks(core().filter(({ metadata }) => supported.includes(metadata.name.slice(5))))
// This host has no WP REST endpoints. Embeds retain their source link.
apiFetch.use(() =>
  Promise.reject({
    code: "rest_no_route",
    message: "WordPress services are unavailable. Use a link instead.",
  }),
)
export let host
export function connect(props) {
  host = props
}
addFilter(
  "editor.MediaUpload",
  "prototype/library",
  () =>
    ({ render, onSelect, allowedTypes, multiple }) =>
      host.pick
        ? render({ open: () => host.pick({ allowedTypes, multiple: !!multiple, onSelect }) })
        : null,
)
registerFormatType("prototype/clear", {
  title: "Clear formatting",
  tagName: "span",
  className: "prototype-clear",
  edit: ({ value, onChange }) => (
    <RichTextToolbarButton
      icon={close}
      title="Clear formatting"
      onClick={() => {
        const names = new Set(
          value.formats
            .slice(value.start, value.end)
            .flat()
            .filter(Boolean)
            .map((f) => f.type),
        )
        for (const name of names) value = removeFormat(value, name)
        onChange(value)
      }}
    />
  ),
})
registerBlockType("prototype/layout", {
  apiVersion: 3,
  title: "Site layout",
  category: "design",
  icon: "layout",
  attributes: {
    keyId: { type: "string" },
    label: { type: "string" },
    description: { type: "string" },
  },
  supports: { inserter: false, html: false, lock: false, multiple: true },
  edit: ({ attributes: a }) => (
    <section {...useBlockProps({ className: "layout" })}>
      <strong>{a.label}</strong>
      <p>{a.description}</p>
      <button onClick={() => host.layout?.(a.keyId)}>Edit layout fields</button>
    </section>
  ),
  save: () => null,
})
const keys = new Map(),
  initial = new Map(),
  serialized = new WeakMap()
function sourceOf(block) {
  if (!serialized.has(block)) serialized.set(block, serialize([block]))
  return serialized.get(block)
}
export function read(parts) {
  return parts.flatMap((part) => {
    let blocks
    if (part.source) blocks = parse(part.source)
    else if (part.html)
      blocks = /^<p>\s*(<br\s*\/?>)?\s*<\/p>$/i.test(part.html.trim())
        ? [createBlock("core/paragraph")]
        : rawHandler({ HTML: part.html })
    else if (part.layout)
      blocks = [
        createBlock("prototype/layout", { ...part.layout, lock: { move: true, remove: true } }),
      ]
    else
      blocks = [
        createBlock(
          part.name,
          part.attributes,
          (part.children || []).map((child) => createBlock(child.name, child.attributes)),
        ),
      ]
    if (!blocks.length && (part.source || part.html))
      blocks = [createBlock("core/html", { content: part.source || part.html })]
    if (blocks.length && part.id) {
      keys.set(blocks[0].clientId, part.id)
      if (blocks.length === 1) initial.set(blocks[0].clientId, sourceOf(blocks[0]))
    }
    return blocks
  })
}
export function write(blocks) {
  return blocks.map((b) => {
    if (b.name === "prototype/layout") return { layout: b.attributes.keyId }
    if (!keys.has(b.clientId)) keys.set(b.clientId, b.clientId)
    const source = sourceOf(b)
    return {
      id: keys.get(b.clientId),
      label: getBlockType(b.name)?.title || b.name,
      source,
      unchanged: initial.get(b.clientId) === source,
    }
  })
}
const paragraph = () => createBlock("core/paragraph")
const heading = () => createBlock("core/heading")
const patterns = [
  ["Introduction", [heading(), paragraph()]],
  ["Two sections", [heading(), paragraph(), createBlock("core/separator"), heading(), paragraph()]],
  [
    "Text columns",
    [
      createBlock(
        "core/columns",
        {},
        [1, 2].map(() => createBlock("core/column", {}, [heading(), paragraph()])),
      ),
    ],
  ],
]
registerBlockStyle("core/paragraph", [
  { name: "default", label: "Default", isDefault: true },
  { name: "display", label: "Display" },
])
const sizes = ["small", "medium", "large", "x-large", "xx-large"].map((slug, i) => ({
  slug,
  name: ["Small", "Medium", "Large", "X-Large", "2X-Large"][i],
  size: [14, 18, 23, 28, 35][i] + "px",
}))
const colors = ["base", "contrast", "accent-1", "accent-3", "accent-5", "accent-6"].map(
  (slug, i) => ({
    slug,
    name: ["Base", "Contrast", "Accent", "Strong Contrast", "Surface", "Border"][i],
    color: ["#fcfcfc", "#000000bf", "#3355ff", "#000000", "#0a0a0a08", "#0a0a0a33"][i],
  }),
)
const gradients = [
  { name: "Sunrise", slug: "sunrise", gradient: "linear-gradient(135deg,#ffd580,#dc4987)" },
  { name: "Ocean", slug: "ocean", gradient: "linear-gradient(135deg,#8fe6dc,#3858e9)" },
]
export const settings = {
  gradients,
  fontSizes: sizes,
  colors,
  alignWide: true,
  supportsLayout: true,
  allowedMimeTypes: {
    "jpg|jpeg": "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    avif: "image/avif",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    mp4: "video/mp4",
    webm: "video/webm",
  },
  maxWidth: 640,
  imageEditing: false,
  imageSizes: [{ slug: "full", name: "Full size" }],
  imageDefaultSize: "full",
  enableOpenverseMediaCategory: false,
  canLockBlocks: true,
  __experimentalFeatures: {
    appearanceTools: true,
    color: {
      gradients: { theme: gradients },
      customGradient: true,
      palette: { theme: colors },
      text: true,
      background: true,
      custom: true,
      link: true,
    },
    typography: {
      textAlign: true,
      fontSizes: { theme: sizes },
      fontSize: true,
      customFontSize: true,
      lineHeight: true,
      fontWeight: true,
      fontStyle: true,
      letterSpacing: true,
      textDecoration: true,
    },
    dimensions: { aspectRatio: true, minHeight: true },
    spacing: {
      margin: true,
      padding: true,
      blockGap: true,
      units: ["px", "em", "rem", "%", "vh", "vw"],
    },
    border: { radius: true, color: true, width: true, style: true },
    layout: { contentSize: "640px", wideSize: "1000px" },
  },
  __experimentalBlockPatternCategories: [{ name: "article", label: "Articles" }],
  __experimentalBlockPatterns: patterns.map(([title, blocks], i) => ({
    name: "prototype/article-" + i,
    title,
    categories: ["article"],
    content: serialize(blocks),
  })),
}
