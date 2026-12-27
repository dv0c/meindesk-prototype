import { TableEditor } from "./TableEditor"
import { createPortal, flushSync } from "react-dom"
import { openSlash, shortcutKey } from "./WriterTools"
import React, { useLayoutEffect, useState, useEffect, useRef } from "react"
import { LexicalComposer } from "@lexical/react/LexicalComposer"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin"
import { ContentEditable } from "@lexical/react/LexicalContentEditable"
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary"
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin"
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin"
import { LinkNode, TOGGLE_LINK_COMMAND, $isLinkNode } from "@lexical/link"
import {
  $convertFromMarkdownString,
  $convertToMarkdownString,
  BOLD_STAR,
  BOLD_ITALIC_STAR,
  ITALIC_STAR,
  ITALIC_UNDERSCORE,
  INLINE_CODE,
  LINK,
  STRIKETHROUGH,
} from "@lexical/markdown"
import {
  $getRoot,
  $onUpdate,
  $addUpdateTag,
  SKIP_DOM_SELECTION_TAG,
  $getSelection,
  $setSelection,
  type RangeSelection,
  $isRangeSelection,
  $createParagraphNode,
  FORMAT_TEXT_COMMAND,
  KEY_ENTER_COMMAND,
  COMMAND_PRIORITY_HIGH,
} from "lexical"
import { safeURL, type Block } from "./model"

type Props = {
  item: Block
  v?: string
  set: (s: string) => void
  links?: { title: string; path: string }[]
  split?: (left: string, right: string) => void
}
const formats = [
  INLINE_CODE,
  BOLD_ITALIC_STAR,
  BOLD_STAR,
  ITALIC_STAR,
  ITALIC_UNDERSCORE,
  STRIKETHROUGH,
  LINK,
]
const serialize = () => $convertToMarkdownString(formats, undefined, true)

