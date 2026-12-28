import { useState } from "react"
import { canTrigger, overlayEvent } from "./overlayLinks"
import { layout, walk, type Block, type Doc, type Library } from "./model"
import { BuilderSelect } from "./BuilderSelect"

export function OverlayInspector({
  block,
  page,
  docs,
  save,
}: {
  block: Block
  page: Doc
  docs: Library
  save: (id: string) => void
}) {
  const [query, filter] = useState("")
  const event = overlayEvent(block)
  if (!event) return null
  const nodes = walk(layout(page, docs))
  const target = block.p.triggerLayer
  const builtin = target === undefined || target === "@builtin"
  const describe = (b: Block) =>
    [b.name, b.p.text || b.p.label || b.p.alt, b.p.anchor && "#" + b.p.anchor]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 68)
  const candidates = nodes.filter((b) => canTrigger(nodes, block, b))
  const current = candidates.find((b) => b.id === target)
  const label = (b: Block) => describe(b) + " · " + (nodes.indexOf(b) + 1)
  return (
    <div className="sc-options">
      <div className="sc-config">
        <strong>Trigger · {event}</strong>
        <input
          type="search"
          aria-label="Find trigger layer"
          placeholder="Find a layer by name or text"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
        <BuilderSelect
          aria-label="Trigger layer"
          value={builtin ? "@builtin" : target || ""}
          onChange={(e) => {
            save(e.target.value)
            filter("")
          }}
        >
          <option value="">Choose a layer…</option>
          <option value="@builtin">Built-in trigger</option>
          {target && !builtin && !current && (
            <option value={target}>Missing or unavailable layer</option>
          )}
          {candidates
            .filter(
              (b) =>
                b === current || describe(b).toLowerCase().includes(query.trim().toLowerCase()),
            )
            .map((b) => (
              <option key={b.id} value={b.id}>
                {label(b)}
              </option>
            ))}
        </BuilderSelect>
        <small>
          {builtin
            ? "Uses its own inline control."
            : current
              ? "Uses this layer in Preview and on the published page. Edit the overlay in Layers."
              : "Select a trigger to activate this overlay. It takes no space on the page."}
        </small>
        {current && event === "Click" && (current.p.href || current.p.link) && (
          <small>The overlay replaces navigation on this layer.</small>
        )}
      </div>
    </div>
  )
}
