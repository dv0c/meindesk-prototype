import { useState, useLayoutEffect, useRef, type RefObject } from "react"
import { useUnits } from "./SplitRows"
import { CurveEditor } from "./CurveEditor"
import {
  unitFrames,
  parseSplit,
  splitDefault,
  unitTiming,
  type SplitConfig,
  type UnitStyle,
} from "./SplitText"
import { putKey, sample, sectionTick, type LayerClip } from "./timeline"
export function SplitPanel({
  savePreset,
  index,
  choose,
  graph,
  show,
  raw,
  id,
  stage,
  update,
  duration,
  range,
  at,
  seek,
}: {
  savePreset: (name: string, config: SplitConfig) => void
  index: number
  choose: (i: number) => void
  graph: boolean
  show: (v: boolean) => void
  raw: string
  id: string
  stage: RefObject<HTMLDivElement | null>
  update: (raw: string, g?: symbol) => void
  duration: number
  range: LayerClip
  at: number
  seek: (n: number) => void
}) {
  const [name, rename] = useState("")
  const labels = useUnits(stage, id, raw)
  const c = parseSplit(raw, labels.length)
  const gesture = useRef<symbol | undefined>(undefined)
  useLayoutEffect(() => {
    if (index >= labels.length && labels.length) choose(-1)
  }, [labels, index])
  useLayoutEffect(() => {
    if (index < 0) return
    const nodes = stage.current!.querySelectorAll<HTMLElement>(
      '[data-layer="' + CSS.escape(id) + '"] [data-split-unit="' + index + '"]',
    )
    nodes.forEach((n) => (n.dataset.splitPicked = ""))
    return () => nodes.forEach((n) => delete n.dataset.splitPicked)
  }, [index, id, raw, labels, stage])
  if (!c)
    return (
      <section>
        <button className="seq-accent" onClick={() => update(JSON.stringify(splitDefault))}>
          ＋ Split Text
        </button>
      </section>
    )
  const frames = unitFrames(c, index)
  const { start, end } = unitTiming(
    c,
    Math.max(index, 0),
    Math.max(1, labels.length),
    (duration * (range.end - range.start)) / 1000,
  )
  const tick = Math.max(0, Math.min(1000, Math.round(((at / 10 - start) * 1000) / (end - start))))
  const pose = sample(frames, tick)
  const u = { opacity: 0, ...c, ...c.units[index], ...(index >= 0 ? pose : {}) }
  const jump = (t: number) => seek(sectionTick(range, 10 * (start + ((end - start) * t) / 1000)))
  function save(p: Partial<SplitConfig>, g?: symbol) {
    update(JSON.stringify({ ...c, ...p }), g)
  }
  function edit(p: Partial<UnitStyle>, g?: symbol) {
    if (index < 0) save(p, g)
    else
      save(
        {
          units: {
            ...c!.units,
            [index]: {
              ...c!.units[index],
              ...p,
              ...("curve" in p && !p.curve ? { curve: null } : {}),
            },
          },
        },
        g,
      )
  }
  function slider(
    key: "opacity" | "x" | "y" | "rotate" | "blur" | "scale" | "start" | "end" | "stagger",
    label: string,
    min: number,
    max: number,
  ) {
    return (
      <label className="seq-property">
        <span>{label}</span>
        <input
          type="range"
          min={min}
          max={max}
          value={u[key]}
          aria-label={"Split " + label}
          onPointerDown={() => (gesture.current = Symbol())}
          onPointerUp={() => (gesture.current = undefined)}
          onChange={(e) =>
            key === "stagger"
              ? save({ stagger: e.target.valueAsNumber }, gesture.current)
              : index >= 0 && key !== "start" && key !== "end"
                ? edit(
                    { frames: putKey(frames, { ...pose, [key]: e.target.valueAsNumber }) },
                    gesture.current,
                  )
                : edit({ [key]: e.target.valueAsNumber }, gesture.current)
          }
        />
        <output>
          {u[key]}
          {key === "stagger" ? "ms" : key === "rotate" ? "°" : key === "blur" ? "px" : "%"}
        </output>
      </label>
    )
  }
  return (
    <section className="seq-split">
      <div className="seq-row">
        <strong>Split Text</strong>
        <button onClick={() => update("")}>Remove</button>
      </div>
      <div className="split-save">
        <input
          aria-label="Split preset name"
          placeholder="Preset name"
          value={name}
          maxLength={60}
          onChange={(e) => rename(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && labels.length) {
              e.preventDefault()
              savePreset(name, { ...c, sourceCount: labels.length })
            }
          }}
        />
        <button
          className="seq-accent"
          disabled={!labels.length}
          title="Save all split tracks to Motion Store"
          onClick={() => savePreset(name, { ...c, sourceCount: labels.length })}
        >
          Save preset
        </button>
      </div>
      <div className="seq-driver">
        {(["Letters", "Words", "Lines"] as const).map((mode) => (
          <button
            key={mode}
            aria-pressed={c.mode === mode}
            onClick={() => {
              if (mode === c.mode) return
              choose(-1)
              save({ mode, units: {} })
            }}
          >
            {mode}
          </button>
        ))}
      </div>
      {slider("stagger", "Stagger", 0, 500)}
      <button aria-pressed={c.reverse} onClick={() => save({ reverse: !c.reverse })}>
        Reverse order
      </button>
      <select
        aria-label="Split unit"
        value={index}
        onChange={(e) => choose(Number(e.target.value))}
      >
        <option value={-1}>
          All {c.mode.toLowerCase()} · {labels.length}
        </option>
        {labels.map((v, i) => (
          <option key={i} value={i}>
            {i + 1} · {v}
            {c.units[i] ? " •" : ""}
          </option>
        ))}
      </select>
      {index >= 0 && (
        <button
          onClick={() => {
            const units = { ...c.units }
            delete units[index]
            save({ units })
          }}
        >
          Reset this unit
        </button>
      )}
      <div className="seq-driver">
        <button aria-pressed={u.mask} onClick={() => edit({ mask: !u.mask })}>
          Mask
        </button>
        <button aria-pressed={graph} onClick={() => show(!graph)}>
          Curve
        </button>
        <button onClick={() => seek(sectionTick(range, (start + end) * 5))}>Preview</button>
      </div>
      {graph && (
        <CurveEditor
          key={index}
          name="Split"
          frames={frames}
          at={tick}
          seek={jump}
          change={(j, p, g) =>
            index < 0
              ? edit(p, g)
              : edit({ frames: frames.map((f, k) => (j === k ? { ...f, ...p } : f)) }, g)
          }
          create={() => {}}
        />
      )}
      {index >= 0 && (
        <>
          <div className="seq-row">
            <strong>Key · {tick / 10}%</strong>
            <button
              disabled={frames.some((f) => f.at === tick)}
              onClick={() => edit({ frames: putKey(frames, pose) })}
            >
              + Key
            </button>
            <button
              data-unit-delete=""
              disabled={!tick || tick === 1000 || !frames.some((f) => f.at === tick)}
              onClick={() => edit({ frames: frames.filter((f) => f.at !== tick) })}
            >
              Delete
            </button>
          </div>
          {slider("opacity", "Opacity", 0, 100)}
        </>
      )}
      {u.length === undefined && (
        <>
          {slider("start", "Start", 0, u.end - 1)}
          {slider("end", "End", u.start + 1, 100)}
        </>
      )}
      {slider("x", "X", -200, 200)}
      {slider("y", "Y", -200, 200)}
      {slider("rotate", "Rotate", -180, 180)}
      {slider("scale", "Scale", 0, 300)}
      {slider("blur", "Blur", 0, 40)}
      <p>
        Drag the stagger handle to space the clips. Double-click a clip to add a key, or a diamond
        to edit its curve.
      </p>
    </section>
  )
}
