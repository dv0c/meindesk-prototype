import { useState } from "react"
import { Monitor, Tablet, Smartphone } from "lucide-react"
import { devices, pathOf, type Block, type Doc, type Library, type Patch, walk } from "./model"
import { iconFamilies, glyphs, VectorIcon } from "./VectorIcon"
import { canShare, isBox, isGlobal } from "./siteLayers"
import { BuilderSelect } from "./BuilderSelect"
import "./site-layer-controls.css"

type Props = { n: Block; patch: (delta: Patch) => void }
export function LayerOptions({ n, patch, docs, d }: { n: Block; docs: Library; d: Doc } & Props) {
  const p = n.p
  const hidden = p.hiddenDevices?.split(" ") || []
  const pages = Object.values(docs).filter((x) => pathOf(x, docs))
  const targets = p.globalPages?.split(" ").filter(Boolean) || []
  const unlinked = n.children.filter((b) => isBox(b) && !docs[b.p.link] && !b.p.href)
  const share =
    canShare(d) &&
    walk(d.nodes).some((x) => x.id === n.id) &&
    !walk(d.nodes).some((x) => isGlobal(x) && walk(x.children).some((c) => c.id === n.id))
  function toggle(key: string) {
    patch({ p: { [key]: p[key] === "yes" ? "" : "yes" } })
  }
  return (
    <details className="ms-section site-tools" open={isGlobal(n)}>
      <summary>Visibility & placement</summary>
      <div className="site-devices">
        {devices.map((device, i) => {
          const Icon = [Monitor, Tablet, Smartphone][i]
          return (
            <button
              key={device}
              title={"Show on " + device}
              aria-pressed={!hidden.includes(device)}
              onClick={() =>
                patch({
                  p: {
                    hiddenDevices: devices
                      .filter((x) => (x === device ? !hidden.includes(x) : hidden.includes(x)))
                      .join(" "),
                  },
                })
              }
            >
              <Icon />
              {device}
            </button>
          )
        })}
      </div>
      {share && (
        <>
          <label>
            Show on
            <BuilderSelect
              aria-label="Show on"
              value={p.globalScope || "local"}
              onChange={(e) =>
                patch({ p: { globalScope: e.target.value, globalPages: p.globalPages ?? d.id } })
              }
            >
              <option value="local">{d.kind === "widget" ? "Inside shared layout" : "This page"}</option>
              <option value="all">All pages</option>
              <option value="selected">Selected pages</option>
            </BuilderSelect>
          </label>
          {p.globalScope === "selected" && (
            <div className="site-targets">
              {pages.map((x) => (
                <label key={x.id}>
                  <input
                    type="checkbox"
                    checked={targets.includes(x.id)}
                    onChange={() =>
                      patch({
                        p: {
                          globalPages: (targets.includes(x.id)
                            ? targets.filter((t) => t !== x.id)
                            : [...targets, x.id]
                          ).join(" "),
                        },
                      })
                    }
                  />
                  {x.title}
                </label>
              ))}
            </div>
          )}
          {isGlobal(n) && (
            <small>
              Shared from {d.title}. Edit here to update every placement. Publish this document to apply
              changes.
            </small>
          )}
        </>
      )}
      {p.navigationLabel && unlinked.length > 0 && (
        <small>
          Missing links for {unlinked.map((b) => b.name).join(", ")}. Select each Stack and choose
          Content → Page link.
        </small>
      )}
      {isBox(n) && (
        <label>
          Navigation label
          <input
            placeholder="Optional"
            value={p.navigationLabel || ""}
            onChange={(e) => patch({ p: { navigationLabel: e.target.value } })}
          />
        </label>
      )}
      {Object.entries({
        persistent: "Keep during transitions",
        safeArea: "Bottom safe area",
        reserveBottom: "Reserve space below content",
      }).map(([key, title]) => (
        <label key={key}>
          <input type="checkbox" checked={p[key] === "yes"} onChange={() => toggle(key)} />
          {title}
        </label>
      ))}
    </details>
  )
}
export function IconPicker({ n, patch }: Props) {
  const [query, filter] = useState("")
  const [error, warn] = useState("")
  const p = n.p
  async function upload(file: File) {
    try {
      if (file.size > 65536) throw Error()
      const root = new DOMParser().parseFromString(await file.text(), "image/svg+xml").documentElement
      if (
        root.localName !== "svg" ||
        root.namespaceURI !== "http://www.w3.org/2000/svg" ||
        root.querySelector("script,foreignObject,iframe,object,embed,image,use,style,animate,set")
      )
        throw Error()
      for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
        for (const a of Array.from(el.attributes))
          if (/^on|href|style/i.test(a.name) || /url\((?!#)/i.test(a.value)) el.removeAttribute(a.name)
      }
      patch({ p: { icon: "Custom", iconSVG: new XMLSerializer().serializeToString(root) } })
      warn("")
    } catch {
      warn("Use a standalone SVG with paths, up to 64 KB.")
    }
  }
  return (
    <section className="ms-section site-tools">
      <strong>SVG icon</strong>
      <BuilderSelect
        aria-label="Icon family"
        value={p.iconSet}
        onChange={(e) => patch({ p: { iconSet: e.target.value } })}
      >
        {iconFamilies.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </BuilderSelect>
      <input
        aria-label="Search icons"
        placeholder="Search icons"
        value={query}
        onChange={(e) => filter(e.target.value)}
      />
      <div className="site-icons">
        {glyphs
          .filter((x) => x.toLowerCase().includes(query.toLowerCase()))
          .map((icon) => (
            <button
              key={icon}
              title={icon}
              aria-pressed={p.icon === icon}
              onClick={() => patch({ p: { icon, iconSVG: "" } })}
            >
              <VectorIcon p={{ icon, iconSet: p.iconSet }} />
            </button>
          ))}
      </div>
      <label>
        Import SVG
        <input
          type="file"
          accept=".svg,image/svg+xml"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void upload(file)
            e.target.value = ""
          }}
        />
      </label>
      {error && <small role="alert">{error}</small>}
    </section>
  )
}
export function ActiveLink({ n, patch }: Props) {
  const p = n.p
  return (
    <div className="site-tools">
      <strong>Current page</strong>
      {["activeColor", "activeBackground"].map((key, i) => (
        <label key={key}>
          {i ? "Background" : "Text & icon"}
          <input
            type="color"
            value={p[key] || "#ff8143"}
            onChange={(e) => patch({ p: { [key]: e.target.value } })}
          />
          <button onClick={() => patch({ p: { [key]: "" } })}>Reset</button>
        </label>
      ))}
      <BuilderSelect
        aria-label="Active link effect"
        value={p.activeMotion || "None"}
        onChange={(e) => patch({ p: { activeMotion: e.target.value } })}
      >
        {["None", "Lift", "Underline", "Dot"].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </BuilderSelect>
    </div>
  )
}
