import { testableLayers, copy, find, layerPairs, uid, type Doc, type Block } from "./model"

export function LayerTest({
  page,
  widget,
  layer,
  update,
  choose,
  setup,
}: {
  page: Doc
  widget?: Doc
  layer: Block
  update: (fn: (page: Doc) => void) => void
  choose: (id: string, active: string) => void
  setup: (token: string) => void
}) {
  if (page.kind !== "page" || !find(page.nodes, layer.id)) return null
  const pairs = layerPairs(page)
  const pair = pairs.find(({ a, b }) => find([a, b], layer.id))
  const editingB = pair && !!find([pair.b], layer.id)
  if (
    !pair &&
    (!testableLayers.includes(layer.type) || pairs.some(({ a }) => find([layer], a.id)))
  )
    return null
  function create() {
    const b = copy([layer])[0]
    b.p.abOriginal = layer.id
    if (layer.type === "Widget" && widget?.data.variants === "yes") {
      const current = layer.p.variant || widget.nodes[0]?.id
      const next = widget.nodes.find(n => n.id !== current)
      if (next) b.p.variant = next.id
    }
    update((d) => {
      const a = find(d.nodes, layer.id)!
      if (a.type === "Button") {
        a.p.trackingId ||= "button-" + uid()
        b.p.trackingId = a.p.trackingId
      }
      d.nodes.push(b)
    })
    choose(b.id, b.id)
  }
  return (
    <section className="ms-section" style={{ display: "grid", gap: 8, padding: 12 }}>
      <strong>A/B test{pair ? " · " + pair.a.name : ""}</strong>
      {pair ? (
        <>
          <div style={{ display: "flex", gap: 4 }}>
            {[pair.a, pair.b].map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={!!editingB === !!i}
                style={{
                  flex: 1,
                  borderRadius: 6,
                  padding: 6,
                  background: !!editingB === !!i ? "#ff7900" : "#292929",
                  color: "white",
                }}
                onClick={() => choose(item.id, i ? item.id : "")}
              >
                {i ? "B · Variant" : "A · Original"}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setup("layer:" + pair.b.id)}>
            Set up A/B test
          </button>
        </>
      ) : (
        <button type="button" onClick={create}>
          Create variant B
        </button>
      )}
    </section>
  )
}