function Editor({ item, v = "", set, links = [], split }: Props) {
  const [editor] = useLexicalComposerContext()
  // Keep selection intact on local edits. Re-import only on external changes
  // (Design, history, document switch or an edit to a bound field).
  const last = useRef(v)
  useEffect(() => {
    if (v === last.current) return
    last.current = v
    editor.update(() => $convertFromMarkdownString(v, formats, undefined, true), { tag: "restore" })
  }, [editor, v])
  useEffect(() => {
    if (!split) return
    return editor.registerCommand(
      KEY_ENTER_COMMAND,
      (event) => {
        if (event?.shiftKey || event?.isComposing || editor.isComposing()) return false
        const selection = $getSelection()
        if (!$isRangeSelection(selection)) return false
        event?.preventDefault()
        // A fast End → Enter can arrive before the browser's selectionchange.
        const caret = window.getSelection()
        const root = editor.getRootElement()
        if (caret?.rangeCount && root?.contains(caret.anchorNode) && root.contains(caret.focusNode))
          selection.applyDOMRange(caret.getRangeAt(0))
        // Split the actual paragraph first so a style spanning the caret is
        // closed in the first block and reopened in the following block.
        const following = selection.insertParagraph()
        if (!following) return false
        const tail = $createParagraphNode()
        tail.append(following, ...following.getNextSiblings())
        $getRoot().selectEnd()
        const right = $convertToMarkdownString(formats, tail, true)
        const left = serialize()
        last.current = left
        // Let the old editor finish its update before focusing the new paragraph.
        $addUpdateTag(SKIP_DOM_SELECTION_TAG)
        $onUpdate(() => flushSync(() => split(left, right)))
        return true
      },
      COMMAND_PRIORITY_HIGH,
    )
  }, [editor, split])

  const [popup, editLink] = useState<{ selection: RangeSelection; current: string }>()
  const [target, setTarget] = useState("")
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    if (!popup) return
    ref.current?.showModal()
    ref.current?.querySelector("input")?.select()
  }, [popup])
  function link() {
    editor.getEditorState().read(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return
      const parent = selection.anchor.getNode().getParent()
      const current = $isLinkNode(parent) ? parent.getURL() : ""
      setTarget(current)
      editLink({ selection: selection.clone(), current })
    })
  }
  function finish(url?: string) {
    if (!popup || (url && !safeURL(url))) return
    ref.current?.close()
    editLink(undefined)
    editor.update(() => {
      const selection = popup.selection.clone()
      $setSelection(selection)
      if (url === undefined) return
      if (!url) editor.dispatchCommand(TOGGLE_LINK_COMMAND, null)
      else {
        if (selection.isCollapsed() && !popup.current) {
          selection.insertText(url)
          const end = selection.anchor
          selection.anchor.set(end.key, Math.max(0, end.offset - url.length), end.type)
        }
        editor.dispatchCommand(
          TOGGLE_LINK_COMMAND,
          url.replaceAll("(", "%28").replaceAll(")", "%29"),
        )
      }
    })
  }
  return (
    <div
      className="ms-rich"
      onBeforeInput={(e) => {
        const input = e.nativeEvent as InputEvent
        if (popup) return
        if (input.data === "/" && !input.isComposing && openSlash(e.target as HTMLElement))
          e.preventDefault()
      }}
      onKeyDownCapture={(e) => {
        if (popup || e.nativeEvent.isComposing) return
        if (e.key === "/" && !e.metaKey && !e.ctrlKey && openSlash(e.target as HTMLElement)) {
          e.preventDefault()
          e.stopPropagation()
        }
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
          const key = shortcutKey(e)
          if (!["b", "i", "k"].includes(key)) return
          e.preventDefault()
          e.stopPropagation()
          if (key === "k") link()
          else editor.dispatchCommand(FORMAT_TEXT_COMMAND, key === "b" ? "bold" : "italic")
        }
      }}
    >
      <div
        className="ms-marks"
        role="toolbar"
        aria-label="Inline formatting"
        onMouseDown={(e) => e.preventDefault()}
      >
        <button title="Bold" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}>
          <b>B</b>
        </button>
        <button
          title="Italic"
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
        >
          <i>I</i>
        </button>
        <button
          title="Strikethrough"
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")}
        >
          <s>S</s>
        </button>
        <button title="Link" onClick={link}>
          Link
        </button>
        <button title="Code" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code")}>
          Code
        </button>
      </div>
      {popup &&
        createPortal(
          <dialog
            className="wp-link-dialog"
            ref={ref}
            aria-label="Insert link"
            onCancel={(e) => {
              e.preventDefault()
              finish()
            }}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (target.trim()) finish(target.trim())
              }}
            >
              <label>
                Insert link
                <input
                  autoFocus
                  placeholder="Search pages or paste a URL"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                />
              </label>
              <div>
                {links
                  .filter((l) =>
                    (l.title + " " + l.path).toLowerCase().includes(target.trim().toLowerCase()),
                  )
                  .map((l) => (
                    <button type="button" key={l.path} onClick={() => finish(l.path)}>
                      {l.title}
                      <small>{l.path}</small>
                    </button>
                  ))}
              </div>
              {target.trim() && !safeURL(target.trim()) && (
                <p>Choose a page or enter a full URL or site path.</p>
              )}
              <footer>
                {popup.current && (
                  <button type="button" onClick={() => finish("")}>
                    Remove link
                  </button>
                )}
                <button type="button" onClick={() => finish()}>
                  Cancel
                </button>
                <button disabled={!safeURL(target.trim())}>Apply</button>
              </footer>
            </form>
          </dialog>,
          document.body,
        )}
      <RichTextPlugin
        contentEditable={
          <ContentEditable
            aria-label={item.name}
            style={
              item.type === "Heading"
                ? {
                    fontSize: item.styles.desktop?.fontSize?.replace(/^(\d+(?:\.\d+)?)$/, "$1px"),
                    lineHeight: item.styles.desktop?.lineHeight,
                  }
                : undefined
            }
            className={"ms-prose " + item.type}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) e.preventDefault()
            }}
          />
        }
        placeholder={
          <div className="ms-placeholder">
            {item.type === "Text" ? "Πληκτρολόγησε / για εισαγωγή block" : item.name}
          </div>
        }
        ErrorBoundary={LexicalErrorBoundary}
      />
      <LinkPlugin validateUrl={(url) => Boolean(safeURL(url))} />
      <OnChangePlugin
        ignoreSelectionChange
        ignoreHistoryMergeTagChange={false}
        onChange={(state, _, tags) => {
          if (tags.has("restore")) return
          const next = state.read(serialize)
          if (last.current !== next) {
            last.current = next
            set(next)
          }
        }}
      />
    </div>
  )
}

export function Prose(props: Props) {
  const { item, v = "", set } = props
  if (item.type === "Table") return <TableEditor value={v} set={set} />
  if (!["Text", "Quote", "Heading", "List"].includes(item.type)) {
    return (
      <textarea
        className={"ms-prose " + item.type}
        aria-label={item.name}
        value={v}
        rows={Math.max(1, v.split("\n").length)}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (!e.nativeEvent.isComposing && e.key === "/" && openSlash(e.currentTarget)) {
            e.preventDefault()
          }
        }}
      />
    )
  }
  return (
    <LexicalComposer
      initialConfig={{
        namespace: "MeinDesk prose",
        nodes: [LinkNode],
        theme: {
          link: "ms-inline-link",
          text: {
            bold: "ms-bold",
            italic: "ms-italic",
            code: "ms-inline-code",
            strikethrough: "ms-strike",
          },
        },
        onError: (error) => {
          throw error
        },
        editorState: () => $convertFromMarkdownString(v, formats, undefined, true),
      }}
    >
      <Editor
        {...props}
        split={["Text", "Heading"].includes(item.type) ? props.split : undefined}
      />
    </LexicalComposer>
  )
}
