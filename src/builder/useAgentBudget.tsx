import { ChevronDown } from "lucide-react"
import { useEffect, useState } from "react"
import { estimate, windows, type WindowSize } from "../lib/agent-budget"

const empty = { requests: 0, total: 0, input: 0, output: 0, cached: 0, estimated: false }
export function useAgentBudget(draft: string, busy: boolean) {
  const [limit, setLimit] = useState<WindowSize>(8192)
  const [open, show] = useState(false)
  const [usage, set] = useState(empty)
  useEffect(() => {
    try {
      const n = Number(localStorage.getItem("agent-window")) as WindowSize
      if (windows.includes(n)) setLimit(n)
    } catch {}
  }, [])
  function record(result: Response) {
    const read = (k: string) => Number(result.headers.get("X-Agent-" + k)) || 0
    if (!read("Estimate")) return
    const input = read("Input") || read("Estimate")
    const output = read("Output")
    set((u) => ({
      requests: u.requests + 1,
      input,
      output,
      cached: u.cached + read("Cached"),
      total: u.total + input + output,
      estimated: u.estimated || !read("Input") || !result.headers.has("X-Agent-Output"),
    }))
  }
  const size = estimate(draft)
  const percent = Math.min(100, Math.round((100 * (busy || !draft ? usage.input : size)) / limit))
  const label = (busy || !draft ? "Last input" : "Draft only") + " · " + percent + "% of " + limit
  return {
    limit,
    record,
    reset: () => set(empty),
    button: (
      <button
        className="agent-meter"
        title={label}
        aria-label="Context window"
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        <svg viewBox="0 0 20 20" fill="none" strokeWidth="2.6">
          <circle cx="10" cy="10" r="7" stroke="#48484e" />
          <circle
            cx="10"
            cy="10"
            r="7"
            stroke={percent > 85 ? "#ff9459" : "#96d9bc"}
            pathLength="100"
            strokeDasharray={percent + " 100"}
            transform="rotate(-90 10 10)"
          />
        </svg>
      </button>
    ),
    panel: open && (
      <div className="agent-usage">
        <div className="usage-heading">
          <strong>Context window</strong>
          <span>Draft ≈ {size.toLocaleString()} tokens</span>
        </div>
        <div className="usage-options" role="group" aria-label="Input limit">
          {windows.map((w, i) => (
            <button
              key={w}
              disabled={busy}
              aria-pressed={limit === w}
              onClick={() => {
                setLimit(w)
                try {
                  localStorage.setItem("agent-window", String(w))
                } catch {}
              }}
            >
              {["Eco", "Balanced", "Large"][i]} <span>{w / 1024}K</span>
            </button>
          ))}
        </div>
        <details>
          <summary>
            <span>Usage <ChevronDown /></span>
            <span>{usage.requests} {usage.requests === 1 ? "call" : "calls"} · {usage.estimated ? "≈ " : ""}{usage.total.toLocaleString()} tokens</span>
          </summary>
          <div><span>Last call</span><span>{usage.input.toLocaleString()} in · {usage.output.toLocaleString()} out</span></div>
          <div><span>Cached input</span><span>{usage.cached.toLocaleString()} tokens</span></div>
          <p>The limit includes project context. Older messages drop out first. Totals include cached input and use estimated input when usage is unavailable.</p>
        </details>
      </div>
    ),
  }
}
