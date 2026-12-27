import { useEffect } from "react"
import { useDispatch, useSelect } from "@wordpress/data"
import { store } from "@wordpress/block-editor"
import { createBlock } from "@wordpress/blocks"

export const apple = /Mac|iPhone|iPad/.test(navigator.platform)
const field =
  "input,textarea,select,button,a,[role=button],[role=toolbar],.components-popover,.components-modal__frame"
export function useCanvas(scroll, modal) {
  const editor = useSelect(store)
  const { insertBlocks, selectBlock, multiSelect, selectionChange } = useDispatch(store)
  function paragraph(index, text = "") {
    const items = editor.getBlocks()
    const empty = (b) => b?.name === "core/paragraph" && !String(b.attributes.content || "")
    const existing = [items[index], items[index - 1]].find(empty)
    if (existing && !text) {
      selectBlock(existing.clientId, 0)
      selectionChange(existing.clientId, "content", 0, 0)
    } else {
      const next = createBlock("core/paragraph", { content: text })
      insertBlocks([next], index, "", true, text ? -1 : 0)
    }
  }
  function titleEnter() {
    const first = editor.getBlocks()[0]
    if (first?.name === "core/paragraph" && !String(first.attributes.content || ""))
      selectBlock(first.clientId, 0)
    else paragraph(0)
  }
  function canvasClick(e) {
    if (
      e.button !== 0 ||
      e.shiftKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.closest(field + ",[data-block],.block-list-appender,.block-editor-inserter")
    )
      return
    if (!e.target.closest(".editor-styles-wrapper")) return
    const title = scroll.current.querySelector(".paper > textarea")
    if (e.clientY <= title.getBoundingClientRect().bottom) {
      title.focus()
      return
    }
    const rows = Array.from(scroll.current.querySelectorAll(".is-root-container > [data-block]"))
    const index = rows.findIndex((row) => row.getBoundingClientRect().bottom >= e.clientY)
    const row = rows[index]
    if (row && e.clientY >= row.getBoundingClientRect().top) {
      selectBlock(row.dataset.block, e.clientX < row.getBoundingClientRect().left ? 0 : -1)
      return
    }
    paragraph(index < 0 ? editor.getBlockCount() : index)
  }
  useEffect(() => {
    if (modal) return
    const node = scroll.current
    if (
      window.parent.document.activeElement === window.parent.document.body &&
      document.activeElement === document.body
    )
      window.focus()
    const key = (e) => {
      if (e.defaultPrevented || e.isComposing || e.target.closest(field)) return
      const inCanvas = node.contains(e.target)
      if (!inCanvas && e.target !== document.body) return
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyA" && !e.shiftKey && !e.altKey) {
        // Native Cmd+A selects text first. Ctrl+A is also a whole-document
        // accelerator on macOS, where Gutenberg only binds Command.
        if ((apple && e.ctrlKey) || !editor.getSelectedBlockCount()) {
          e.preventDefault()
          e.stopPropagation()
          const ids = editor.getBlockOrder()
          if (!ids.length) return
          node.focus({ preventScroll: true })
          window.getSelection()?.removeAllRanges()
          if (ids.length === 1) {
            selectBlock(ids[0])
            const block = document.getElementById("block-" + ids[0])
            if (block?.matches('[contenteditable="true"]'))
              window.getSelection()?.selectAllChildren(block)
          } else multiSelect(ids[0], ids.at(-1))
          return
        }
      }
      if (
        apple &&
        e.ctrlKey &&
        !e.metaKey &&
        /^Key[BIUKDGTRYZH]$/.test(e.code) &&
        !(e.altKey && ["KeyZ", "KeyH"].includes(e.code))
      ) {
        const mapped = new KeyboardEvent("keydown", {
          key: e.key,
          code: e.code,
          keyCode: e.keyCode,
          which: e.which,
          metaKey: true,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          bubbles: true,
          cancelable: true,
        })
        if (!e.target.dispatchEvent(mapped)) {
          e.stopPropagation()
          e.preventDefault()
        }
        return
      }
      if (e.ctrlKey || e.altKey || e.metaKey || editor.hasMultiSelection()) return
      if (e.target !== node && e.target !== document.body) return
      if (editor.getSelectedBlockClientId() && e.target === node) return
      if (e.key === "Enter" || e.key.length === 1) {
        e.preventDefault()
        e.stopPropagation()
        paragraph(editor.getBlockCount(), e.key === "Enter" || e.key === " " ? "" : e.key)
      }
    }
    window.addEventListener("keydown", key, true)
    return () => window.removeEventListener("keydown", key, true)
  }, [modal, scroll, editor])
  return { canvasClick, titleEnter }
}

export function ShortcutHelp({ canEditSource }) {
  const mod = apple ? "⌘" : "Ctrl",
    access = apple ? "Ctrl Alt" : "Shift Alt",
    mode = mod + " Shift Alt"
  const groups = {
    "Global shortcuts": {
      "Keyboard shortcuts": access + " H",
      "Command palette": mod + " K",
      "Save changes": mod + " S",
      Undo: mod + " Z",
      Redo: mod + " Shift Z",
      "Document overview": access + " O",
      "Settings sidebar": mod + " Shift ,",
      "Next region": access + " N",
      "Previous region": access + " P",
      "Nearest toolbar": "Alt F10",
      "Fullscreen mode": mode + " F",
      "Zoom out": mod + " Shift 0",
      "Distraction free": mod + " Shift \\",
      ...(canEditSource ? { "Visual / code editor": mode + " M" } : {}),
    },
    Selection: {
      "Select text, then all blocks": mod + " A",
      ...(apple ? { "Select all blocks": "Ctrl A" } : {}),
      "Clear selection": "Esc",
      "Extend selection": "Shift ↑/↓",
    },
    Blocks: {
      "Insert a block": "/",
      Duplicate: mod + " Shift D",
      Remove: access + " Z",
      "Insert before": mod + " Alt T",
      "Insert after": mod + " Alt Y",
      "Move up": mode + " T",
      "Move down": mode + " Y",
      "Group selection": mod + " G",
      Rename: mod + " Alt R",
      "Hide or show": mod + " Shift H",
      "Paste styles": mod + " Alt V",
      "Collapse other list items": "Alt L",
    },
    "Text formatting": {
      Bold: mod + " B",
      Italic: mod + " I",
      Underline: mod + " U",
      "Add link": mod + " K",
      "Remove link": mod + " Shift K",
      "Search for a link": "[[",
      "Line break": "Shift Enter",
    },
    "Start a paragraph with": {
      Heading: "## Space",
      "Bulleted list": "- Space",
      "Numbered list": "1. Space",
      Quote: "> Space",
    },
  }
  return (
    <div className="shortcuts">
      {Object.entries(groups).map(([name, items]) => (
        <section key={name}>
          <h3>{name}</h3>
          {Object.entries(items).map(([label, keys]) => (
            <div key={label}>
              {label}
              <span>
                {keys.split(" ").map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
              </span>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
