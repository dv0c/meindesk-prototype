import { parse } from "@wordpress/block-serialization-default-parser"
import sanitize from "sanitize-html"

// The serialized block comments are editor data only. Public pages and previews
// always receive a separate allowlisted projection, including for Custom HTML.
const dimension =
  /^(?:-?[0-9.]+(?:px|%|rem|em|vh|vw|ch)?|auto|none|solid|dashed|dotted|double)(?:[ /]+-?[0-9.]+(?:px|%|rem|em|vh|vw|ch)?){0,3}$/i
const color = /^(?:#[\da-f]{3,8}|[a-z]+|rgba?\([\d.,% ]+\))$/i
const styles: Record<string, RegExp[]> = {
  color: [color],
  background: [
    /^(?:linear|radial)-gradient\((?:[0-9.,% #+-]|deg|rgba?|[a-f]|circle|at|center|left|right|top|bottom|\(|\))+\)$/i,
  ],
  "background-color": [color],
  "border-color": [color],
  "text-align": [/^(left|center|right|justify)$/],
  "text-decoration": [/^(underline|line-through|none)$/],
  "font-style": [/^(italic|normal)$/],
  "object-fit": [/^(contain|cover|fill)$/],
  "flex-direction": [/^(row|column)$/],
  "justify-content": [/^(center|flex-start|flex-end|space-between)$/],
}
for (const name of [
  "font-size",
  "font-weight",
  "line-height",
  "letter-spacing",
  "height",
  "width",
  "min-height",
  "max-width",
  "aspect-ratio",
  "flex-basis",
  "gap",
  "border-radius",
  "border-width",
  "border-style",
  "opacity",
  "column-gap",
  "row-gap",
])
  styles[name] = [dimension]
for (const side of ["", "-left", "-right", "-top", "-bottom"]) {
  styles["margin" + side] = [dimension]
  styles["padding" + side] = [dimension]
}
// Group layout lives in block attributes, not the saved HTML. Reconstruct
// only known classes before sanitization. Never interpolate arbitrary CSS.
function render(block: ReturnType<typeof parse>[number]): string {
  if (block.attrs?.metadata?.blockVisibility === false) return ""
  let index = 0
  const markup = block.innerContent
    .map((chunk) => chunk ?? render(block.innerBlocks[index++]))
    .join("")
  const layout = block.attrs?.layout
  if (block.blockName !== "core/group" || layout?.type !== "flex") return markup
  const orientation = layout.orientation === "vertical" ? "is-vertical" : "is-horizontal"
  return markup.replace(
    'class="wp-block-group',
    'class="wp-block-group is-layout-flex ' + orientation,
  )
}
export function blockHTML(source: string) {
  return articleHTML(parse(source).map(render).join(""))
}
export function articleHTML(source: string) {
  return sanitize(source, {
    allowedTags: [
      ...sanitize.defaults.allowedTags,
      "img",
      "audio",
      "video",
      "source",
      "details",
      "summary",
      "mark",
      "del",
      "ins",
    ],
    allowedAttributes: {
      "*": ["class", "style", "id", "title"],
      a: ["href", "download", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      video: ["src", "controls", "poster", "loop", "muted", "playsinline"],
      audio: ["src", "controls", "loop"],
      source: ["src", "type"],
      ol: ["start", "reversed", "type"],
      details: ["open"],
      td: ["rowspan", "colspan"],
      th: ["rowspan", "colspan", "scope"],
    },
    allowedClasses: {
      "*": ["wp-*", "has-*", "is-*", "align*", "size-*", "columns-*", "items-justified-*"],
    },
    allowedStyles: { "*": styles },
    allowProtocolRelative: false,
  })
}
