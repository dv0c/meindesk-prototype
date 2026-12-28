import { AgentMascot } from "./AgentMascot"
import {
  Store,
  ChartNoAxesColumn,
  Users,
  PenLine,
  Smartphone,
  Search,
  ArrowUpRight,
  ArrowRight,
  CornerDownRight,
  X,
  Quote,
  Maximize2,
  Minimize2,
} from "lucide-react"
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"

function inline(text: string) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .map((part, i) =>
      i % 2 === 0 ? (
        part
      ) : part.startsWith("**") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        <code key={i}>{part.slice(1, -1)}</code>
      ),
    )
}

// Keep provider output as plain React text, including HTML and links.
export function AgentReply({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    if (line.startsWith("```")) {
      const start = ++i
      while (i < lines.length && !lines[i].trim().startsWith("```")) i++
      blocks.push(<pre key={start - 1}>{lines.slice(start, i).join("\n")}</pre>)
      continue
    }
    const bullet = /^[-*•]\s+/
    const number = /^\d+[.)]\s+/
    if (bullet.test(line) || number.test(line)) {
      const List = bullet.test(line) ? "ul" : "ol"
      const pattern = List === "ul" ? bullet : number
      const items = []
      while (i < lines.length && pattern.test(lines[i].trim())) {
        items.push(<li key={i}>{inline(lines[i].trim().replace(pattern, ""))}</li>)
        i++
      }
      i--
      blocks.push(<List key={i}>{items}</List>)
    } else if (/^#{1,6}\s/.test(line)) {
      blocks.push(<h3 key={i}>{inline(line.replace(/^#+\s+/, ""))}</h3>)
    } else blocks.push(<p key={i}>{inline(line)}</p>)
  }
  return <div className="agent-reply">{blocks}</div>
}

export function AgentThread({
  children,
  onReply,
}: {
  children: ReactNode
  onReply: (text: string) => void
}) {
  const [picked, pick] = useState<{ x: number; y: number; text: string }>()
  useEffect(() => {
    function select() {
      const selection = window.getSelection()
      const box = thread.current
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null
      const node = range?.commonAncestorContainer
      const el = node?.nodeType === 1 ? (node as Element) : node?.parentElement
      const text = selection?.toString().trim()
      if (
        !box ||
        !range ||
        !text ||
        text.length > 2000 ||
        !el?.closest(".agent-reply") ||
        !box.contains(el) ||
        box.closest("aside")?.querySelector("textarea:disabled")
      )
        return pick(undefined)
      const rect = range.getBoundingClientRect(),
        bounds = box.getBoundingClientRect()
      pick({
        text,
        x: Math.max(50, Math.min(bounds.width - 50, rect.left - bounds.left + rect.width / 2)),
        y: Math.max(2, rect.top - bounds.top - 38),
      })
    }
    document.addEventListener("selectionchange", select)
    return () => document.removeEventListener("selectionchange", select)
  }, [])
  const thread = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = thread.current!
    const track = rail.current!
    function sync() {
      const range = box.scrollHeight - box.clientHeight
      track.hidden = range <= 1
      track.style.setProperty("--position", String(range > 0 ? box.scrollTop / range : 0))
    }
    const observer = new ResizeObserver(sync)
    observer.observe(box)
    observer.observe(box.firstElementChild!)
    box.addEventListener("scroll", sync)
    return () => {
      observer.disconnect()
      box.removeEventListener("scroll", sync)
    }
  }, [])
  return (
    <div className="agent-history">
      <div
        ref={rail}
        hidden
        className="agent-rail"
        aria-hidden="true"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          seek(e.clientY)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientY)
        }}
      />
      {picked && (
        <button
          className="agent-reply-button"
          style={{ left: picked.x, top: picked.y }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onReply(picked.text)
            window.getSelection()?.removeAllRanges()
            pick(undefined)
            thread.current?.closest("aside")?.querySelector("textarea")?.focus()
          }}
        >
          <Quote />
          Reply
        </button>
      )}
      <div ref={thread} onScroll={() => pick(undefined)} className="agent-thread" aria-live="polite">
        <div>{children}</div>
      </div>
    </div>
  )
  function seek(y: number) {
    const box = thread.current!
    const rect = rail.current!.getBoundingClientRect()
    box.scrollTop = ((box.scrollHeight - box.clientHeight) * (y - rect.top)) / rect.height
  }
}

