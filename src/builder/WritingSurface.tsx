import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react"
import { type Doc, type Block, copy } from "./model"
import { articleText } from "./blog"
import { writingBlock, shortcutKey } from "./WriterTools"

type Position = { id: string; edge?: "start" | "end"; slash?: boolean }
type Props = {
  children: ReactNode
  d: Doc
  selected: string
  select: (id: string) => void
  focus: (pos: Position) => void
  canMove: (b: Block) => boolean
  update: (fn: (d: Doc) => void) => void
  help: () => void
  undo: (back: boolean) => void
}
const prose = (b?: Block) =>
  !!b && ["Heading", "Text", "List", "Quote"].includes(b.type) && !b.bind.text

const controls =
  "button,a,label,form,dialog,select,input,textarea,video,audio,.wp-bar,.wp-more,.wp-slash,.wp-link-dialog"
const paragraph = (text = "") => {
  const b = writingBlock("Text")
  b.p.text = text
  return b
}

export function WritingSurface({
  children,
  d,
  selected,
  select,
  focus,
  canMove,
  update,
  help,
  undo,
}: Props) {
  const surface = useRef<HTMLDivElement>(null)
  const [range, mark] = useState<string[]>([])
  const clipboard = useRef<{ plain: string; blocks: Block[] } | null>(null)
  function place(b: Block, edge: Position["edge"] = "start") {
    mark([])
    select(b.id)
    focus({ id: b.id, edge })
  }
  function put(at: number) {
    const reuse = [d.nodes[at], d.nodes[at - 1]].find(
      (b) => b?.type === "Text" && !b.p.text && !b.bind.text && canMove(b),
    )
    if (reuse) return place(reuse)
    const next = paragraph()
    update((doc) => doc.nodes.splice(at, 0, next))
    place(next)
  }
  function pickBlock(ids: string[]) {
    if (!ids.length) return put(0)
    window.getSelection()?.removeAllRanges()
    surface.current?.focus({ preventScroll: true })
    mark(ids)
  }
  function click(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement
    if (target.closest(controls)) return
    const root = target.closest<HTMLElement>("[data-write]")
    if (root && e.shiftKey && selected) {
      const start = d.nodes.findIndex((n) => n.id === selected),
        end = d.nodes.findIndex((n) => n.id === root.dataset.write)
      if (start >= 0 && end >= 0)
        pickBlock(d.nodes.slice(Math.min(start, end), Math.max(start, end) + 1).map((n) => n.id))
      return
    }
    if (target.closest("[contenteditable=true],.ms-protected,table,.wp-media-item")) return
    if (root) {
      const b = d.nodes.find((n) => n.id === root.dataset.write)
      if (b && !prose(b)) pickBlock([b.id])
      else if (b) place(b, "end")
      return
    }
    if (!window.getSelection()?.isCollapsed) return
    const rows = Array.from(
      surface.current!.querySelectorAll<HTMLElement>("article > [data-write]"),
    )
    const at = rows.findIndex((row) => row.getBoundingClientRect().bottom >= e.clientY)
    if (at < 0) return put(d.nodes.length)
    const rect = rows[at].getBoundingClientRect()
    if (e.clientY >= rect.top && prose(d.nodes[at]))
      return place(d.nodes[at], e.clientX < rect.left ? "start" : "end")
    put(at + (e.clientY > (rect.top + rect.bottom) / 2 ? 1 : 0))
  }
  // Follow native selection without re-rendering Lexical on every pointer move.
  useEffect(() => {
    const el = surface.current!
    function syncSelection() {
      const selection = window.getSelection()
      el.toggleAttribute(
        "data-highlight",
        !!selection && !selection.isCollapsed && el.contains(selection.anchorNode),
      )
    }
    document.addEventListener("selectionchange", syncSelection)
    return () => document.removeEventListener("selectionchange", syncSelection)
  }, [])

  // A range is a selection of blocks, separate from a Lexical character selection.
  function replace(ids: string[], blocks: Block[] = []) {
    const clear = d.nodes.filter((b) => ids.includes(b.id) && canMove(b))
    const first = d.nodes.findIndex((b) => ids.includes(b.id))
    if (first < 0) return mark([])
    const keep = d.nodes.filter((b) => !clear.includes(b))
    if (!keep.length && !blocks.length) blocks.push(paragraph())
    keep.splice(first, 0, ...blocks)
    const after = keep.slice(first + blocks.length).find((b) => prose(b) && canMove(b))
    const prev = keep
      .slice(0, first)
      .reverse()
      .find((b) => prose(b) && canMove(b))
    const active = blocks.at(-1) || after || prev
    if (!active) keep.splice(first, 0, paragraph())
    update((doc) => {
      doc.nodes = keep
    })
    place(active || keep[first], blocks.length || !after ? "end" : "start")
  }
  useEffect(() => {
    const el = surface.current!
    const outside = () => {
      if (range.length) mark([])
    }
    const keydown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || document.querySelector("dialog[open],.wp-slash"))
        return
      const target = e.target as HTMLElement
      const here = el.contains(target)
      if (!here && target !== document.body && !target.closest(".wp .ms-top")) return
      if (target.closest("input,textarea,select,[contenteditable=true]:not(.ms-prose)")) return
      const mod = e.ctrlKey || e.metaKey
      const k = shortcutKey(e)
      const stop = () => {
        e.preventDefault()
        e.stopPropagation()
      }
      if (mod && k === "a") {
        stop()
        pickBlock(d.nodes.map((b) => b.id))
        return
      }
      if (mod && e.shiftKey && e.code === "Slash") {
        stop()
        help()
        return
      }
      if (mod && (k === "z" || k === "y")) {
        stop()
        mark([])
        undo(k === "z" && !e.shiftKey)
        return
      }
      if (!here) return
      if (
        (e.shiftKey && e.altKey && k === "z") ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "Backspace")
      ) {
        const id = target.closest<HTMLElement>("[data-write]")?.dataset.write
        if (range.length || id) {
          stop()
          replace(range.length ? range : [id!])
        }
        return
      }
      if (range.length) {
        if (e.key === "Escape") {
          stop()
          mark([])
          return
        }
        if (["Backspace", "Delete"].includes(e.key)) {
          stop()
          replace(range)
          return
        }
        if (e.key === "Enter" || (!mod && !e.altKey && e.key.length === 1)) {
          stop()
          replace(range, [paragraph(e.key === "Enter" ? "" : e.key)])
          return
        }
        const items = d.nodes.filter((b) => range.includes(b.id))
        if (mod && e.shiftKey && k === "d" && items.length) {
          stop()
          const clones = copy(items.filter(canMove))
          if (clones.length) {
            update((x) => x.nodes.splice(d.nodes.indexOf(items.at(-1)!) + 1, 0, ...clones))
            pickBlock(clones.map((b) => b.id))
          }
          return
        }
        if (["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(e.key) && items.length) {
          stop()
          const reverse = ["ArrowLeft", "ArrowUp"].includes(e.key)
          place(reverse ? items[0] : items.at(-1)!, reverse ? "start" : "end")
        }
        return
      }
      const input = target.closest<HTMLElement>(".ms-prose[contenteditable=true]")
      const index = d.nodes.findIndex(
        (b) => b.id === target.closest<HTMLElement>("[data-write]")?.dataset.write,
      )
      const b = d.nodes[index]
      if (!input || !b || !prose(b) || !canMove(b)) return
      if (mod && e.altKey && /^Digit[0-6]$/.test(e.code)) {
        stop()
        const level = e.code.slice(-1)
        update((x) => {
          const n = x.nodes[index]
          n.type = level === "0" ? "Text" : "Heading"
          n.name = n.type
          n.p.level = level
        })
        return
      }
      if (e.altKey || mod || e.shiftKey) return
      const s = window.getSelection()
      if (!s?.rangeCount || !input.contains(s.anchorNode) || !input.contains(s.focusNode)) return
      const deleting = e.key === "Backspace" || e.key === "Delete"
      const reverse = e.key === "Backspace" || e.key === "ArrowLeft" || e.key === "ArrowUp"
      if (!deleting && !e.key.startsWith("Arrow")) return
      const text = input.textContent || ""
      if (deleting && (!text || (!s.isCollapsed && s.toString() === text))) {
        stop()
        replace([b.id])
        return
      }
      if (!s.isCollapsed) return
      const r = s.getRangeAt(0).cloneRange()
      if (reverse) r.setStart(input, 0)
      else r.setEnd(input, input.childNodes.length)
      if (r.toString()) return
      const neighbor = index + (reverse ? -1 : 1)
      const other = d.nodes[neighbor]
      if (!other) return
      if (!canMove(other) || !prose(other)) {
        if (!deleting) {
          stop()
          pickBlock([other.id])
        }
        return
      }
      stop()
      if (!deleting) {
        place(other, reverse ? "end" : "start")
        return
      }
      const [first, second] = reverse ? [other, b] : [b, other]
      const offset = reverse
        ? el.querySelector<HTMLElement>('[data-write="' + first.id + '"] .ms-prose')?.textContent
            ?.length || 0
        : text.length
      update((x) => {
        const i = Math.min(index, neighbor)
        x.nodes[i].p.text = (first.p.text || "") + (second.p.text || "")
        x.nodes.splice(i + 1, 1)
      })
      select(first.id)
      requestAnimationFrame(() => {
        const input = el.querySelector<HTMLElement>('[data-write="' + first.id + '"] .ms-prose')
        if (!input) return
        input.focus()
        const walker = document.createTreeWalker(input, NodeFilter.SHOW_TEXT)
        let rest = offset
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (rest <= (n.textContent?.length || 0)) {
            window.getSelection()?.collapse(n, rest)
            return
          }
          rest -= n.textContent?.length || 0
        }
      })
    }
    const copying = (e: ClipboardEvent) => {
      if (!range.length || !e.clipboardData || document.activeElement !== el) return
      const blocks = d.nodes.filter((b) => range.includes(b.id))
      const plain = blocks.map((b) => articleText([b]) || b.p.src || b.name).join("\n\n")
      clipboard.current = { plain, blocks: copy(blocks.filter(canMove)) }
      e.preventDefault()
      e.clipboardData.setData("text/plain", plain)
      if (e.type === "cut") replace(range)
    }
    const paste = (e: ClipboardEvent) => {
      if (!e.clipboardData) return
      const text = e.clipboardData.getData("text/plain")
      if (!text) return
      const local = clipboard.current?.plain === text ? clipboard.current.blocks : null
      const parts = text.trim().split(/\r?\n\s*\r?\n/)
      let ids = range
      if (!range.length || document.activeElement !== el) {
        // Let Lexical handle inline paste, including its rich text formatting.
        if (!local?.length && parts.length < 2) return
        const target = e.target as HTMLElement
        if (!target.matches(".ms-prose[contenteditable=true]")) return
        const id = target.closest<HTMLElement>("[data-write]")?.dataset.write
        const block = d.nodes.find((b) => b.id === id)
        if (block?.type !== "Text" || !canMove(block) || block.bind.text || block.p.text) return
        ids = [block.id]
      }
      if (local && !local.length) return
      e.preventDefault()
      e.stopPropagation()
      replace(ids, local ? copy(local) : parts.map(paragraph))
    }
    window.addEventListener("keydown", keydown, true)
    document.addEventListener("pointerdown", outside, true)
    el.addEventListener("copy", copying)
    el.addEventListener("cut", copying)
    el.addEventListener("paste", paste, true)
    return () => {
      window.removeEventListener("keydown", keydown, true)
      document.removeEventListener("pointerdown", outside, true)
      el.removeEventListener("copy", copying)
      el.removeEventListener("cut", copying)
      el.removeEventListener("paste", paste, true)
    }
  })
  return (
    <div
      ref={surface}
      className="ms-writing"
      tabIndex={-1}
      aria-label="Article body"
      onClick={click}
    >
      {range.length > 0 && (
        <>
          <style>
            {range.map((id) => '.ms-writing [data-write="' + CSS.escape(id) + '"]').join(",") +
              "{background:#dce7ff!important;outline:3px solid #dce7ff}"}
          </style>
          <div className="wp-selection" role="status">
            {range.length} selected ·{" "}
            {d.nodes.filter((b) => range.includes(b.id) && !canMove(b)).length} locked
          </div>
        </>
      )}
      {children}
    </div>
  )
}

export function WritingShortcuts() {
  return (
    <dl className="wp-shortcuts">
      {Object.entries({
        "Select all blocks": "Ctrl / ⌘ A",
        "Select a range": "Shift + click",
        "Duplicate block": "Ctrl / ⌘ Shift D",
        "Insert before / after": "Ctrl / ⌘ Alt T / Y",
        "Move block": "Alt ↑ / ↓",
        "Paragraph / Heading 1–6": "Ctrl / ⌘ Alt 0–6",
        "Remove block": "Shift Alt Z",
        "New block": "Enter",
        "Line break": "Shift Enter",
        "Insert a block": "/",
        "Bold / Italic": "Ctrl / ⌘ B / I",
        "Insert link": "Ctrl / ⌘ K",
        "Undo / Redo": "Ctrl / ⌘ Z / Shift Z",
        "Save draft": "Ctrl / ⌘ S",
        "Keyboard shortcuts": "Ctrl / ⌘ Shift /",
      }).map(([label, key]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <kbd>{key}</kbd>
          </dd>
        </div>
      ))}
    </dl>
  )
}
