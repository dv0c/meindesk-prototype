import { alignedStyle, boxParts, pixels } from "./inspectorLayout"
import {anchor} from "./siteLayers"
import {InspectorSize} from "./InspectorSize"
import { BuilderSelect } from "./BuilderSelect"
import { entrances } from "./motion"
import React, { useState } from "react"
import {
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  StretchHorizontal,
  StretchVertical,

  RotateCcw,
  Square,
  Scan,
} from "lucide-react"
import { effective, type Block, type Device, type Dict, type Patch } from "./model"
function Spacing({ label, value = "", local, update }: {
  label: string
  value?: string
  local: boolean
  update: (value: string) => void
}) {
  const radius = label === "Radius"
  const [separate, split] = useState(false)
  const [draft, setDraft] = useState<{ index: number, text: string } | null>(null)
  const sides = boxParts(value)
  const names = radius ? ["Top left", "Top right", "Bottom right", "Bottom left"] : ["Top", "Right", "Bottom", "Left"]
  const unit = value.endsWith("%") ? "%" : "px"
  const amount = parseFloat(value) || 0
  const maximum = Math.max(unit === "%" ? 50 : 64, Math.ceil(amount))
  const help = radius ? "Round the corners" : label === "Padding" ? "Space inside the layer" : "Space outside the layer"
  return (
    <div className="ins-spacing">
      <div className="fr-field">
        <span title={help}>{label}</span>
        <input aria-label={label} title={value || help} placeholder="0" value={value}
          onChange={e => update(e.target.value)}
          onBlur={() => {
            if (value && local && sides && /^[-.0-9%px\s]+$/.test(value)) {
              const next = value.trim().split(/\s+/).map(pixels).join(" ")
              if (value !== next) update(next)
            }
          }} />
        <button type="button" className="ins-sides" disabled={!sides && !separate}
          aria-label={"Separate " + label} aria-expanded={separate}
          title={separate ? "Hide individual values" : "Edit each " + (radius ? "corner" : "side")}
          onClick={() => split(!separate)}><Scan /></button>
        <button type="button" className="ins-reset" disabled={!local}
          aria-label={"Reset " + label} title={"Reset " + label + " on this device"}
          onClick={() => update("")}><RotateCcw /></button>
      </div>
      {separate && sides && <div className="ins-side-grid">
        {sides.map((v, i) => (
          <label key={names[i]}>
            <span>{names[i]}</span>
            <input aria-label={label + " " + names[i]} value={draft?.index === i ? draft.text : v.replace(/px$/, "")}
              onBlur={() => setDraft(null)}
              onChange={e => {
                const text = e.target.value
                setDraft({index: i, text})
                const part = pixels(text.trim() || "0")
                const property = radius ? "border-radius" : label.toLowerCase()
                if (!CSS.supports(property, part) || !boxParts(part)?.every(side => side === part)) return
                const next = sides.slice()
                next[i] = part
                update(next.join(" "))
              }} />
          </label>
        ))}
        <button type="button" aria-label={"Uniform " + label} title="Use the first value for all four"
          onClick={() => { update(sides[0]); split(false) }}><Square />Use first value for all</button>
      </div>}
      {radius && !separate && (!value || /^\d+(?:\.\d+)?(?:px|%)?$/.test(value)) && (
        <div className="fr-field">
          <span aria-hidden="true" />
          <input className="studio-range" aria-label="Corner radius" aria-valuetext={amount + unit}
            type="range" min={0} max={maximum} value={amount}
            style={{ "--progress": (amount / maximum) * 100 + "%" } as React.CSSProperties}
            onChange={e => update(e.target.value + unit)} />
        </div>
      )}
    </div>
  )
}
function hex(value = "") {
  const short = /^#([a-f0-9])([a-f0-9])([a-f0-9])$/i.exec(value)
  return short
    ? "#" +
        short
          .slice(1)
          .map((x) => x + x)
          .join("")
    : /^#[0-9a-f]{6}$/i.test(value)
      ? value
      : "#ffffff"
}
export default function StylePanel({
  n,
  device,
  patch,
}: {
  n: Block
  device: Device
  patch: (delta: Patch) => void
}) {
  const s = effective(n, device)
  const set = (values: Dict) => patch({ styles: { [device]: values } })
  const field = (k: string, label: string, example = "", options?: string[]) => (
    <label className="fr-field" key={k}>
      <span>{label}</span>
      {options ? (
        <BuilderSelect aria-label={label} value={s[k] || options[0]} onChange={(e) => set({ [k]: e.target.value })}>
          {options.map((v) => (
            <option key={v} value={v}>{({
              column: "Vertical", row: "Horizontal", "column-reverse": "Bottom to top",
              "row-reverse": "Right to left", relative: "Normal flow", absolute: "Free position",
              sticky: "Sticky", fixed: "Fixed to screen", static: "Static", none: "Hidden",
            } as Dict)[v] || v}</option>
          ))}
        </BuilderSelect>
      ) : (
        <input
          aria-label={label}
          value={s[k] || ""}
          placeholder={example || "Add…"}
          onChange={(e) => set({ [k]: e.target.value })}
        />
      )}
      {n.styles[device]?.[k] !== undefined && (
        <button
          aria-label={"Reset " + label}
          title={"Reset " + label}
          onClick={(e) => {
            e.preventDefault()
            set({ [k]: "" })
          }}
        >
          <RotateCcw />
        </button>
      )}
    </label>
  )
  const position = s.position || "relative"
  const ratio = s.aspectRatio?.split("/").map(Number)
  const fixed = !!ratio?.length && ratio.every((v) => Number.isFinite(v) && v > 0)
  function toggleAspect() {
    if (fixed) return set({ aspectRatio: "auto" })
    const box = document.querySelector<HTMLElement>(
      ".fr-current [data-layer='" + CSS.escape(n.id) + "']",
    )
    if (box?.offsetWidth && box?.offsetHeight)
      set({ aspectRatio: box.offsetWidth + "/" + box.offsetHeight, height: "auto" })
  }
  const display = s.display || (n.type === "Grid" ? "grid" : ["Stack", "Section"].includes(n.type) ? "flex" : "block")
  const prop = (k: string, label: string, options?: string[], placeholder = "") => (
    <label className="fr-field">
      <span>{label}</span>
      {options ? (
        <BuilderSelect aria-label={label}
          value={n.p[k] || options[0]}
          onChange={(e) => patch({ p: { [k]: e.target.value } })}
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </BuilderSelect>
      ) : (
        <input
          value={n.p[k] || ""}
          placeholder={placeholder}
          onChange={(e) => patch({ p: { [k]: e.target.value } })}
        />
      )}
    </label>
  )
  return (
    <div className="fr-inspect">
      <div className="ins-arrange">
      {(n.type==="Button" || n.p.tag==="button") && <label className="fr-field">Control<select value={n.p.control||""} onChange={e=>patch({p:{control:e.target.value}})}>
        <option value="">Default</option><option value="menu">Mobile menu</option><option value="submenu">Submenu</option><option value="facebook">Share on Facebook</option><option value="twitter">Share on X</option><option value="copy">Copy link</option>
      </select></label>}
      {n.p.tag && <label className="fr-field">Classes<input value={n.p.classes||""} onChange={e=>patch({p:{classes:e.target.value}})}/></label>}
      {n.type==="Collection" && n.p.firstSlugs!==undefined && <label className="fr-field">Pinned slugs<input value={n.p.firstSlugs} onChange={e=>patch({p:{firstSlugs:e.target.value}})}/></label>}
      {n.type==="Collection" && <label className="fr-field">Pagination<select value={n.p.pagination||"pages"} onChange={e=>patch({p:{pagination:e.target.value}})}><option value="pages">Pages</option><option value="scroll">Infinite scroll</option></select></label>}
      <div className="fr-align">
        {[
          AlignHorizontalJustifyStart,
          AlignHorizontalJustifyCenter,
          AlignHorizontalJustifyEnd,
          AlignVerticalJustifyStart,
          AlignVerticalJustifyCenter,
          AlignVerticalJustifyEnd,
          StretchHorizontal,
          StretchVertical,
        ].map((Icon, i) => (
          <button
            key={i}
            title={
              [
                "Align left",
                "Center horizontally",
                "Align right",
                "Align top",
                "Center vertically",
                "Align bottom",
                "Fill width",
                "Fill height",
              ][i]
            }
            onClick={() => set(alignedStyle(s, display, i))}
          >
            <Icon />
          </button>
        ))}
      </div>
      </div>
      <details open={position!=="relative"}>
        <summary>Position</summary>
        {field("order","Order","0")}
        {field("position", "Type", "", ["relative", "absolute", "sticky", "fixed", "static"])}
        {position !== "relative" && (
          <>
            {(position==="fixed"||position==="absolute")&&<div className="fr-field"><span>Anchor</span><div className="site-anchor">
              {Array.from({length:9},(_,i)=>{
                const title=["Top","Middle","Bottom"][Math.floor(i/3)]+" "+["left","center","right"][i%3]
                return <button key={i} title={title} aria-label={title} aria-pressed={Object.entries(anchor(i)).every(([k,v])=>s[k]===v)} onClick={()=>set(anchor(i))}><i/></button>
              })}
            </div></div>}
            {field("left", "Left", "auto")}
            {field("top", "Top", "auto")}
            {field("right", "Right", "auto")}
            {field("bottom", "Bottom", "auto")}
            {field("zIndex", "Layer", "auto")}
          </>
        )}
      </details>
      <InspectorSize {...{s,set,fixed,toggleAspect}} local={n.styles[device]||{}}/>
      <details>
        <summary>Layout</summary>
        {field("aspectRatio", "Ratio", "16/9")}
        {field("display", "Display", "", Array.from(new Set([display, "flex", "block", "grid", "inline-block", "none"])))}
        {display === "flex" && field("flexDirection", "Direction", "", [
          "column",
          "row",
          "row-reverse",
          "column-reverse",
        ])}
        {(display === "grid" || display === "flex") && field("gap", "Gap", "16")}
        {display === "grid" && field("gridTemplateColumns", "Columns", "1fr 1fr")}
      </details>
      <details open className="ins-space-panel">
        <summary>Spacing</summary>
        <small>Padding is inside the layer. Margin is outside.</small>
        {["padding", "margin"].map(key => (
          <Spacing key={n.id + device + key} label={key === "padding" ? "Padding" : "Margin"}
            value={s[key]} local={n.styles[device]?.[key] !== undefined} update={v => set({ [key]: v })} />
        ))}
      </details>
      <details open>
        <summary>Styles</summary>
        <div className="fr-field">
          <span>Visible</span>
          <div className="fr-pill">
            {["Yes", "No"].map((v, i) => (
              <button
                key={v}
                aria-pressed={(s.visibility === "hidden") === !!i}
                className={(s.visibility === "hidden") === !!i ? "on" : ""}
                onClick={() => set({ visibility: i ? "hidden" : "visible" })}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="fr-field">
          <span>Opacity</span>
          <input
            aria-label="Opacity"
            type="number"
            step=".05"
            min="0"
            max="1"
            value={s.opacity ?? 1}
            onChange={(e) => set({ opacity: e.target.value })}
          />
          <input
            aria-label="Adjust opacity"
            className="studio-range"
            style={{ "--progress": Math.min(1, Math.max(0, Number(s.opacity ?? 1))) * 100 + "%" } as React.CSSProperties}
            type="range"
            min="0"
            max="1"
            step=".01"
            value={s.opacity ?? 1}
            onChange={(e) => set({ opacity: e.target.value })}
          />
        </div>
        {(n.p.text !== undefined ? ["background", "color"] : ["background"]).map((k, i) => (
          <div className="fr-field" key={k}>
            <span>{i ? "Text" : "Fill"}</span>
            <input
              type="color"
              aria-label={k + " picker"}
              value={hex(s[k])}
              onChange={(e) => set({ [k]: e.target.value })}
            />
            <input
              aria-label={k}
              placeholder="Add…"
              value={s[k] || ""}
              onChange={(e) => set({ [k]: e.target.value })}
            />
          </div>
        ))}
        {field("border", "Border", "1px solid #ddd")}
        {field("boxShadow", "Shadows", "0 4px 12px #0002")}
        <Spacing key={n.id + device} label="Radius" value={s.borderRadius}
          local={n.styles[device]?.borderRadius !== undefined} update={v => set({ borderRadius: v })} />
      </details>
      <details>
        <summary>Motion</summary>
        {prop("entrance", "Appear", ["None", ...entrances])}
        {prop("start", "Trigger", ["Load", "In view"])}
        {prop("hover", "Hover", ["None", "Lift", "Grow", "Dim", "Spin", "Tilt"])}
        {prop("duration", "Time (ms)", undefined, "400")}
        {prop("delay", "Delay (ms)", undefined, "0")}
        {prop("ease", "Curve", ["ease-out", "ease-in-out", "linear"])}
        {field("transition", "Transition")}
      </details>
    </div>
  )
}
