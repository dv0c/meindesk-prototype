import React from "react"
import { Lexer, type Token } from "marked"
import { safeURL } from "./model"

// Public pages use only the inline marks supported by the writer. Raw HTML is
// always a text node and links cannot nest inside a linked layer.
function marks(tokens: Token[], links: boolean): React.ReactNode {
  return tokens.map((token, i) => {
    switch (token.type) {
      case "strong":
        return <strong key={i}>{marks(token.tokens ?? [], links)}</strong>
      case "em":
        return <em key={i}>{marks(token.tokens ?? [], links)}</em>
      case "del":
        return <s key={i}>{marks(token.tokens ?? [], links)}</s>
      case "codespan":
        return <code key={i}>{token.text}</code>
      case "escape":
        return token.text
      case "br":
        return <br key={i} />
      case "link": {
        if (!token.raw.startsWith("[")) return token.raw
        const url = safeURL(token.href)
        const label = marks(token.tokens ?? [], false)
        return links && url ? (
          <a key={i} href={url}>
            {label}
          </a>
        ) : (
          <React.Fragment key={i}>{label}</React.Fragment>
        )
      }
      default:
        return token.raw
    }
  })
}
export function Inline({ text = "", links = true }: { text?: string; links?: boolean }) {
  if (!/[\[*_`~\\]/.test(text)) return <>{text}</>
  return <>{marks(Lexer.lexInline(text), links)}</>
}
