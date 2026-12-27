import { useRef } from "react"
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"
import {
  curvePresets,
  curveValue,
  easings,
  normalizeCurve,
  type Curve,
  type Frame,
} from "./timeline"

export function CurveEditor({
  name,
  frames,
  at,
  seek,
  change,
  create,
}: {
  name: string
  frames: Frame[]
  at: number
  seek: (at: number) => void
  change: (index: number, patch: Partial<Frame>, gesture?: symbol) => void
  create: () => void
}) {
  const drag = useRef<{ point: 0 | 2; gesture: symbol; index: number; initial: Curve } | null>(null)
  if (frames.length < 2)
    return (
      <section className="seq-curve">
        <strong>{name} curve</strong>
        <p>Choose two keyframes to shape the motion between them.</p>
        <button onClick={create}>Add keyframe pair</button>
      </section>
    )
  const next = frames.findIndex((f) => f.at > at)
  const index = next < 0 ? frames.length - 2 : Math.max(0, next - 1)
  const a = frames[index],
    b = frames[index + 1]
  const curve = a.curve ?? curvePresets[a.ease]
  const hold = !a.curve && a.ease === "Hold"
  const x = (t: number) => 20 + 200 * t,
    y = (v: number) => 164 - 100 * v
  const t = Math.max(0, Math.min(1, (at - a.at) / (b.at - a.at)))
  const value = hold && t < 1 ? 0 : curveValue(curve, t)
  function apply(
    point: 0 | 2,
    px: number,
    py: number,
    group?: symbol,
    base = curve,
    segment = index,
  ) {
    const c: Curve = [...base]
    c[point] = Math.round(px * 1000) / 1000
    c[point + 1] = Math.round(py * 1000) / 1000
    change(segment, { curve: normalizeCurve(c) }, group)
  }
  return (
    <section className="seq-curve">
      <div className="seq-row">
        <strong>{name} curve</strong>
        <button
          title="Previous segment"
          disabled={!index}
          onClick={() => seek(frames[index - 1].at)}
        >
          <ChevronLeft />
        </button>
        <output>
          {index + 1} / {frames.length - 1}
        </output>
        <button
          title="Next segment"
          disabled={index >= frames.length - 2}
          onClick={() => seek(b.at)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="seq-row">
        <span>
          {a.at / 10}% → {b.at / 10}%
        </span>
        <select
          aria-label="Segment easing"
          value={a.curve ? "Custom" : a.ease}
          onChange={(e) => {
            const v = e.target.value
            change(
              index,
              v === "Custom" ? { curve } : { ease: v as Frame["ease"], curve: undefined },
            )
          }}
        >
          {[...easings, "Custom"].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <svg
        className="seq-graph"
        viewBox="0 0 240 228"
        aria-label="Easing curve"
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const matrix = e.currentTarget.getScreenCTM()
          if (!matrix) return
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
          apply(d.point, (p.x - 20) / 200, (164 - p.y) / 100, d.gesture, d.initial, d.index)
        }}
        onLostPointerCapture={() => {
          drag.current = null
        }}
      >
        <rect x={20} y={64} width={200} height={100} fill="#272532" />
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M${x(i / 4)} 14V214 M20 ${y(i / 4)}H220`} stroke="#ffffff19" />
        ))}
        <path d="M20 164L220 64" stroke="#ffffff47" strokeDasharray="3 4" />
        <text x="20" y="12">
          150%
        </text>
        <text x="20" y="225">
          −50%
        </text>
        <text x="220" y="225" textAnchor="end">
          TIME →
        </text>
        <path
          d={
            hold
              ? "M20 164H220V64"
              : `M20 164 C${x(curve[0])} ${y(curve[1])} ${x(curve[2])} ${y(curve[3])} 220 64`
          }
          stroke="#bca6ff"
          strokeWidth="2.5"
          fill="none"
        />
        <line x1={x(t)} x2={x(t)} y1={14} y2={214} stroke="#ff806e" opacity=".6" />
        <circle cx={x(t)} cy={y(value)} r="4" fill="#ff806e" />
        {([0, 2] as const).map((i) => {
          const color = i ? "#ffbb7d" : "#61dfc5",
            cx = x(curve[i]),
            cy = y(curve[i + 1])
          return (
            <g key={i}>
              <line x1={x(i / 2)} y1={y(i / 2)} x2={cx} y2={cy} stroke={color} />
              <circle cx={x(i / 2)} cy={y(i / 2)} r="3" fill="white" />
              <circle
                className="seq-handle"
                aria-label={i ? "Incoming handle" : "Outgoing handle"}
                tabIndex={0}
                cx={cx}
                cy={cy}
                r="6"
                fill={color}
                stroke="#121216"
                strokeWidth="2"
                onPointerDown={(e) => {
                  e.preventDefault()
                  e.currentTarget.setPointerCapture(e.pointerId)
                  drag.current = { point: i, gesture: Symbol(), index, initial: curve }
                }}
                onKeyDown={(e) => {
                  if (!e.key.startsWith("Arrow")) return
                  e.preventDefault()
                  e.stopPropagation()
                  const step = e.shiftKey ? 0.1 : 0.01
                  apply(
                    i,
                    curve[i] + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0),
                    curve[i + 1] + (e.key === "ArrowDown" ? -step : e.key === "ArrowUp" ? step : 0),
                  )
                }}
              />
            </g>
          )
        })}
      </svg>
      <div className="seq-coords">
        {curve.map((v, i) => (
          <label key={i}>
            {["X1", "Y1", "X2", "Y2"][i]}
            <input
              key={v}
              type="number"
              step=".01"
              min={i % 2 ? -0.5 : 0}
              max={i % 2 ? 1.5 : 1}
              defaultValue={+v.toFixed(3)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur()
              }}
              onBlur={(e) => {
                const n = e.currentTarget.valueAsNumber
                if (!Number.isFinite(n) || n === +v.toFixed(3)) {
                  e.target.value = String(+v.toFixed(3))
                  return
                }
                const updated: Curve = [...curve]
                updated[i] = n
                change(index, { curve: normalizeCurve(updated) })
              }}
            />
          </label>
        ))}
      </div>
      <div className="seq-driver">
        <button onClick={() => change(index, { curve: [0.22, 1.48, 0.36, 1] })}>Overshoot</button>
        <button onClick={() => change(index, { ease: "Smooth", curve: undefined })}>
          <RotateCcw /> Reset
        </button>
      </div>
      <p>Drag the handles to change speed. Move beyond 0–100% for overshoot.</p>
    </section>
  )
}
