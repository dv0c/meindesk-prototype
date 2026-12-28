import { BuilderSelect } from "./BuilderSelect"
import { useLayoutEffect, useRef, useState } from "react"
import { Play, RotateCcw, MousePointer2, Film } from "lucide-react"
import { layout, walk, type Block, type Dict, type Doc, type Library } from "./model"
import {
  bounded,
  curves,
  entrances,
  motionDefaults,
  pageMotion,
  scrollEffects,
  scrollRange,
  transitions,
} from "./motion"
import { PreviewCart } from "./Shop"
import { Sheet } from "./view"

type Source = { docs: Library; page: Doc; selected: string; select: (id: string) => void }
export function MotionCanvas({
  docs,
  page,
  selected,
  select,
  open,
  width,
  area,
  siteId,
  replay,
  browsing,
}: Source & {
  browsing: [boolean, (value: boolean) => void]
  open: (id: string) => void
  width: number
  area: number
  siteId: string
  replay: number
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const scrub = useRef<HTMLInputElement>(null)
  function syncScrub(el: HTMLDivElement) {
    const input = scrub.current
    if (!input) return
    input.value = String((el.scrollTop * 1000) / Math.max(1, el.scrollHeight - el.clientHeight))
    input.style.setProperty("--progress", input.valueAsNumber / 10 + "%")
  }
  const [browse, interact] = browsing
  const scale = Math.min(1, Math.max(0.1, (area - 32) / width))
  useLayoutEffect(() => {
    const el = viewport.current!
    syncScrub(el)
    const target =
      selected && el.querySelector<HTMLElement>('[data-layer="' + CSS.escape(selected) + '"]')
    if (!target) return
    if (!browse) target.dataset.highlight = "true"
    const box = target.getBoundingClientRect(),
      frame = el.getBoundingClientRect()
    if (box.bottom < frame.top || box.top > frame.bottom || replay)
      el.scrollTop += box.top - frame.top - Math.max(30, (frame.height - box.height) / 2)
    return () => {
      delete target.dataset.highlight
    }
  }, [selected, replay, page.id, width, browse])
  return (
    <div className="fx-stage">
      <div className="fx-toolbar">
        <button aria-pressed={!browse} onClick={() => interact(false)}>
          <MousePointer2 /> Select
        </button>
        <button aria-pressed={browse} onClick={() => interact(true)}>
          <Play /> Interact
        </button>
        <input
          ref={scrub}
          className="studio-range"
          aria-label="Scroll preview"
          type="range"
          min="0"
          max="1000"
          defaultValue="0"
          onChange={(e) => {
            const el = viewport.current!
            el.scrollTop = ((el.scrollHeight - el.clientHeight) * e.target.valueAsNumber) / 1000
          }}
        />
        <span>{width}px</span>
      </div>
      <PreviewCart>
        <div
          className="fx-screen"
          key={page.id + ":" + replay}
          ref={viewport}
          style={{ width: width * scale }}
          onScroll={(e) => {
            const el = e.currentTarget
            syncScrub(el)
          }}
          onClickCapture={(e) => {
            if (browse) return
            e.preventDefault()
            e.stopPropagation()
            const id = (e.target as Element).closest<HTMLElement>("[data-layer]")?.dataset.layer
            if (id === "header" || id === "footer") open(id)
            else select(id || "")
          }}
        >
          <div style={{ zoom: scale, width }}>
            <Sheet {...{ siteId, docs, page, open }} preview />
          </div>
        </div>
      </PreviewCart>
    </div>
  )
}
type Change = (values: Dict) => void
function controls(values: Dict, set: Change) {
  return {
    choice: (key: string, title: string, list: string[], fallback = "None") => (
      <label className="fx-control">
        <span>{title}</span>
        <BuilderSelect
          aria-label={title}
          value={values[key] || fallback}
          onChange={(e) => set({ [key]: e.target.value })}
        >
          {list.map((v) => (
            <option key={v} value={v}>{key === "pin" ? ({ All: "All screens", Wide: "810px and up", Stack: "Stack sections" } as Record<string, string>)[v] || v : v}</option>
          ))}
        </BuilderSelect>
      </label>
    ),
    slider: (
      key: string,
      title: string,
      initial: number,
      min: number,
      max: number,
      unit: string,
      step = 1,
    ) => {
      const value = bounded(values[key], initial, min, max)
      return (
        <label className="fx-slider">
          <span>{title}</span>
          <output>
            {value}
            {unit}
          </output>
          <input
            aria-label={title}
            aria-valuetext={value + unit}
            className="studio-range"
            style={{ "--progress": ((value - min) / (max - min)) * 100 + "%" } as React.CSSProperties}
            type="range"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => set({ [key]: e.target.value })}
          />
        </label>
      )
    },
  }
}

