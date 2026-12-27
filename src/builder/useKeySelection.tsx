import { useMotionLibrary } from "./useMotionLibrary"
import { type SplitConfig } from "./SplitText"
import { MotionStore, type SplitPreset } from "./MotionStore"
import {
  useEffect,
  useRef,
  useState,
  type RefObject,
  type PointerEvent,
  type KeyboardEvent,
} from "react"
import { Copy, CopyPlus, ClipboardPaste, Scan, Layers, Trash2, X } from "lucide-react"
import {
  expandGroups,
  applyPreset,
  type MotionPreset,
  collectKeys,
  editKeys,
  token,
  type KeyLane,
  type TimedKey,
  type GroupEdit,
  type StaggerBy,
} from "./keyGroups"
import { uid } from "./model"
import { encodeProperties } from "./timeline"
import * as Area from "@radix-ui/react-scroll-area"

type Options = {
  split: (ids: string[], raw: string) => boolean
  scrolling: boolean
  presets: string
  siteId: string
  lanes: KeyLane[]
  area: RefObject<HTMLDivElement | null>
  scope: string
  master: boolean
  duration: number
  playhead: number
  snap: boolean
  pause: () => void
  seek: (tick: number) => void
  apply: (changes: Map<string, string>, gesture?: symbol) => void
  watch: (move: (e: globalThis.PointerEvent) => void, finish?: (commit: boolean) => void) => void
}
export function useKeySelection(opts: Options) {
  const [storeVisible, showStore] = useState(false)
  const [library, open] = useState(false)
  const [name, rename] = useState("")
  const [factor, stretch] = useState("150")
  const [anchor, pivot] = useState<"start" | "center" | "end">("start")
  const [ghost, drag] = useState<{ x: number; y: number; name: string }>()
  const [fill, setFill] = useState(false)
  const [over, hover] = useState("")
  const [customTab, setCustomTab] = useState(false)
  const libraryData = useMotionLibrary(opts.siteId, opts.presets)
  const { items, save: saveItems } = libraryData
  const presets = items.filter((p) => "keys" in p)
  const [selected, select] = useState<Set<string>>(new Set())
  const [clipboard, copy] = useState<TimedKey[]>([])
  const copiedInMaster = useRef(false)
  const [mode, enable] = useState(false)
  const [by, setBy] = useState<StaggerBy>("track")
  const [fit, fitToClip] = useState(false)
  const [steps, interval] = useState({ scroll: "2", time: "0.1" })
  const unit = opts.master ? "scroll" : "time"
  const step = steps[unit]
  const [message, tell] = useState("")
  const [box, draw] = useState<{ left: number; top: number; width: number; height: number }>()
  const pan = useRef<(dx: number, dy: number) => void>(() => {})
  const keys = collectKeys(opts.lanes, selected)
  const count = keys.length
  const clear = () => {
    select(new Set())
    tell("")
  }
  useEffect(() => {
    clear()
  }, [opts.scope])
  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => tell(""), 4000)
    return () => clearTimeout(id)
  }, [message])
  function run(action: GroupEdit, source = keys, gesture?: symbol) {
    const result = editKeys(opts.lanes, source, action)
    if ("error" in result) {
      tell(result.error)
      return false
    }
    opts.pause()
    opts.apply(result.changes, gesture)
    select(result.selected)
    tell(result.fitted ? "Fitted to clip bounds." : "")
    return true
  }
  const grouped =
    count > 0 && keys.every((k) => k.frame.group && k.frame.group === keys[0].frame.group)
  function groupKeys() {
    run({ kind: "group", name: grouped ? undefined : uid() })
  }
  function save() {
    const title = name.trim() || "Motion " + (presets.length + 1)
    if (!count) return
    if (!saveItems([...items, { name: title, keys, customId: uid(), folder: "", category: "" }]))
      return
    rename("")
    tell("Saved " + title)
  }
  function target(id: string, ids: string[]) {
    return { "data-destination": id, "data-ids": JSON.stringify(ids), "data-drop": over === id }
  }
  function dragPreset(e: PointerEvent, preset: MotionPreset | SplitPreset) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return
    e.preventDefault()
    opts.pause()
    let row: HTMLElement | null = null
    let raf = 0
    function move(x: number, y: number) {
      cancelAnimationFrame(raf)
      const bounds = opts.area.current?.getBoundingClientRect()
      if (bounds && y > bounds.top && x < bounds.right) {
        const dy = y > bounds.bottom - 20 ? 8 : y < bounds.top + 42 ? -8 : 0
        if (dy) {
          pan.current(0, dy)
          raf = requestAnimationFrame(() => move(x, y))
        }
      }
      const hit = document.elementFromPoint(x, y)
      row = hit?.closest<HTMLElement>("[data-destination]") ?? null
      const layer = hit?.closest<HTMLElement>(".seq-stage [data-layer]")?.dataset.layer
      if (!row && layer)
        row =
          opts.area.current?.querySelector<HTMLElement>(
            '[data-track="' + CSS.escape(layer) + '"]',
          ) ?? null
      hover(row?.dataset.destination || "")
      drag({ x, y, name: preset.name })
    }
    opts.watch(
      (event) => move(event.clientX, event.clientY),
      (commit) => {
        cancelAnimationFrame(raf)
        hover("")
        drag(undefined)
        if (!commit || !row) return
        const ids: string[] = JSON.parse(row.dataset.ids!)
        if ("config" in preset) {
          const config = structuredClone(preset.config)
          const groups = new Map<string, string>()
          for (const u of Object.values(config.units))
            for (const f of u.frames ?? []) {
              if (!f.group) continue
              if (!groups.has(f.group)) groups.set(f.group, uid())
              f.group = groups.get(f.group)
            }
          if (opts.split(ids, JSON.stringify(config))) {
            clear()
            tell("Applied " + preset.name)
            showStore(false)
          } else tell("Choose a heading, text, quote or a section containing text.")
          return
        }
        const result = applyPreset(
          ids.flatMap((i) => opts.lanes.filter((l) => l.id === i)),
          preset,
          !storeVisible && fill,
        )
        if ("error" in result) {
          tell(result.error)
          return
        }
        opts.apply(result.changes)
        select(result.selected)
        tell("Applied " + preset.name)
      },
    )
  }
  function duplicate() {
    run({ kind: "duplicate", delta: 50 })
  }
  function store() {
    copiedInMaster.current = opts.master
    copy(keys)
    tell("Copied " + count + " keys")
  }
  function paste() {
    const source =
      copiedInMaster.current === opts.master
        ? clipboard
        : clipboard.map((k) => {
            const lane = opts.lanes.find((l) => l.id === k.id)
            return lane
              ? { ...k, time: lane.start + ((lane.end - lane.start) * k.frame.at) / 1000 }
              : k
          })
    run({ kind: "paste", at: opts.playhead }, source)
  }
  function stagger() {
    run({
      kind: "stagger",
      by,
      fit,
      step: Number(step) * (opts.master ? 10 : 1000000 / opts.duration),
    })
  }
  function shortcuts(e: KeyboardEvent) {
    const mod = e.ctrlKey || e.metaKey
    if (e.key === "Escape" && (count || mode)) {
      clear()
      enable(false)
    } else if (mod && e.code === "KeyC" && count) store()
    else if (mod && e.code === "KeyV" && clipboard.length) paste()
    else if (mod && e.code === "KeyG" && count >= 2) groupKeys()
    else if (mod && e.code === "KeyD" && count) duplicate()
    else if (mod && e.code === "KeyA") {
      const all = new Set<string>()
      opts.area.current?.querySelectorAll<HTMLElement>("[data-keyids]").forEach((el) => {
        for (const id of JSON.parse(el.dataset.keyids!)) all.add(id)
      })
      select(all)
    } else if (count && (e.key === "Delete" || e.key === "Backspace")) run({ kind: "delete" })
    else if (count && ["ArrowLeft", "ArrowRight"].includes(e.key))
      run({ kind: "move", delta: (e.shiftKey ? 10 : 1) * (e.key === "ArrowLeft" ? -1 : 1) })
    else return false
    e.preventDefault()
    e.stopPropagation()
    return true
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    const target = e.target as HTMLElement
    if (document.activeElement?.matches("input,select"))
      (document.activeElement as HTMLElement).blur()
    if (target.closest(".split-head")) return
    const strip = target.closest<HTMLElement>(".seq-strip")
    if (!strip || target.closest(".seq-ruler")) return
    const hit = target.closest<HTMLElement>("[data-keyids]")
    const toggle = e.shiftKey || e.metaKey || e.ctrlKey
    const view = opts.area.current!
    const canvas = e.currentTarget
    const origin = canvas.getBoundingClientRect()
    const x = e.clientX,
      y = e.clientY
    if (hit) {
      const ids = [...expandGroups(opts.lanes, new Set<string>(JSON.parse(hit.dataset.keyids!)))]
      const already = ids.every((id) => selected.has(id))
      if (toggle) {
        e.stopPropagation()
        e.preventDefault()
        const next = new Set(selected)
        for (const id of ids)
          if (already) next.delete(id)
          else next.add(id)
        select(next)
        tell("")
        opts.pause()
        return
      }
      const group = already ? keys : collectKeys(opts.lanes, new Set(ids))
      if (
        !mode &&
        !e.altKey &&
        (group.length <= 1 ||
          (!already && hit.closest(".seq-child") && !group.some((k) => k.frame.group)))
      ) {
        select(new Set(ids))
        tell("")
        return
      }
      e.stopPropagation()
      e.preventDefault()
      opts.pause()
      select(new Set(group.map(token)))
      const width = strip.getBoundingClientRect().width
      const gesture = Symbol(),
        duplicate = e.altKey
      const first = Math.min(...group.map((k) => k.time))
      let last = 0
      const restore = () => {
        const affected = new Set(group.map((k) => k.id))
        opts.apply(
          new Map(
            opts.lanes
              .filter((l) => affected.has(l.id))
              .map((l) => [l.id, l.unit?.original ?? encodeProperties(l.parts)]),
          ),
          gesture,
        )
        select(new Set(group.map(token)))
        tell("")
      }
      opts.watch(
        (event) => {
          const step = opts.snap && !event.altKey ? 10 : 1
          const delta = step * Math.round((1000 * (event.clientX - x)) / width / step)
          if (last === delta) return
          last = delta
          if (!delta) {
            restore()
            return
          }
          run(
            duplicate ? { kind: "paste", at: first + delta } : { kind: "move", delta },
            group,
            gesture,
          )
        },
        (commit) => {
          if (!commit && last) restore()
        },
      )
      return
    }
    const bar = target.closest(".seq-clip,.seq-subrange,.seq-range,.split-piece")
    if (!mode && !toggle && bar) {
      clear()
      return
    }
    if (target.closest("button")) return
    // Empty lane drags select. A stationary click still scrubs the playhead.
    if (!mode && !toggle && !target.closest(".seq-prop-row,.seq-child,.split-lane")) return
    e.preventDefault()
    e.stopPropagation()
    opts.pause()
    const initial = toggle ? selected : new Set<string>()
    tell("")
    const nodes = Array.from(canvas.querySelectorAll<HTMLElement>("[data-keyids]"))
      .filter((node) => !node.closest(".seq-child")?.querySelector("button[aria-expanded=true]"))
      .map((node) => {
        const r = node.getBoundingClientRect()
        return {
          x: r.left + r.width / 2 - origin.left,
          y: r.top + r.height / 2 - origin.top,
          ids: JSON.parse(node.dataset.keyids!) as string[],
        }
      })
    let moved = false,
      raf = 0,
      px = x,
      py = y
    const bounds = view.getBoundingClientRect(),
      edge = canvas.querySelector(".seq-ruler .seq-strip")!.getBoundingClientRect()
    const label = canvas.querySelector(".seq-ruler > :first-child")!.getBoundingClientRect()
    function update() {
      const dx = px > bounds.right - 16 ? 12 : px < label.right + 8 ? -12 : 0
      const dy = py > bounds.bottom - 16 ? 10 : py < label.bottom + 8 ? -10 : 0
      if (dx || dy) pan.current(dx, dy)
      const rect = canvas.getBoundingClientRect()
      const x1 = x - origin.left,
        y1 = y - origin.top,
        x2 = px - rect.left,
        y2 = py - rect.top
      const left = Math.min(x1, x2),
        top = Math.min(y1, y2),
        width = Math.abs(x1 - x2),
        height = Math.abs(y1 - y2)
      draw({ left, top, width, height })
      const next = new Set(initial)
      for (const item of nodes)
        if (
          item.x >= left - 4 &&
          item.x <= left + width + 4 &&
          item.y >= top - 4 &&
          item.y <= top + height + 4
        )
          for (const id of item.ids) next.add(id)
      select(expandGroups(opts.lanes, next))
      if (dx || dy) raf = requestAnimationFrame(update)
    }
    opts.watch(
      (event) => {
        px = event.clientX
        py = event.clientY
        if (!moved && Math.hypot(px - x, py - y) < 4) return
        moved = true
        cancelAnimationFrame(raf)
        update()
      },
      (commit) => {
        cancelAnimationFrame(raf)
        draw(undefined)
        if (!commit) select(selected)
        else if (!moved) {
          select(initial)
          if (!toggle) opts.seek(Math.max(0, Math.min(1000, ((x - edge.left) * 1000) / edge.width)))
        }
      },
    )
  }
  const toolbar = (
    <Area.Root className="seq-controls" type="auto">
      <Area.Viewport>
        <div className="seq-batch">
          <button
            aria-pressed={mode}
            title="Select across clips · Shift adds to selection"
            onClick={() => enable(!mode)}
          >
            <Scan /> Select
          </button>
          <output>{count} selected</output>
          <button
            title="Group or ungroup (⌘/Ctrl G)"
            disabled={count < 2 && !grouped}
            aria-pressed={!!grouped}
            onClick={groupKeys}
          >
            {grouped ? "Ungroup" : "Group"}
          </button>
          <button
            className="seq-accent"
            aria-pressed={storeVisible}
            onClick={() => {
              open(false)
              setCustomTab(false)
              showStore(!storeVisible)
            }}
          >
            Motion Store
          </button>
          <button
            aria-pressed={library}
            onClick={() => {
              showStore(false)
              open(!library)
            }}
          >
            Presets · {presets.length}
          </button>
          <label>
            <input
              aria-label="Time stretch percent"
              type="number"
              min="1"
              value={factor}
              onChange={(e) => stretch(e.target.value)}
            />
            %
          </label>
          <select
            aria-label="Stretch anchor"
            value={anchor}
            onChange={(e) => pivot(e.target.value as typeof anchor)}
          >
            <option value="start">Start</option>
            <option value="center">Center</option>
            <option value="end">End</option>
          </select>
          <button
            disabled={count < 2}
            onClick={() => run({ kind: "stretch", factor: Number(factor) / 100, anchor })}
          >
            Stretch
          </button>
          <button disabled={!count} title="Copy keyframes (⌘/Ctrl C)" onClick={store}>
            <Copy /> Copy
          </button>
          <button
            disabled={!clipboard.length}
            title="Paste on original tracks at playhead (⌘/Ctrl V)"
            onClick={paste}
          >
            <ClipboardPaste /> Paste
          </button>
          <button disabled={!count} title="Duplicate keyframes (⌘/Ctrl D)" onClick={duplicate}>
            <CopyPlus /> Duplicate
          </button>
          <span />
          <select
            aria-label="Stagger by"
            value={by}
            onChange={(e) => setBy(e.target.value as StaggerBy)}
          >
            <option value="track">By track</option>
            <option value="layer">By layer</option>
            <option value="key">By key</option>
          </select>
          <label>
            Offset{" "}
            <input
              aria-label="Stagger offset"
              type="number"
              step={opts.master ? 0.1 : 0.01}
              value={step}
              onChange={(e) => interval({ ...steps, [unit]: e.target.value })}
            />
            {opts.master ? "%" : "s"}
          </label>
          <button
            aria-pressed={fit}
            title="Compress key spacing when a stagger would exceed clip bounds"
            onClick={() => fitToClip(!fit)}
          >
            Fit
          </button>
          <button disabled={count < 2} onClick={stagger}>
            <Layers /> Stagger
          </button>
          <span />
          <button
            aria-label="Delete selected keyframes"
            disabled={!count}
            onClick={() => run({ kind: "delete" })}
          >
            <Trash2 />
          </button>
          <button aria-label="Clear selection" disabled={!count} onClick={clear}>
            <X />
          </button>
          <small>
            {mode
              ? "Drag across any tracks · Esc exits"
              : "Shift + drag to add · Alt + drag to copy"}
          </small>
        </div>
      </Area.Viewport>
      <Area.Scrollbar className="seq-rail" orientation="horizontal">
        <Area.Thumb className="seq-thumb" />
      </Area.Scrollbar>
    </Area.Root>
  )
  return {
    openStore: () => {
      open(false)
      setCustomTab(false)
      showStore(true)
    },
    closeLibrary: () => open(false),
    saveSplit: (title: string, config: SplitConfig) => {
      const name = title.trim() || config.mode + " " + (items.length + 1)
      const art =
        config.mode === "Letters"
          ? "Motion"
          : config.mode === "Words"
            ? "Out of office"
            : "New\nWave"
      if (
        !saveItems([
          {
            customId: uid(),
            name,
            art,
            config: config as SplitConfig & { sourceCount: number },
            folder: "",
            category: "",
          },
          ...items,
        ])
      )
        return
      open(false)
      setCustomTab(true)
      showStore(true)
      tell("Saved " + name)
    },
    target,
    library,
    storeVisible,
    panel: storeVisible ? (
      <>
        <MotionStore
          library={libraryData}
          initialCustom={customTab}
          scrolling={opts.scrolling}
          drag={dragPreset}
          close={() => showStore(false)}
        />
        {ghost && (
          <div className="seq-ghost" style={{ left: ghost.x + 12, top: ghost.y - 16 }}>
            {ghost.name}
          </div>
        )}
      </>
    ) : (
      library && (
        <section className="seq-library">
          <div className="seq-row">
            <strong>Motion presets</strong>
            <button onClick={() => open(false)}>
              <X />
            </button>
          </div>
          <input
            placeholder="Preset name"
            value={name}
            onChange={(e) => rename(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save()
            }}
          />
          <button className="seq-accent" disabled={!count} onClick={save}>
            Save selection · {count} keys
          </button>
          <button aria-pressed={fill} onClick={() => setFill(!fill)}>
            Stretch to fill target · {fill ? "On" : "Off"}
          </button>
          <p>Drag onto a layer or section row. Multiple layers map in timeline order.</p>
          {ghost && (
            <div className="seq-ghost" style={{ left: ghost.x + 12, top: ghost.y - 16 }}>
              {ghost.name}
            </div>
          )}
          {presets.map((p, i) => (
            <div className="seq-preset-card" key={i} onPointerDown={(e) => dragPreset(e, p)}>
              <Layers />
              <span>
                <strong>{p.name}</strong>
                <small>
                  {new Set(p.keys.map((k) => k.id)).size} layers · {p.keys.length} keys
                </small>
              </span>
              <button
                aria-label={"Delete " + p.name}
                onClick={() => saveItems(items.filter((item) => item.customId !== p.customId))}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </section>
      )
    ),
    toolbar,
    pan,
    clear,
    clearClipboard: () => copy([]),
    select,
    selected,
    start,
    shortcuts,
    mode,
    overlay: box && <div className="seq-marquee" style={box} />,
    feedback: (libraryData.status || message) && (
      <div className="seq-batch-note" role="status">
        {libraryData.status || message}
      </div>
    ),
  }
}
