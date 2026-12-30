import * as Menu from "@radix-ui/react-dropdown-menu"
import { Lock, Unlock, Plus, X } from "lucide-react"
import { BuilderSelect } from "./BuilderSelect"
import type { Dict } from "./model"
import "./inspector-controls.css"

const limits: Dict = {
  minWidth: "Min Width",
  maxWidth: "Max Width",
  minHeight: "Min Height",
  maxHeight: "Max Height",
}
export function InspectorSize({
  s,
  set,
  fixed,
  toggleAspect,
  local,
}: {
  s: Dict
  set: (v: Dict) => void
  fixed: boolean
  toggleAspect: () => void
  local: Dict
}) {
  const remaining = Object.keys(limits).filter((k) => !s[k])
  return (
    <details open className="dimension-panel">
      <summary>
        Size
        <Menu.Root modal={false}>
          <Menu.Trigger
            aria-label="Limits: size constraints"
            title="Size constraints"
            disabled={!remaining.length}
            onClick={(e) => e.preventDefault()}
          >
            <Plus size={13} />Limits
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content
              className="size-options"
              side="left"
              align="center"
              sideOffset={5}
              collisionPadding={8}
            >
              {remaining.map((k) => (
                <Menu.Item
                  key={k}
                  onSelect={() => set({ [k]: k.startsWith("min") ? "100px" : "1000px" })}
                >
                  {limits[k]}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      </summary>
      <div className="dimension-rows">
        {["width", "height", ...Object.keys(limits).filter((k) => s[k])].map((k) => {
          const val = s[k] || "auto",
            label = limits[k] || k
          const mode =
            val === "100%"
              ? "Fill"
              : val === "auto" ? "Auto" : val === "fit-content"
                ? "Fit"
                : val.endsWith("%")
                  ? "Rel"
                  : "Fixed"
          const values: Dict = {
            Auto: "auto",
            Fill: "100%",
            Fit: "fit-content",
            Rel: "50%",
            Fixed: k.toLowerCase().includes("width") ? "300px" : "200px",
          }
          return (
            <div key={k} className="dimension-row">
              <span title={label}>{label}</span>
              {limits[k] && local[k] && (
                <button
                  className="dimension-remove"
                  title={"Remove " + label}
                  aria-label={"Remove " + label}
                  onClick={() => set({ [k]: "" })}
                >
                  <X size={12} />
                </button>
              )}
              <input
                aria-label={label}
                title={val}
                value={val === "auto" || val === "fit-content" ? "" : val.replace(/px$/, "")}
                placeholder={val === "auto" ? "Auto" : "Fit"}
                onChange={(e) => {
                  const raw = e.target.value
                  set({ [k]: raw && mode === "Rel" && /^\d+(\.\d*)?$/.test(raw) ? raw + "%" : raw })
                }}
              />
              <BuilderSelect
                aria-label={k + " unit"}
                value={mode}
                onChange={(e) => set({ [k]: values[e.target.value] })}
              >
                {Object.keys(values).map((v) => (
                  <option key={v} value={v}>{v === "Rel" ? "%" : v}</option>
                ))}
              </BuilderSelect>
            </div>
          )
        })}
        <button
          className="dimension-lock"
          aria-label="Lock aspect ratio"
          aria-pressed={fixed}
          onClick={toggleAspect}
        >
          {fixed ? <Lock /> : <Unlock />}
        </button>
      </div>
    </details>
  )
}
