/**
 * Serverless-safe HTML sanitizer (no jsdom / isomorphic-dompurify).
 * Used by Muse ingest and article rendering on Vercel.
 */

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "hr",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "code",
  "pre",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "caption",
  "span",
  "div",
])

const VOID_TAGS = new Set(["br", "hr", "img"])

function safeHref(value: string): string | null {
  const v = value.trim()
  if (!v) return null
  const lower = v.toLowerCase()
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return null
  }
  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("mailto:") ||
    lower.startsWith("tel:") ||
    lower.startsWith("/") ||
    lower.startsWith("#")
  ) {
    return v.slice(0, 2000)
  }
  return null
}

function safeSrc(value: string): string | null {
  const v = value.trim()
  if (!v) return null
  const lower = v.toLowerCase()
  if (!(lower.startsWith("https://") || lower.startsWith("http://"))) return null
  return v.slice(0, 2000)
}

function sanitizeAttributes(tag: string, rawAttrs: string): string {
  const attrs: string[] = []
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g
  let match: RegExpExecArray | null
  while ((match = re.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase()
    const value = match[2] ?? match[3] ?? match[4] ?? ""
    if (name.startsWith("on")) continue
    if (name === "style" || name === "srcset") continue

    if (tag === "a" && name === "href") {
      const href = safeHref(value)
      if (href) {
        attrs.push(`href="${href.replace(/"/g, "&quot;")}"`)
        attrs.push('rel="noopener noreferrer"')
      }
      continue
    }

    if (tag === "img" && name === "src") {
      const src = safeSrc(value)
      if (src) attrs.push(`src="${src.replace(/"/g, "&quot;")}"`)
      continue
    }

    if (tag === "img" && (name === "alt" || name === "width" || name === "height")) {
      attrs.push(`${name}="${value.replace(/"/g, "&quot;").slice(0, 300)}"`)
      continue
    }

    if (
      (tag === "td" || tag === "th") &&
      (name === "colspan" || name === "rowspan" || name === "scope")
    ) {
      const cleaned = value.replace(/[^0-9a-zA-Z_\-]/g, "").slice(0, 20)
      if (cleaned) attrs.push(`${name}="${cleaned}"`)
      continue
    }

    if (name === "class" || name === "id") {
      const cleaned = value.replace(/[^a-zA-Z0-9_\-\s]/g, "").slice(0, 120)
      if (cleaned) attrs.push(`${name}="${cleaned}"`)
    }
  }
  return attrs.length ? ` ${attrs.join(" ")}` : ""
}

/**
 * Strip dangerous tags/attrs while keeping common article markup.
 */
export function sanitizeArticleHtml(html: string | null | undefined): string {
  if (!html || typeof html !== "string") return ""

  let input = html
    .replace(/<\s*(script|style|iframe|object|embed|form|input|button|textarea|link|meta)[\s\S]*?<\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|input|button|textarea|link|meta)[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")

  input = input.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?>/g, (full, rawTag: string, rawAttrs = "") => {
    const tag = rawTag.toLowerCase()
    const isClose = full.startsWith("</")
    if (!ALLOWED_TAGS.has(tag)) return ""
    if (isClose) return VOID_TAGS.has(tag) ? "" : `</${tag}>`
    const attrs = sanitizeAttributes(tag, rawAttrs || "")
    if (VOID_TAGS.has(tag)) return `<${tag}${attrs}>`
    return `<${tag}${attrs}>`
  })

  return input.trim()
}
