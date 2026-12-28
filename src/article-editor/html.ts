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
  "text-transform": [/^(uppercase|lowercase|capitalize|none)$/],
  "grid-template-columns": [
    /^repeat\((?:[1-9]|1[0-2]),minmax\(0,1fr\)\)$/,
    /^repeat\(auto-(?:fit|fill),minmax\(min\(100%,[0-9.]+(?:px|rem|em|%|vw|vh|ch)\),1fr\)\)$/,
  ],
  "align-items": [/^(center|flex-start|flex-end|stretch)$/],
  "flex-wrap": [/^(wrap|nowrap)$/],
  "flex-direction": [/^(row|column)$/],
  "justify-content": [/^(center|flex-start|flex-end|space-between|space-around|space-evenly)$/],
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
// Keep layout declarations narrow enough to survive a second articleHTML pass.
const presets: Record<string, string> = {
  "20": "0.44rem",
  "30": "0.67rem",
  "40": "1rem",
  "50": "1.5rem",
  "60": "2.25rem",
  "70": "3.38rem",
  "80": "5.06rem",
}
function lengthValue(value: unknown) {
  if (typeof value !== "string") return
  const preset = /^var:preset\|spacing\|([2-8]0)$/.exec(value)
  if (preset) return presets[preset[1]]
  if (/^(?:0|(?:\d+|\d*\.\d+)(?:px|rem|em|%|vh|vw|ch))$/.test(value)) return value
}
function render(block: ReturnType<typeof parse>[number]): string {
  if (block.attrs?.metadata?.blockVisibility === false) return ""
  let index = 0
  const markup = block.innerContent
    .map((chunk) => chunk ?? render(block.innerBlocks[index++]))
    .join("")
  if (!["core/group", "core/buttons", "core/columns"].includes(block.blockName || "")) return markup
  const layout = block.attrs?.layout
  const gap = block.attrs?.style?.spacing?.blockGap
  const rules: string[] = []
  const classes: string[] = []
  for (const [property, value] of [
    ["row-gap", gap?.top],
    ["column-gap", gap?.left],
    ["gap", gap],
  ]) {
    const length = lengthValue(value)
    if (length) rules.push(property + ":" + length)
  }
  if (layout?.type === "grid") {
    classes.push("is-layout-grid")
    const count = layout.columnCount
    const placement = layout.autoFit === true ? "auto-fit" : "auto-fill"
    const minimum = lengthValue(layout.minimumColumnWidth) || "12rem"
    const columns =
      Number.isInteger(count) && count >= 1 && count <= 12
        ? "repeat(" + count + ",minmax(0,1fr))"
        : "repeat(" + placement + ",minmax(min(100%," + minimum + "),1fr))"
    rules.push("grid-template-columns:" + columns)
  } else if (layout?.type === "flex" || block.blockName === "core/buttons") {
    const vertical = layout?.orientation === "vertical"
    classes.push("is-layout-flex", vertical ? "is-vertical" : "is-horizontal")
    const horizontal = new Map([
      ["left", "flex-start"],
      ["center", "center"],
      ["right", "flex-end"],
      ["space-between", "space-between"],
      ["space-around", "space-around"],
      ["space-evenly", "space-evenly"],
      ["stretch", "stretch"],
    ]).get(layout?.justifyContent)
    const alignment = new Map([
      ["top", "flex-start"],
      ["center", "center"],
      ["bottom", "flex-end"],
      ["space-between", "space-between"],
      ["stretch", "stretch"],
    ]).get(layout?.verticalAlignment)
    if (horizontal) rules.push((vertical ? "align-items:" : "justify-content:") + horizontal)
    if (alignment) rules.push((vertical ? "justify-content:" : "align-items:") + alignment)
    if (layout?.flexWrap || !vertical)
      rules.push("flex-wrap:" + (layout?.flexWrap === "nowrap" ? "nowrap" : "wrap"))
  }
  if (!classes.length && !rules.length) return markup
  return markup.replace(/^(\s*<[a-z][\w-]*\b[^>]*)(>)/i, (_, tag: string) => {
    if (classes.length) tag = tag.replace(/class="(wp-block-[\w-]+)/, "$& " + classes.join(" "))
    if (rules.length) {
      const css = rules.join(";")
      tag = /\sstyle="/.test(tag)
        ? tag.replace('style="', 'style="' + css + ";")
        : tag + ' style="' + css + '"'
    }
    return tag + ">"
  })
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
      a: ["href", "download", "rel", "target"],
      img: ["src", "alt", "width", "height", "loading"],
      video: ["src", "controls", "poster", "loop", "muted", "playsinline"],
      audio: ["src", "controls", "loop"],
      source: ["src", "type"],
      ol: ["start", "reversed", "type"],
      details: ["open"],
      td: ["rowspan", "colspan"],
      th: ["rowspan", "colspan", "scope"],
    },
    transformTags: {
      "*"(tagName, attribs) {
        if (attribs.style)
          attribs.style = attribs.style.replace(
            /var\(--wp--preset--spacing--([2-8]0)\)/g,
            (_, key: string) => presets[key],
          )
        return { tagName, attribs }
      },
      a(tagName, attribs) {
        if (attribs.target === "_blank") {
          const rel = (attribs.rel || "")
            .split(/\s+/)
            .filter((t) => t && t.toLowerCase() !== "opener")
          attribs.rel = [...new Set([...rel, "noopener"])].join(" ")
        } else delete attribs.target
        return { tagName, attribs }
      },
    },
    allowedClasses: {
      "*": ["wp-*", "has-*", "is-*", "align*", "size-*", "columns-*", "items-justified-*"],
    },
    allowedStyles: { "*": styles },
    allowProtocolRelative: false,
  })
}
