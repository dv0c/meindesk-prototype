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
function Spacing({
  label,
  value,
  update,
}: {
  label: string
  value: string
  update: (v: string) => void
}) {
  const radius = label === "Radius"
  const [separate, split] = useState(() => radius && /^\d+(?:\.\d+)?(?:px|%)?\s+\d/.test(value || ""))
  const unit = value?.endsWith("%") ? "%" : "px"
  const amount = parseFloat(value) || 0
  const maximum = Math.max(unit === "%" ? 50 : 64, Math.ceil(amount))
  const values = (value || "0").trim().split(/\s+/)
  const [a, b = a, c = a, d = b] = values
  const sides = [a, b, c, d]
  const names =
    label === "Padding"
      ? ["Top", "Right", "Bottom", "Left"]
      : ["Top left", "Top right", "Bottom right", "Bottom left"]
  return (
    <>
      <div className="fr-field">
        <span>{label}</span>
        <input
          aria-label={label}
          value={value || ""}
          placeholder="0"
          onChange={(e) => update(e.target.value)}
        />
        <div className="fr-pill">
          <button
            aria-label={"Uniform " + label}
            className={!separate ? "on" : ""}
            onClick={() => {
              if (separate) update(a)
              split(false)
            }}
          >
            <Square />
          </button>
          <button
            aria-label={"Separate " + label}
            className={separate ? "on" : ""}
            onClick={() => split(true)}
          >
            <Scan />
          </button>
        </div>
      </div>
      {radius && !separate && (!value || /^\d+(?:\.\d+)?(?:px|%)?$/.test(value)) && (
        <div className="fr-field">
          <span aria-hidden="true" />
          <input
            className="studio-range"
            aria-label="Corner radius"
            aria-valuetext={amount + unit}
            type="range"
            min={0}
            max={maximum}
            value={amount}
            style={{ "--progress": (amount / maximum) * 100 + "%" } as React.CSSProperties}
            onChange={(e) => update(e.target.value + unit)}
          />
        </div>
      )}
      {separate &&
        sides.map((v, i) => (
          <label className="fr-field" key={names[i]}>
            <span>{names[i]}</span>
            <input
              aria-label={label + " " + names[i]}
              value={v.replace(/px$/, "")}
              onChange={(e) => {
                sides[i] = e.target.value || "0"
                update(sides.map((x) => (/^-?\d+(?:\.\d+)?$/.test(x) ? x + "px" : x)).join(" "))
              }}
            />
          </label>
        ))}
    </>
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
            <option key={v}>{v}</option>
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
  const align = ["flex-start", "center", "flex-end"]
  const direction = s.flexDirection || "column"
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
      {field("order","Order","0")}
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
            onClick={() => {
              if (i >= 6) return set({ [i === 6 ? "width" : "height"]: "100%" })
              const x = i < 3,
                v = align[i % 3]
              if (position === "absolute")
                return set({
                  [x ? "left" : "top"]: ["0", "50%", "auto"][i % 3],
                  [x ? "right" : "bottom"]: i % 3 === 2 ? "0" : "auto",
                  transform: i % 3 === 1 ? "translate" + (x ? "X" : "Y") + "(-50%)" : "none",
                })
              set({
                display: "flex",
                [x === direction.startsWith("column") ? "alignItems" : "justifyContent"]: v,
                flexDirection: direction,
                ...(x ? { textAlign: ["left", "center", "right"][i] } : {}),
              })
            }}
          >
            <Icon />
          </button>
        ))}
      </div>
      <details open={position!=="relative"}>
        <summary>Position</summary>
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
        {field("display", "Display", "", [
          n.type === "Grid" ? "grid" : "flex",
          "block",
          n.type === "Grid" ? "flex" : "grid",
          "inline-block",
          "none",
        ])}
        {field("flexDirection", "Direction", "", [
          "column",
          "row",
          "row-reverse",
          "column-reverse",
        ])}
        {field("gap", "Gap", "16")}
        {field("gridTemplateColumns", "Columns", "1fr 1fr")}
        {field("margin", "Margin")}
      </details>
      <details open>
        <summary>Styles</summary>
        <div className="fr-field">
          <span>Visible</span>
          <div className="fr-pill">
            {["Yes", "No"].map((v, i) => (
              <button
                key={v}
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
        {field("border", "Border", "Add…")}
        {field("boxShadow", "Shadows")}
        {[
          ["borderRadius", "Radius"],
          ["padding", "Padding"],
        ].map(([key, title]) => (
          <Spacing
            key={n.id + device + key}
            label={title}
            value={s[key]}
            update={(v) => set({ [key]: v })}
          />
        ))}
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
