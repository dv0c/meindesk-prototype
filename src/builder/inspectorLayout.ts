import type { Dict } from "./model"

// Split only at top-level spaces. A calc() or clamp() is one side.
export function boxParts(value: string) {
  const tokens: string[] = []
  let depth = 0, token = ""
  for (const ch of (value || "0").trim() + " ") {
    if (ch === "(") depth++
    if (ch === ")" && --depth < 0) return
    if (!depth && ch === "/") return
    if (!depth && /\s/.test(ch)) {
      if (token) tokens.push(token)
      token = ""
    } else token += ch
  }
  if (depth || !tokens.length || tokens.length > 4) return
  const [a, b = a, c = a, d = b] = tokens
  return [a, b, c, d]
}

export function pixels(value: string) {
  return /^-?(?:\d+\.?\d*|\.\d+)$/.test(value) ? value + "px" : value
}

export function alignedStyle(style: Dict, display: string, index: number): Dict {
  if (index >= 6) return { [index === 6 ? "width" : "height"]: "100%" }
  const horizontal = index < 3
  const side = index % 3
  if (style.position === "absolute" || style.position === "fixed") {
    const [x = "0", y = "0"] = style.translate && style.translate !== "none"
      ? style.translate.split(/\s+/) : []
    const offset = side === 1 ? "-50%" : "0"
    return {
      [horizontal ? "left" : "top"]: ["0", "50%", "auto"][side],
      [horizontal ? "right" : "bottom"]: side === 2 ? "0" : "auto",
      translate: horizontal ? offset + " " + y : x + " " + offset,
    }
  }
  const text = ["left", "center", "right"][side]
  if (display === "grid") return { [horizontal ? "justifyItems" : "alignItems"]: ["start", "center", "end"][side] }
  if (display !== "flex" && horizontal) return { textAlign: text }
  const direction = style.flexDirection || "column"
  const main = horizontal === direction.startsWith("row")
  const value = ["flex-start", "center", "flex-end"][main && direction.endsWith("reverse") ? 2 - side : side]
  return {
    ...(display === "flex" ? {} : { display: "flex", flexDirection: direction }),
    [main ? "justifyContent" : "alignItems"]: value,
    ...(horizontal ? { textAlign: text } : {}),
  }
}
