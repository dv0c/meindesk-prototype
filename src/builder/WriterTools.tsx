import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  Image as Picture,
  Heading,
  Images,
  List,
  Quote,
  CodeXml,
  Archive,
  Music,
  Text,
  Table,
  Minus,
  Video,
  Link2,
  PanelTop,
  GripVertical,
  ChevronUp,
  ChevronDown,
  AlignLeft,
  AlignRight,
  AlignCenter,
  Bold,
  Italic,
  EllipsisVertical,
  Lock,
  Unlock,
  Blocks,
  Pilcrow,
} from "lucide-react"
import { createPortal } from "react-dom"
import { type Block, type Type, type Doc, type Dict, node, copy } from "./model"
import { makeBlock } from "./starters"

// Greek input and macOS Option can change event.key to a non-Latin character.
export function shortcutKey(e: Pick<KeyboardEvent, "key" | "code">) {
  if (/^[a-z]$/i.test(e.key) || !e.code.startsWith("Key")) return e.key.toLowerCase()
  return e.code.slice(3).toLowerCase()
}

export const commands = [
  ["Reusable Block", Pilcrow, "Widget"],
  ["Image", Picture, "Image"],
  ["Heading", Heading, "Heading"],
  ["Gallery", Images, "Gallery"],
  ["List", List, "List"],
  ["Quote", Quote, "Quote"],
  ["Shortcode", CodeXml, "Shortcode"],
  ["Archives", Archive, "Archives"],
  ["Audio", Music, "Audio"],
  ["Paragraph", Text, "Text"],
  ["Table", Table, "Table"],
  ["Separator", Minus, "Divider"],
  ["Video", Video, "Video"],
  ["Button", Link2, "Button"],
  ["Section", PanelTop, "Section"],
] as const
export const icon = (type: Type) =>
  type === "Text" ? Pilcrow : commands.find((c) => c[2] === type)?.[1] || Blocks
