import { unitId, unitTick } from "./splitKeys"
import { keyId } from "./keyGroups"
import { useLayoutEffect, useState, type RefObject, type PointerEvent } from "react"
import { ChevronRight, Diamond } from "lucide-react"
import { unitTiming, unitFrames, type SplitConfig, type UnitStyle } from "./SplitText"
import { putKey, sample, type Frame } from "./timeline"

export function useUnits(stage: RefObject<HTMLDivElement | null>, id: string, raw: string) {
  const [labels, set] = useState<string[]>([])
  useLayoutEffect(() => {
    const root = stage.current?.querySelector<HTMLElement>(
      '[data-layer="' + CSS.escape(id) + '"] [data-split-text]',
    )
    if (!root) return
    function measure() {
      const names: string[] = []
      for (const node of root!.querySelectorAll<HTMLElement>("[data-split-unit]")) {
        const i = Number(node.dataset.splitUnit)
        names[i] = (names[i] ? names[i] + " " : "") + node.textContent
      }
      set(names)
    }
    measure()
    const observer = new MutationObserver(measure)
    observer.observe(root, { attributes: true, attributeFilter: ["data-count"] })
    return () => observer.disconnect()
  }, [stage, id, raw])
  return labels
}
export function SplitRows({
  id,
  raw,
  chosen,
  reportCount,
  c,
  stage,
  ms,
  left,
  size,
  cursor,
  selected,
  focus,
  update,
  jump,
  watch,
}: {
  id: string
  chosen: Set<string>
  reportCount: (id: string, n: number) => void
  raw: string
  c: SplitConfig
  stage: RefObject<HTMLDivElement | null>
  ms: number
  left: number
  size: number
  cursor: number
  selected: number
  focus: (index: number, graph?: boolean) => void
  update: (config: SplitConfig, g?: symbol) => void
  jump: (tick: number) => void
  watch: (move: (e: globalThis.PointerEvent) => void) => void
}) {
  const labels = useUnits(stage, id, raw)
  const [open, toggle] = useState(true)
  const count = labels.length
  useLayoutEffect(() => reportCount(id, count), [id, count, reportCount])
  const spread = Math.min(85, (100 * c.stagger * Math.max(0, count - 1)) / ms)
  function begin(e: PointerEvent, index: number, move: (delta: number, g: symbol) => void) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const x = e.clientX,
      g = Symbol(),
      width = (e.currentTarget.closest(".seq-strip")!.getBoundingClientRect().width * size) / 100
    focus(index)
    if (width) watch((ev) => move(((ev.clientX - x) * 100) / width, g))
  }
  return (
    <>
      <div className="seq-track split-lane split-head">
        <button aria-expanded={open} onClick={() => toggle(!open)}>
          <ChevronRight />
          {c.mode} · {count}
        </button>
        <div className="seq-strip">
          <div className="split-ramp" style={{ left: left + "%", width: size + "%" }}>
            <div style={{ width: spread + "%" }} />
            <button
              aria-label="Drag stagger"
              disabled={count < 2}
              onPointerDown={(e) =>
                begin(e, -1, (d, g) =>
                  update(
                    {
                      ...c,
                      stagger: Math.min(
                        2000,
                        Math.round(
                          (Math.max(0, Math.min(85, spread + d)) * ms) / 100 / (count - 1),
                        ),
                      ),
                    },
                    g,
                  ),
                )
              }
              style={{ left: spread + "%" }}
            >
              ↔ {Math.round((spread * ms) / 100 / Math.max(1, count - 1))}ms
            </button>
          </div>
          <i style={{ left: cursor + "%" }} />
        </div>
      </div>
      {open &&
        labels.map((label, i) => {
          const { start, end } = unitTiming(c, i, count, ms),
            length = end - start,
            frames = unitFrames(c, i)
          const token = (f: Frame) => keyId(unitId(id, i), "position", unitTick(start, end, f.at))
          const base = unitTiming(
            { ...c, units: { ...c.units, [i]: { ...c.units[i], shift: 0, length: undefined } } },
            i,
            count,
            ms,
          ).start
          const save = (value: Partial<UnitStyle>, g?: symbol) =>
            update({ ...c, units: { ...c.units, [i]: { ...c.units[i], ...value } } }, g)
          const seek = (at: number) => jump(10 * (start + (length * at) / 1000))
          function resize(e: PointerEvent, edge: string) {
            begin(e, i, (delta, g) => {
              const a =
                edge === "end"
                  ? start
                  : Math.max(0, Math.min(edge === "move" ? 100 - length : end - 0.1, start + delta))
              const b =
                edge === "move"
                  ? a + length
                  : edge === "end"
                    ? Math.min(100, Math.max(start + 0.1, end + delta))
                    : end
              save({ shift: a - base, length: b - a }, g)
            })
          }
          function keyDrag(e: PointerEvent, f: Frame, j: number) {
            if (!j || j === frames.length - 1) resize(e, j ? "end" : "start")
            else
              begin(e, i, (d, g) => {
                const at = Math.min(
                  frames[j + 1].at - 1,
                  Math.max(frames[j - 1].at + 1, Math.round(f.at + (d * 1000) / length)),
                )
                save({ frames: putKey(frames, { ...f, at }, f.at) }, g)
                seek(at)
              })
            seek(f.at)
          }
          return (
            <div key={i} className="seq-track split-lane" data-current={i === selected}>
              <button
                title={label}
                onClick={() => {
                  focus(i)
                  seek(500)
                }}
              >
                <small>{i + 1}</small>
                <span>{label}</span>
                <small>{frames.length}</small>
              </button>
              <div className="seq-strip">
                <div
                  className="split-piece"
                  style={{
                    left: left + (size * start) / 100 + "%",
                    width: (size * length) / 100 + "%",
                  }}
                  onPointerDown={(e) => resize(e, "move")}
                  onDoubleClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect(),
                      at = Math.round(((e.clientX - rect.left) * 1000) / rect.width)
                    if (at <= 0 || at >= 1000) return
                    save({ frames: putKey(frames, sample(frames, at)) })
                    focus(i)
                    seek(at)
                  }}
                >
                  {frames.map((f, j) => (
                    <button
                      key={f.at}
                      data-grouped={!!f.group}
                      data-chosen={chosen.has(token(f))}
                      data-keyids={JSON.stringify([token(f)])}
                      aria-label={"Unit " + (i + 1) + " key " + f.at}
                      className="seq-key"
                      style={{ left: f.at / 10 + "%" }}
                      onPointerDown={(e) => keyDrag(e, f, j)}
                      onDoubleClick={(e) => {
                        e.stopPropagation()
                        focus(i, true)
                        seek(f.at)
                      }}
                    >
                      <Diamond />
                    </button>
                  ))}
                </div>
                <i style={{ left: cursor + "%" }} />
              </div>
            </div>
          )
        })}
    </>
  )
}