function LayerControls({
  block,
  defaults,
  patch,
}: {
  block: Block
  defaults?: Dict
  patch: Change
}) {
  const p = { ...defaults, ...block.p }
  const { choice, slider } = controls(p, patch)
  const { start, end } = scrollRange(p)
  const sticky = p.pin && p.pin !== "None"
  const vh = p.pinUnit === "vh"
  const active = (key: string) => !!p[key] && p[key] !== "None"
  return (
    <>
      <section>
        <strong>Scroll animation</strong>
        <p>Choose an effect, then drag the preview slider to see it as you scroll.</p>
        {choice("scrollEffect", "Effect", ["None", ...Object.keys(scrollEffects)])}
        {active("scrollEffect") && (
          <>
            {choice("scrollPhase", "Trigger", ["Entry", "Travel", "Exit"], "Entry")}
            {slider("scrollStart", "Start", start, 0, Math.min(95, end - 1), "%")}
            {slider("scrollEnd", "End", end, start + 1, 100, "%")}
          </>
        )}
        {choice("parallax", "Parallax", ["None", "Vertical", "Horizontal"])}
        {active("parallax") && slider("depth", "Depth", 7, -35, 35, "%")}
        {choice("loop", "Loop", ["None", "Float", "Rotate", "Pulse"])}
        {active("loop") && slider("period", "Cycle", 6, 1, 60, "s")}
        {p.composition === "automations" &&
          slider("trace", "Trace · 0 off", 1600, 0, 5000, "ms", 50)}
        {p.composition === "orbit" && slider("orbit", "Orbit · 0 off", 24, 0, 90, "s")}
        {defaults && (
          <button
            onClick={() =>
              patch({
                scrollEffect: "None",
                scrollPhase: "Entry",
                scrollStart: "",
                scrollEnd: "",
                parallax: "None",
                depth: "",
                pin: "None",
                pinIndex: "",
                orbit: "",
                trace: "",
                ...defaults,
              })
            }
          >
            Restore template scroll
          </button>
        )}
      </section>
      <section>
        <strong>Sticky section</strong>
        {choice("pin", "Pin to top", ["None", "All", "Wide", "Stack"])}
        {sticky && (
          <>
            {choice("pinUnit", "Offset unit", ["px", "vh"], "px")}
            {slider("pinOffset", "Top offset", 0, 0, vh ? 90 : 800, vh ? "vh" : "px")}
            {slider("pinIndex", "Stack order", 0, 0, 100, "")}
            <p>
              Stays inside its parent. Leave room below it to scroll.{" "}
              {p.pin === "Wide"
                ? "Active at 810px and wider."
                : p.pin === "Stack"
                  ? "Stacks on wide screens over 760px tall."
                  : ""}
            </p>
          </>
        )}
      </section>
      <section>
        <strong>Entrance &amp; hover</strong>
        <p>Use Replay to watch the entrance again. Hover effects need a pointer.</p>
        {choice("entrance", "Appear", ["None", ...entrances])}
        {active("entrance") && choice("start", "Trigger", ["Load", "In view"], "Load")}
        {choice("hover", "Hover", ["None", "Lift", "Grow", "Dim", "Spin", "Tilt"])}
        {(active("hover") || active("entrance")) && (
          <>
            {slider(
              "duration",
              "Duration",
              400,
              0,
              Math.max(3000, bounded(p.duration, 400, 0, 30000)),
              "ms",
              10,
            )}
            {active("entrance") &&
              slider(
                "delay",
                "Delay",
                0,
                0,
                Math.max(3000, bounded(p.delay, 0, 0, 30000)),
                "ms",
                10,
              )}
            {choice("ease", "Curve", curves, "ease-out")}
          </>
        )}
        <button
          onClick={() =>
            patch({
              entrance: "None",
              hover: "None",
              scrollEffect: "None",
              parallax: "None",
              pin: "None",
              loop: "None",
              orbit: "0",
              trace: "0",
            })
          }
        >
          Disable layer effects
        </button>
      </section>
    </>
  )
}