export function writingBlock(type: Type) {
  const b = makeBlock(type)
  if (type === "Image") b.p = { src: "", alt: "" }
  if (type === "Gallery") b.children = [writingBlock("Image"), writingBlock("Image")]
  if (type === "Table") b.p.text = "Column 1 | Column 2\n | "
  if (["Text", "Heading", "List", "Quote"].includes(type)) b.p.text = ""
  return b
}
export function allowSlash(el: HTMLElement) {
  if (el instanceof HTMLTextAreaElement)
    return (
      el.selectionStart === el.selectionEnd &&
      /(?:^|\s)$/.test(el.value.slice(0, el.selectionStart))
    )
  const r = window.getSelection()
  if (!r?.isCollapsed || !r.rangeCount || !el.contains(r.anchorNode)) return false
  const before = r.getRangeAt(0).cloneRange()
  before.selectNodeContents(el)
  before.setEnd(r.anchorNode!, r.anchorOffset)
  return /(?:^|\s)$/.test(before.toString())
}
export function openSlash(el: HTMLElement) {
  if (!allowSlash(el)) return false
  el.dispatchEvent(new CustomEvent("writer-slash", { bubbles: true }))
  return true
}
type Anchor = { el: HTMLElement; range?: Range }
function Slash({
  anchor,
  done,
  widgets,
}: {
  anchor: Anchor
  done: (b?: Block) => void
  widgets: Doc[]
}) {
  const [query, search] = useState(""),
    [index, point] = useState(0),
    [choose, list] = useState(false)
  const pop = useRef<HTMLDivElement>(null)
  const options = (
    choose
      ? widgets.map((w) => ({
          label: w.title,
          Icon: Blocks,
          get: () => node("Widget", { widget: w.id }, {}, [], w.title),
        }))
      : commands.map(([label, Icon, type]) => ({ label, Icon, get: () => writingBlock(type) }))
  ).filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
  function pick(i: number) {
    const b = options[i]?.get()
    if (b?.type === "Widget" && !b.p.widget) {
      list(true)
      search("")
      point(0)
      return
    }
    if (b) done(b)
  }
  useLayoutEffect(() => {
    const p = pop.current!,
      { el, range } = anchor
    const place = () => {
      const r = range?.getClientRects()[0] || el.getBoundingClientRect()
      const below = innerHeight - r.bottom - 16,
        above = r.top - 14
      const flip = below < 340 && above > below
      p.style.left = Math.max(8, Math.min(innerWidth - p.offsetWidth - 8, r.left)) + "px"
      p.style.maxHeight = Math.max(90, flip ? above : below) + "px"
      p.style.top = (flip ? Math.max(6, r.top - p.offsetHeight - 6) : r.bottom + 6) + "px"
    }
    place()
    window.addEventListener("scroll", place, true)
    window.addEventListener("resize", place)
    const outside = (e: PointerEvent) => {
      if (!p.contains(e.target as Node)) done()
    }
    document.addEventListener("pointerdown", outside, true)
    return () => {
      window.removeEventListener("scroll", place, true)
      window.removeEventListener("resize", place)
      document.removeEventListener("pointerdown", outside, true)
    }
  }, [anchor, query, choose])
  useLayoutEffect(() => {
    pop.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" })
  }, [index, query, choose])
  return createPortal(
    <div
      ref={pop}
      className="wp-slash"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.nativeEvent.isComposing) return
        if (e.key === "Escape" || (e.key === "Backspace" && !query)) {
          e.preventDefault()
          done()
        }
        if (e.key === "Enter") {
          e.preventDefault()
          pick(index)
        }
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault()
          point((index + (e.key === "ArrowDown" ? 1 : -1) + options.length) % (options.length || 1))
        }
        if (e.key === "Tab") done()
      }}
    >
      <input
        aria-label="Search blocks"
        role="combobox"
        aria-controls="wp-options"
        aria-activedescendant={options[index] ? "wp-opt-" + index : undefined}
        aria-expanded
        autoFocus
        value={query}
        onChange={(e) => {
          search(e.target.value)
          point(0)
        }}
      />
      <div id="wp-options" role="listbox">
        {options.map(({ label, Icon }, i) => (
          <button
            tabIndex={-1}
            role="option"
            key={i}
            id={"wp-opt-" + i}
            aria-selected={index === i}
            onMouseMove={() => point(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(i)}
          >
            <Icon />
            {label}
          </button>
        ))}
        {!options.length && (
          <p>
            {choose && !widgets.length ? "Save a block as reusable first." : "No matching blocks"}
          </p>
        )}
      </div>
    </div>,
    document.body,
  )
}
type ToolsProps = {
  b: Block
  widgets: Doc[]
  locked: boolean
  canPaste: boolean
  canMove: boolean
  action: (s: string) => void
  drag: (e: React.DragEvent) => void
  insert: (b: Block) => void
  align: (value: string) => void
}
export function WriterTools({
  b,
  widgets,
  locked,
  canPaste,
  canMove,
  action,
  drag,
  insert,
  align,
}: ToolsProps) {
  const bar = useRef<HTMLDivElement>(null)
  const [menu, toggle] = useState(""),
    [anchor, show] = useState<Anchor>()
  const [pos, place] = useState<React.CSSProperties>({})
  const Icon = icon(b.type)
  useLayoutEffect(() => {
    const el = bar.current!.parentElement!
    const start = (e: Event) => {
      if (locked) return
      const s = window.getSelection()
      show({
        el: e.target as HTMLElement,
        range:
          s?.rangeCount && !(e.target instanceof HTMLTextAreaElement)
            ? s.getRangeAt(0).cloneRange()
            : undefined,
      })
      toggle("")
    }
    el.addEventListener("writer-slash", start)
    return () => el.removeEventListener("writer-slash", start)
  }, [locked])
  useLayoutEffect(() => {
    if (!menu) return
    const box = bar.current!
    function layout() {
      const a = box.querySelector("[aria-expanded=true]")?.getBoundingClientRect()
      if (!a) return
      const above = a.top > innerHeight * 0.6
      place({
        left: Math.max(6, Math.min(a.left, innerWidth - 310)),
        top: above ? undefined : a.bottom + 12,
        bottom: above ? innerHeight - a.top + 11 : undefined,
        maxHeight: above ? a.top - 10 : innerHeight - a.bottom - 10,
      })
    }
    layout()
    const close = (e: Event) => {
      if (!box.contains(e.target as Node)) toggle("")
    }
    document.addEventListener("pointerdown", close, true)
    window.addEventListener("resize", layout)
    window.addEventListener("scroll", layout, true)
    return () => {
      document.removeEventListener("pointerdown", close, true)
      window.removeEventListener("resize", layout)
      window.removeEventListener("scroll", layout, true)
    }
  }, [menu])
  const name = b.type === "Text" ? "Paragraph" : b.type
  const rich = ["Text", "Heading", "Quote", "List"].includes(b.type)
  function command(s: string) {
    toggle("")
    if (["Bold", "Italic", "Link", "Strikethrough", "Code"].includes(s))
      bar.current?.parentElement
        ?.querySelector<HTMLButtonElement>('.ms-marks [title="' + s + '"]')
        ?.click()
    else if (["left", "center", "right"].includes(s)) align(s)
    else action(s)
  }
  const showMenu = (s: string) => ({
    "aria-expanded": menu === s,
    onClick: () => toggle(menu === s ? "" : s),
  })
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
  const item = (s: string, hint = "", disabled = false, extra?: React.ReactNode) => (
    <button key={s} disabled={disabled} onClick={() => command(s)}>
      {s}
      <kbd>
        {mac ? hint.replace("Ctrl+", "⌘+") : hint}
        {extra}
      </kbd>
    </button>
  )
  return (
    <>
      {anchor && (
        <Slash
          anchor={anchor}
          widgets={widgets}
          done={(next) => {
            show(undefined)
            anchor.el.focus({ preventScroll: true })
            const s = window.getSelection()
            if (s && anchor.range) {
              s.removeAllRanges()
              s.addRange(anchor.range)
            }
            if (next) insert(next)
          }}
        />
      )}
      <div
        className={"wp-bar " + (menu ? "wp-open" : "")}
        ref={bar}
        role="toolbar"
        aria-label={name + " tools"}
        onMouseDown={(e) => {
          if (!(e.target as Element).closest("[draggable=true]")) e.preventDefault()
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation()
            toggle("")
            bar.current?.querySelector<HTMLButtonElement>("[aria-expanded=true]")?.focus()
          }
          if (["ArrowUp", "ArrowDown"].includes(e.key) && menu) {
            const items = Array.from(
              bar.current!.querySelectorAll<HTMLButtonElement>(".wp-more button:enabled"),
            )
            e.preventDefault()
            items[
              (items.indexOf(document.activeElement as HTMLButtonElement) +
                (e.key === "ArrowDown" ? 1 : -1) +
                items.length) %
                items.length
            ]?.focus()
          }
        }}
      >
        <button aria-label="Change block type" disabled={!rich || locked} {...showMenu("type")}>
          <Icon />
        </button>
        <button aria-label="Drag block" disabled={!canMove} draggable={canMove} onDragStart={drag}>
          <GripVertical />
        </button>
        <div>
          <button disabled={!canMove} aria-label="Move up" onClick={() => command("Up")}>
            <ChevronUp />
          </button>
          <button disabled={!canMove} aria-label="Move down" onClick={() => command("Down")}>
            <ChevronDown />
          </button>
        </div>
        <i />
        <button aria-label="Alignment" disabled={locked} {...showMenu("align")}>
          <AlignLeft />
        </button>
        {rich && (
          <>
            <i />
            {[Bold, Italic, Link2].map((I, i) => (
              <button
                key={i}
                aria-pressed={
                  i === 0
                    ? !!b.p.text?.startsWith("**")
                    : i === 1
                      ? !!b.p.text?.startsWith("_")
                      : undefined
                }
                title={["Bold", "Italic", "Link"][i]}
                onClick={() => command(["Bold", "Italic", "Link"][i])}
              >
                <I />
              </button>
            ))}
            <button aria-label="More formatting" {...showMenu("format")}>
              <ChevronDown />
            </button>
          </>
        )}
        <i />
        <button
          aria-label="More options"
          aria-expanded={menu === "more"}
          onMouseEnter={() => toggle("more")}
          onClick={() => toggle("more")}
        >
          <EllipsisVertical />
        </button>
        {menu && (
          <section className="wp-more" style={pos} aria-label="Block actions">
            {menu === "align" ? (
              [AlignLeft, AlignCenter, AlignRight].map((I, i) => (
                <button key={i} onClick={() => command(["left", "center", "right"][i])}>
                  <I />
                  {["Left", "Center", "Right"][i]}
                </button>
              ))
            ) : menu === "type" ? (
              ["Paragraph", "Heading", "Quote", "List"].map((s) => item(s))
            ) : menu === "format" ? (
              <>
                {item("Strikethrough")}
                {item("Code")}
              </>
            ) : (
              <>
                {item("Copy block")}
                {item("Duplicate", "Ctrl+Shift+D", !canMove)}
                {item("Insert before", "Ctrl+Alt+T")}
                {item("Insert after", "Ctrl+Alt+Y")}
                {item("Move to", "", !canMove)}
                {rich && item("Edit as HTML", "", locked || !!b.bind.text)}
                <hr />
                {item("Copy styles")}
                {item("Paste styles", "", !canPaste || locked)}
                <hr />
                {item(
                  b.p.locked ? "Unlock" : "Lock",
                  "",
                  !canMove && !b.p.locked,
                  b.p.locked ? <Unlock /> : <Lock />,
                )}
                {item("Create Reusable block", "", !canMove, <Blocks />)}
                {item("Group", "", !canMove)}
                <hr />
                {item("Remove " + name, "Shift+Alt+Z", !canMove)}
              </>
            )}
          </section>
        )}
      </div>
    </>
  )
}