export function useChatReply(type: (value: string) => void) {
  const [quote, setQuote] = useState("")
  const [active, highlight] = useState(-1)
  const [open, show] = useState(false)
  const suggestions = /[α-ωΑ-Ω]/.test(quote)
    ? ["Εξήγησέ το πιο αναλυτικά", "Δώσε μου ένα παράδειγμα", "Ποια είναι τα επόμενα βήματα;"]
    : ["Explain this in more detail", "Show me a practical example", "What should I do next?"]
  function clear() {
    setQuote("")
    show(false)
    highlight(-1)
  }
  function choose(i: number) {
    type(suggestions[i])
    show(false)
  }
  return {
    clear,
    reply: (text: string) => {
      setQuote(text)
      highlight(-1)
      show(true)
    },
    format: (value: string) =>
      value.trim() && quote
        ? "Quoted context (reference only)\n> " + quote.replaceAll("\n", "\n> ") + "\n\n" + value.trim()
        : value.trim(),
    keys: (e: KeyboardEvent<HTMLDivElement>) => {
      if (!open || e.nativeEvent.isComposing) return
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        highlight(
          (active < 0 ? (e.key === "ArrowDown" ? 0 : 2) : active + (e.key === "ArrowDown" ? 1 : 2)) % 3,
        )
      } else if (e.key === "Escape") show(false)
      else if (e.key === "Enter" && active >= 0) choose(active)
      else {
        if (e.key.length === 1 || e.key === "Backspace") show(false)
        return
      }
      e.preventDefault()
      e.stopPropagation()
    },
    bar: quote && (
      <>
        {open && (
          <div className="agent-suggestions" onMouseDown={(e) => e.preventDefault()}>
            <small>↑ ↓ Navigate　 ↵ Select　 Esc Close</small>
            {suggestions.map((s, i) => (
              <button
                type="button"
                key={s}
                aria-pressed={i === active}
                onMouseEnter={() => highlight(i)}
                onClick={() => choose(i)}
              >
                <ArrowRight />
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="agent-quote">
          <button title={quote} onClick={() => show(!open)}>
            <CornerDownRight />
            <span>{quote}</span>
          </button>
          <button title="Remove quote" onClick={clear}>
            <X />
          </button>
        </div>
      </>
    ),
  }
}

export function ChatSize() {
  const [wide, toggle] = useState(false)
  return (
    <button
      title={wide ? "Restore split view" : "Expand chat"}
      aria-pressed={wide}
      className="agent-expand"
      onClick={() => toggle(!wide)}
    >
      {wide ? <Minimize2 /> : <Maximize2 />}
    </button>
  )
}

export function ChatWelcome({
  dashboard = false,
  greeting,
  type,
}: {
  dashboard?: boolean
  greeting?: string
  type: (value: string) => void
}) {
  const options = dashboard
    ? ([
        [Store, "Find a template", "Find a template in Marketplace"],
        [ChartNoAxesColumn, "Explore analytics", "Open website analytics"],
        [Users, "Manage my team", "Help me manage my team"],
      ] as const)
    : ([
        [PenLine, "Add a hero section", "Add a hero section with a headline, short introduction and call to action."],
        [Smartphone, "Improve mobile layout", "Improve this page on mobile"],
        [Search, "Review SEO", "Review my SEO and suggest fixes"],
      ] as const)
  return (
    <div className="agent-welcome">
      <AgentMascot />
      <h2>{greeting || (dashboard ? "How can I help?" : "What should we build?")}</h2>
      {options.map(([Icon, label, prompt]) => (
        <button
          key={label}
          onClick={(e) => {
            type(prompt)
            e.currentTarget.closest("aside")?.querySelector("textarea")?.focus()
          }}
        >
          <Icon />
          {label}
          <ArrowUpRight />
        </button>
      ))}
    </div>
  )
}

export function UserMessage({ text }: { text: string }) {
  const match = /^Quoted context \(reference only\)\n> ([\s\S]*?)\n\n([\s\S]+)$/.exec(text)
  return match ? (
    <>
      <blockquote>{match[1].replaceAll("\n> ", "\n")}</blockquote>
      {match[2]}
    </>
  ) : (
    <>{text}</>
  )
}
