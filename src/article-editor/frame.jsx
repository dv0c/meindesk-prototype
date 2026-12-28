import { useCanvas, useTypingGesture, apple, ShortcutHelp } from "./writing"
import { InlineNotices, SnackbarNotices } from "@wordpress/notices"
import { serialize, parse, createBlock } from "@wordpress/blocks"
import { createRoot } from "react-dom/client"
import { useEffect, useState, useRef, useMemo } from "react"
import {
  BlockEditorProvider,
  BlockList,
  BlockInspector,
  BlockTools,
  WritingFlow,
  BlockEditorKeyboardShortcuts,
  BlockBreadcrumb,
  BlockToolbar,
  __experimentalLibrary as Library,
  __experimentalListView as ListView,
  store,
  ObserveTyping,
  BlockSelectionClearer,
} from "@wordpress/block-editor"
import {
  Button,
  Popover,
  SlotFillProvider,
  Modal,
  DropdownMenu,
  MenuItem,
  MenuGroup,
} from "@wordpress/components"
import { useSelect, useDispatch } from "@wordpress/data"
import { close, check } from "@wordpress/icons"
import {
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Undo2,
  Redo2,
  Layers3,
  Eye,
  PanelRight,
  Ellipsis,
  FileText,
  CloudCheck,
  CloudUpload,
  PanelTop,
  Focus,
  ZoomOut,
  Sun,
  Maximize,
  CodeXml,
  Copy,
  PencilRuler,
  History,
  RotateCcw,
  Keyboard,
  Command,
  Blocks,
  LayoutTemplate,
  Search,
  Settings2,
} from "lucide-react"
import "@fontsource/bebas-neue/latin-400.css"
import { connect, settings, read, write, host } from "./registry"
import "@wordpress/components/build-style/style.css"
import "@wordpress/block-editor/build-style/style.css"
import "@wordpress/block-editor/build-style/content.css"
import "@wordpress/block-library/build-style/style.css"
import "@wordpress/block-library/build-style/editor.css"
import "../../node_modules/@wordpress/format-library/build-style/style.css"
import "@fontsource-variable/inter"
import "./frame.css"
import "./ImageStudio"
import "./prototype.css"
import "./controls.css"

const menuIcons = {
  "Block inserter": Plus,
  "Document overview": Layers3,
  "Post settings": FileText,
  "Toggle settings": PanelRight,
  "Duplicate block": Copy,
  "Delete block": Trash2,
  "Top toolbar": PanelTop,
  "Distraction free": Focus,
  "Zoom out": ZoomOut,
  "Spotlight mode": Sun,
  "Fullscreen mode": Maximize,
  "Code editor": CodeXml,
  "Copy all blocks": Copy,
  Design: PencilRuler,
  "Version history": History,
  "Reset example": RotateCcw,
  "Keyboard shortcuts": Keyboard,
  Preview: Eye,
  "Save draft": CloudUpload,
  "Save locally": CloudUpload,
  "Create synced pattern": Blocks,
  "Layout fields and reusable widgets": Settings2,
}
function MenuGlyph({ name }) {
  const Icon =
    menuIcons[name] || (name.startsWith("Insert synced pattern") ? LayoutTemplate : Settings2)
  return <Icon className="menu-glyph" size={16} aria-hidden="true" />
}

const root = createRoot(document.getElementById("app"))
window.updateArticle = (props) => {
  connect(props)
  root.render(<Editor {...props} />)
}