export function MotionPanel({
  docs,
  page,
  selected,
  select,
  patch,
  update,
  launch,
  replay,
}: Source & {
  launch: () => void
  patch: Change
  update: (target: string, values: Dict) => void
  replay: () => void
}) {
  const layers = layout(page, docs)
  const blocks = walk(layers)
  const n = blocks.find((b) => b.id === selected)
  const defaults =
    page.id === "header" && docs.site.data.edition === "Frame" && n?.type === "Navigation"
      ? { pin: "Wide", pinOffset: "0" }
      : docs.site.data.edition && n
        ? motionDefaults(layers, page.id !== "home").get(n.id)
        : undefined
  const [global, siteWide] = useState(false)
  const site = global || page.kind === "site"
  const target = site ? docs.site : page
  const cut = pageMotion(docs.site.data, site ? {} : page.data)
  const apply: Change = (values) => update(target.id, values)
  const { choice, slider } = controls(
    { ...target.data, cutDuration: String(cut.duration), cutCurve: cut.curve },
    apply,
  )
  const inherit = site ? "Default" : "Inherit"
  return (
    <div className="fx-panel">
      <header>
        <strong>Live motion</strong>
        <button onClick={replay}>
          <RotateCcw /> Replay
        </button>
      </header>
      <section>
        <button className="seq-launch" onClick={launch}><Film /> Animation Studio</button>
        <p className="fx-reduced">
          Reduced motion is enabled on this device. Animations are paused.
        </p>
        <BuilderSelect
          aria-label="Motion layer"
          value={n?.id || ""}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">Select a layer…</option>
          {blocks.map((b, i) => (
            <option key={b.id} value={b.id}>
              {i + 1} · {b.name}
            </option>
          ))}
        </BuilderSelect>
        {!n && (
          <p>
            Pick a layer on the canvas to animate it. Drag the preview slider to scrub the page.
          </p>
        )}
      </section>
      {n && <LayerControls block={n} defaults={defaults} patch={patch} />}
      <section>
        <strong>Page transition</strong>
        {page.kind !== "site" && (
          <div className="fx-toggle">
            <button aria-pressed={!site} onClick={() => siteWide(false)}>
              This page
            </button>
            <button aria-pressed={site} onClick={() => siteWide(true)}>
              Entire site
            </button>
          </div>
        )}
        <label className="fx-control">
          <span>Transition</span>
          <BuilderSelect
            aria-label="Page transition"
            value={target.data.pageCut || ""}
            onChange={(e) => {
              apply(
                e.target.value
                  ? { pageCut: e.target.value }
                  : { pageCut: "", cutCurve: "", cutDuration: "" },
              )
              replay()
            }}
          >
            <option value="">
              {inherit} ·{" "}
              {pageMotion(site ? { edition: docs.site.data.edition } : docs.site.data).name}
            </option>
            {["None", ...Object.keys(transitions)].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </BuilderSelect>
        </label>
        <div className="fx-presets">
          {Object.entries(transitions).map(([name, animation]) => (
            <button
              key={name}
              aria-label={"Preview " + name + " transition"}
              aria-pressed={cut.name === name}
              onClick={() => {
                apply({ pageCut: name })
                replay()
              }}
            >
              <span data-preset={name}>
                <i style={{ animationName: animation }} />
              </span>
              {name}
            </button>
          ))}
        </div>
        {cut.name !== "None" && (
          <>
            {slider("cutDuration", "Transition time", 610, 100, 3000, "ms", 10)}
            {choice("cutCurve", "Easing", ["Custom", ...curves], "Custom")}
          </>
        )}
        {site &&
          page.kind !== "site" &&
          (page.data.pageCut || page.data.cutDuration || page.data.cutCurve) && (
            <p>This page has custom motion settings. Choose Inherit to use the site setting.</p>
          )}
        <button
          onClick={() => {
            apply({ pageCut: "", cutDuration: "", cutCurve: "" })
            replay()
          }}
        >
          Reset transition
        </button>
      </section>
    </div>
  )
}