function Editor(props) {
  const [blocks, set] = useState(() => read(props.parts))
  const [fixed, pin] = useState(false)
  const [compact, resize] = useState(innerWidth <= 600)
  useEffect(() => {
    const media = matchMedia("(max-width:600px)")
    const update = () => resize(media.matches)
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])
  const [quiet, hide] = useState(false)
  const [spot, light] = useState(false)
  const latest = useRef(props.version)
  useEffect(() => {
    if (latest.current !== props.version) {
      latest.current = props.version
      set(read(props.parts))
    }
  }, [props.version])
  const config = useMemo(
    () => ({
      ...settings,
      hasFixedToolbar: fixed || compact || quiet,
      focusMode: spot,
      mediaUpload: props.upload
        ? async ({ filesList, onFileChange, onError }) => {
            try {
              onFileChange(await Promise.all(Array.from(filesList, (f) => host.upload(f))))
            } catch (err) {
              onError(err.message)
            }
          }
        : undefined,
      __experimentalFetchLinkSuggestions: async (search) =>
        host.links?.filter((l) => l.title.toLowerCase().includes(search.toLowerCase())) || [],
    }),
    [fixed, compact, quiet, spot, !!props.upload],
  )
  const typingGesture = useTypingGesture()
  function commit(next) {
    if (next === blocks) return
    if (!host.change(write(next), typingGesture())) {
      set(read(host.parts))
      return
    }
    set(next)
  }
  return (
    <SlotFillProvider>
      <BlockEditorProvider value={blocks} onInput={commit} onChange={commit} settings={config}>
        <Workspace
          {...{
            ...props,
            commit,
            typingGesture,
            blocks,
            compact,
            fixed,
            pin,
            quiet,
            hide,
            spot,
            light,
          }}
        />
        <Popover.Slot />
      </BlockEditorProvider>
    </SlotFillProvider>
  )
}
function FixedToolbar() {
  const strip = useRef(null)
  const [edges, setEdges] = useState({ left: false, right: false })
  useEffect(() => {
    const el = strip.current
    const measure = () => {
      const left = el.scrollLeft > 1
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    observer.observe(el.firstElementChild)
    el.addEventListener("scroll", measure)
    return () => {
      observer.disconnect()
      el.removeEventListener("scroll", measure)
    }
  }, [])
  function slide(direction) {
    strip.current.scrollBy({ left: direction * strip.current.clientWidth * 0.75 })
  }
  return (
    <div className="fixed">
      {edges.left && (
        <button
          className="toolbar-scroll previous"
          aria-label="Show previous tools"
          onClick={() => slide(-1)}
        >
          <ChevronLeft size={17} />
        </button>
      )}
      <div className="toolbar-strip" ref={strip}>
        <div>
          <BlockToolbar />
        </div>
      </div>
      {edges.right && (
        <button
          className="toolbar-scroll next"
          aria-label="Show more tools"
          onClick={() => slide(1)}
        >
          <ChevronRight size={17} />
        </button>
      )}
    </div>
  )
}

function Workspace({
  typingGesture,
  commit,
  title,
  status,
  live,
  canUndo,
  canRedo,
  blocks,
  actions,
  publish,
  fixed,
  compact,
  pin,
  quiet,
  hide,
  spot,
  light,
}) {
  const [left, panel] = useState("")
  const [right, side] = useState(innerWidth > 780 ? "post" : "")
  const [modal, show] = useState("")
  const [query, search] = useState("")
  const [source, code] = useState("")
  const [zoom, scale] = useState(false)
  const [active, highlight] = useState(0)
  const [full, expand] = useState(true)
  const scroll = useRef(null)
  const { canvasClick, titleEnter } = useCanvas(scroll, modal)
  const selected = useSelect((s) => s(store).getSelectedBlockClientId(), [])
  const {
    selectBlock,
    clearSelectedBlock,
    duplicateBlocks,
    removeBlocks,
    registerInserterMediaCategory,
  } = useDispatch(store)
  const narrow = () => innerWidth < 960
  const data = useSelect(store)
  const current = selected && data.getBlock(selected)
  const ids = useSelect((s) => s(store).getSelectedBlockClientIds(), [])
  const canRemove = ids.length && ids.every((id) => data.canRemoveBlock(id))
  const canCopy =
    ids.length &&
    ids.every(
      (id) =>
        data.getBlockName(id) !== "prototype/layout" && !data.getBlockAttributes(id)?.lock?.move,
    )
  function settingsPanel() {
    hide(false)
    if (narrow()) panel("")
    side(right && !quiet ? "" : selected ? "block" : "post")
  }
  const reusable =
    host.sync &&
    blocks.includes(current) &&
    current &&
    current.name !== "prototype/layout" &&
    !current.attributes.lock?.remove
  useEffect(() => {
    if (!host.media) return
    for (const [name, mediaType] of [
      ["images", "image"],
      ["videos", "video"],
      ["audio", "audio"],
    ]) {
      registerInserterMediaCategory({
        name,
        mediaType,
        labels: { name: name[0].toUpperCase() + name.slice(1), search_items: "Search " + name },
        fetch: ({ search = "" }) => host.media(mediaType, search),
      })
    }
  }, [])
  useEffect(() => {
    const media = matchMedia("(max-width:780px)")
    const resize = () => {
      if (media.matches) {
        side("")
        panel("")
      }
    }
    media.addEventListener("change", resize)
    return () => media.removeEventListener("change", resize)
  }, [])
  useEffect(() => {
    if (selected && right) side("block")
  }, [selected])
  useEffect(() => {
    if (quiet || right !== "post") {
      host.post(0)
      return
    }
    const el = document.querySelector(".right .tabs")
    const sync = () =>
      host.post(
        document.querySelector(
          ".components-dropdown-menu__popover,.components-modal__frame,.components-popover [role=menu]",
        )
          ? 0
          : el.getBoundingClientRect().bottom,
      )
    const menus = new MutationObserver(sync)
    menus.observe(document.body, { childList: true, subtree: true })
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    sync()
    return () => {
      observer.disconnect()
      menus.disconnect()
    }
  }, [right, quiet, full, fixed, selected])
  function toggle(name) {
    hide(false)
    if (narrow()) side("")
    panel(left === name ? "" : name)
  }
  const view = {
    ...(!compact ? { "Top toolbar": [fixed, () => pin(!fixed)] } : {}),
    "Distraction free": [quiet, () => hide(!quiet)],
    "Zoom out": [zoom, () => scale(!zoom)],
    "Spotlight mode": [spot, () => light(!spot)],
    "Fullscreen mode": [full, () => expand(!full)],
  }
  const saveLabel = host.localRecovery ? "Save locally" : "Save draft"
  const canEditSource = !blocks.some(
    (block) =>
      block.name === "prototype/layout" ||
      block.attributes.lock?.remove ||
      block.attributes.lock?.move,
  )
  const tools = {
    ...(canEditSource
      ? {
          "Code editor": () => {
            code(serialize(blocks))
            show("code")
          },
        }
      : {}),
    "Copy all blocks": async () => {
      try {
        await navigator.clipboard.writeText(serialize(blocks))
      } catch {
        code(serialize(blocks))
        show("copy")
      }
    },
    ...actions,
    ...(reusable ? { "Create synced pattern": () => host.sync(write([current])[0].id) } : {}),
    "Keyboard shortcuts": () => openPalette("help"),
  }
  const commands = {
    "Block inserter": () => toggle("insert"),
    "Document overview": () => toggle("list"),
    "Post settings": () => {
      hide(false)
      panel("")
      side("post")
    },
    Preview: host.preview,
    [saveLabel]: host.save,
    "Toggle settings": settingsPanel,
    ...(canCopy ? { "Duplicate block": () => duplicateBlocks(ids) } : {}),
    ...(canRemove ? { "Delete block": () => removeBlocks(ids) } : {}),
    ...Object.fromEntries(Object.entries(view).map(([k, v]) => [k, v[1]])),
    ...tools,
  }
  const primaryKey = apple ? "⌘" : "Ctrl"
  const accessKeys = apple ? "Ctrl Alt" : "Shift Alt"
  const commandKeys = {
    [saveLabel]: primaryKey + " S",
    "Document overview": accessKeys + " O",
    "Toggle settings": primaryKey + " Shift ,",
    "Duplicate block": primaryKey + " Shift D",
    "Delete block": accessKeys + " Z",
    "Keyboard shortcuts": accessKeys + " H",
    "Zoom out": primaryKey + " Shift 0",
    "Distraction free": primaryKey + " Shift \\",
    "Fullscreen mode": primaryKey + " Shift Alt F",
    "Code editor": primaryKey + " Shift Alt M",
  }
  const returnCaret = useRef(null)
  function openPalette(name) {
    // Capture before the focus trap moves the browser selection to its search box.
    if (!document.querySelector(".command-dialog")) {
      const selection = window.getSelection()
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null
      const title = scroll.current.querySelector(".paper > textarea")
      returnCaret.current =
        document.activeElement === title
          ? { title }
          : range && scroll.current.contains(range.commonAncestorContainer)
            ? { range: range.cloneRange() }
            : null
    }
    show(name)
  }
  const restoreFocus = useRef(false)
  function dismissPalette() {
    restoreFocus.current = true
    show("")
    search("")
  }
  useEffect(() => {
    if (modal || !restoreFocus.current) return
    restoreFocus.current = false
    const saved = returnCaret.current
    returnCaret.current = null
    if (!saved) return
    if (saved.title) return saved.title.focus({ preventScroll: true })
    const { range } = saved
    const target = document.getElementById("block-" + data.getSelectedBlockClientId())
    if (!target || !scroll.current?.contains(target)) return
    target.focus({ preventScroll: true })
    if (!target.contains(range.commonAncestorContainer)) return
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
  }, [modal])
  const matches = Object.keys(commands).filter((k) =>
    k.toLowerCase().includes(query.trim().toLowerCase()),
  )
  function run(key) {
    show("")
    search("")
    commands[key]?.()
  }
  function applySource() {
    if (source !== serialize(blocks)) {
      const next = parse(source)
      commit(next.length || !source.trim() ? next : [createBlock("core/html", { content: source })])
    }
    show("")
  }
  useEffect(() => {
    highlight(0)
  }, [query, modal])
  useEffect(() => {
    document.querySelector(".commands .active")?.scrollIntoView({ block: "nearest" })
  }, [active, query])
  useEffect(() => {
    function exitZoom(e) {
      if (
        zoom &&
        !modal &&
        e.key === "Escape" &&
        !document.querySelector(".components-popover [role=menu],.components-modal__frame")
      ) {
        e.preventDefault()
        e.stopPropagation()
        scale(false)
      }
    }
    function key(e) {
      if (e.defaultPrevented || e.isComposing || document.querySelector(".image-studio")) return
      const { code, altKey: alt, shiftKey: shift } = e
      const mod = e.metaKey || e.ctrlKey
      const access = alt && (e.ctrlKey || shift)
      const mode = mod && shift && alt
      if (mode && code === "KeyM" && modal === "code") {
        e.preventDefault()
        applySource()
        return
      }
      if (modal) return
      if (code === "Escape") {
        if (quiet) hide(false)
        else if (zoom) scale(false)
        else if (left) {
          panel("")
          scroll.current.focus()
        }
        return
      }
      if (access && code === "KeyH") openPalette("help")
      else if (access && code === "KeyO") toggle("list")
      else if ((access && ["KeyN", "KeyP"].includes(code)) || (mod && code === "Backquote")) {
        const regions = Array.from(document.querySelectorAll(".top,.left,main,.right,footer"))
        const i = regions.findIndex((el) => el.contains(document.activeElement))
        const back = code === "KeyP" || (code === "Backquote" && shift)
        const region = regions[(i + (back ? -1 : 1) + regions.length) % regions.length]
        region.querySelector("button:not(:disabled),.editor-styles-wrapper,[tabindex='0']")?.focus()
      } else if (!mod) return
      else if (mode && code === "KeyM" && canEditSource) run("Code editor")
      else if (mode && code === "KeyF") expand(!full)
      else if (shift && code === "Comma") settingsPanel()
      else if (shift && code === "Digit0") scale(!zoom)
      else if (shift && code === "Backslash") hide(!quiet)
      else if (shift && code === "Slash") openPalette("help")
      else if (code === "KeyS") host.save()
      else if (code === "KeyK" && !shift && !window.getSelection()?.toString())
        openPalette("commands")
      else if (e.target.closest("input,textarea,select") && !e.target.matches(".paper>textarea"))
        return
      else if (!alt && (code === "KeyZ" || code === "KeyY")) host.travel(code === "KeyZ" && !shift)
      else return
      e.preventDefault()
    }
    window.addEventListener("keydown", key)
    window.addEventListener("keydown", exitZoom, true)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("keydown", exitZoom, true)
    }
  })
  const flat = (items) => items.flatMap((b) => [b, ...flat(b.innerBlocks)])
  const all = left === "outline" ? flat(blocks) : []
  const tabs = (names, active, choose) => (
    <div className="tabs">
      {Object.entries(names).map(([id, name]) => (
        <button key={id} aria-pressed={id === active} onClick={() => choose(id)}>
          {name}
        </button>
      ))}
      <Button icon={close} label="Close panel" onClick={() => choose("")} />
    </div>
  )
  return (
    <div
      className={[
        "editor",
        zoom ? "zoom" : "",
        quiet ? "quiet" : "",
        spot ? "spot" : "",
        full ? "" : "windowed",
      ].join(" ")}
    >
      <BlockEditorKeyboardShortcuts.Register />
      {!full && (
        <nav>
          <button onClick={host.exit}>← Articles</button> / {title}
        </nav>
      )}
      <header className="top">
        <button
          className="logo"
          aria-label="Back to articles"
          title="Back to articles"
          onClick={host.exit}
        >
          <ChevronLeft size={16} />
          <span className="wordmark">
            <b>P</b>
            <span>ROTOTYPE</span>
          </span>
        </button>
        <Button
          className="add-block"
          icon={left === "insert" ? <X /> : <Plus />}
          label="Block inserter"
          variant="primary"
          isPressed={left === "insert"}
          onClick={() => toggle("insert")}
        >
          <span>Insert</span>
        </Button>
        <Button
          icon={<Undo2 />}
          label="Undo"
          disabled={!canUndo}
          onClick={() => host.travel(true)}
        />
        <Button
          icon={<Redo2 />}
          label="Redo"
          disabled={!canRedo}
          onClick={() => host.travel(false)}
        />
        <Button
          icon={<Layers3 />}
          label="Document overview"
          isPressed={["list", "outline"].includes(left)}
          onClick={() => toggle("list")}
        />
        <button
          className="palette"
          title={apple ? "Command palette (⌘ K)" : "Command palette (Ctrl K)"}
          onClick={() => openPalette("commands")}
        >
          <FileText size={16} />
          <span>{title || "Untitled article"}</span>
          <kbd>{apple ? "⌘ K" : "Ctrl K"}</kbd>
        </button>
        <div className="spacer" />
        <Button className="save" onClick={host.save}>
          {status?.startsWith("Saved") ? <CloudCheck size={16} /> : <CloudUpload size={16} />}
          {status || "Save draft"}
        </Button>
        <Button icon={<Eye />} label="Preview" onClick={host.preview} />
        <Button
          icon={<PanelRight />}
          label="Settings"
          isPressed={!!right && !quiet}
          onClick={settingsPanel}
        />
        {publish && (
          <Button className="publish" variant="primary" onClick={publish}>
            {live ? "Update" : "Publish"}
          </Button>
        )}
        <DropdownMenu icon={<Ellipsis />} label="Options">
          {({ onClose }) => (
            <>
              <MenuGroup label="View">
                {Object.entries(view).map(([name, [active, fn]]) => (
                  <MenuItem
                    key={name}
                    icon={active ? check : null}
                    onClick={() => {
                      onClose()
                      fn()
                    }}
                  >
                    <MenuGlyph name={name} />
                    {name}
                  </MenuItem>
                ))}
              </MenuGroup>
              <MenuGroup label="Tools">
                {Object.keys({ ...tools, Preview: 1, [saveLabel]: 1 }).map((k) => (
                  <MenuItem
                    key={k}
                    onClick={() => {
                      onClose()
                      run(k)
                    }}
                  >
                    <MenuGlyph name={k} />
                    {k}
                  </MenuItem>
                ))}
                <MenuItem
                  onClick={() => {
                    onClose()
                    openPalette("commands")
                  }}
                >
                  <Command className="menu-glyph" size={16} aria-hidden="true" />
                  Command palette
                </MenuItem>
              </MenuGroup>
            </>
          )}
        </DropdownMenu>
      </header>
      {(fixed || compact) && !quiet && ids.length > 0 && <FixedToolbar />}
      <InlineNotices />
      <SnackbarNotices />
      <div className="work">
        {!quiet && left && (
          <aside className="left">
            {left === "insert" ? (
              <Library
                showMostUsedBlocks
                showInserterHelpPanel
                shouldFocusBlock
                onClose={() => panel("")}
                onSelect={() => {
                  if (narrow()) panel("")
                }}
              />
            ) : (
              <>
                {tabs({ list: "List View", outline: "Outline" }, left, panel)}
                {left === "list" ? (
                  <ListView showBlockMovers focusOnMount />
                ) : (
                  <div className="outline">
                    <p>
                      {all.length} blocks · {all.filter((b) => b.name === "core/paragraph").length}{" "}
                      paragraphs
                    </p>
                    <p>{host.stats}</p>
                    <strong>{title}</strong>
                    {all
                      .filter((b) => b.name === "core/heading")
                      .map((b) => (
                        <button key={b.clientId} onClick={() => selectBlock(b.clientId)}>
                          H{b.attributes.level}　
                          {
                            new DOMParser().parseFromString(
                              String(b.attributes.content),
                              "text/html",
                            ).body.textContent
                          }
                        </button>
                      ))}
                  </div>
                )}
              </>
            )}
          </aside>
        )}
        <main onClick={canvasClick}>
          <BlockTools __unstableContentRef={scroll} style={{ height: "100%" }}>
            <WritingFlow ref={scroll} className="editor-styles-wrapper" tabIndex={-1}>
              <ObserveTyping>
                <BlockSelectionClearer className="paper">
                  <textarea
                    autoFocus={!title}
                    rows={1}
                    aria-label="Add title"
                    placeholder="Add title"
                    value={title}
                    onFocus={() => {
                      clearSelectedBlock()
                      if (right) side("post")
                    }}
                    onChange={(e) => host.rename(e.target.value, typingGesture())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        titleEnter()
                      }
                    }}
                  />
                  <BlockList
                    layout={{ type: "constrained", contentSize: "640px", wideSize: "1000px" }}
                  />
                </BlockSelectionClearer>
              </ObserveTyping>
            </WritingFlow>
          </BlockTools>
        </main>
        {!quiet && right && (
          <aside className="right">
            {tabs({ post: "Article", block: "Block" }, right, side)}
            {right === "block" && <BlockInspector />}
          </aside>
        )}
      </div>
      {!quiet && (
        <footer>
          <BlockBreadcrumb rootLabelText="Article" />
          {host.stats && <span className="reading-stats">{host.stats}</span>}
        </footer>
      )}
      {["code", "copy"].includes(modal) && (
        <Modal
          title={modal === "code" ? "Code editor" : "Copy all blocks"}
          onRequestClose={() => show("")}
        >
          <textarea
            className="source"
            aria-label="Block markup"
            readOnly={modal === "copy"}
            value={source}
            onChange={(e) => code(e.target.value)}
            onFocus={(e) => {
              if (modal === "copy") e.target.select()
            }}
          />
          {modal === "code" && (
            <Button variant="primary" onClick={applySource}>
              Apply and return to visual editor
            </Button>
          )}
        </Modal>
      )}
      {["commands", "help"].includes(modal) && (
        <Modal
          title={modal === "commands" ? "Command palette" : "Keyboard shortcuts"}
          className="command-dialog"
          __experimentalHideHeader
          onRequestClose={dismissPalette}
        >
          {modal === "commands" ? (
            <div className="commands">
              <div className="command-search">
                <Search aria-hidden="true" />
                <input
                  autoFocus
                  role="combobox"
                  aria-label="Search commands"
                  aria-expanded="true"
                  aria-controls="command-results"
                  aria-activedescendant={matches[active] ? "command-" + active : undefined}
                  placeholder="Search commands"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                  onKeyDown={(e) => {
                    if (["ArrowUp", "ArrowDown"].includes(e.key) && matches.length) {
                      e.preventDefault()
                      highlight(
                        (active + (e.key === "ArrowUp" ? -1 : 1) + matches.length) % matches.length,
                      )
                    }
                    if (e.key === "Enter" && matches[active]) {
                      e.preventDefault()
                      e.stopPropagation()
                      run(matches[active])
                    }
                  }}
                />
                <button type="button" onClick={dismissPalette} aria-label="Close command palette">
                  Esc
                </button>
              </div>
              <div
                className="command-results"
                id="command-results"
                role="listbox"
                aria-label="Commands"
              >
                {matches.map((k, i) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    tabIndex={-1}
                    id={"command-" + i}
                    className={i === active ? "active" : ""}
                    key={k}
                    onClick={() => run(k)}
                  >
                    <MenuGlyph name={k} />
                    <span>{k}</span>
                    {commandKeys[k] && <kbd>{commandKeys[k]}</kbd>}
                  </button>
                ))}
              </div>
              {!matches.length && <p role="status">No matching commands</p>}
              <div className="command-hints">
                <span>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> Navigate
                </span>
                <span>
                  <kbd>↵</kbd> Run
                </span>
                <span>
                  {matches.length} {matches.length === 1 ? "command" : "commands"}
                </span>
              </div>
            </div>
          ) : (
            <ShortcutHelp canEditSource={canEditSource} close={dismissPalette} />
          )}
        </Modal>
      )}
    </div>
  )
}
