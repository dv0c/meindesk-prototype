import React from "react"
export type ComponentRegistry = Record<string, React.ComponentType<Record<string, unknown>>>
export function Registered({
  registry,
  name,
  version,
  raw,
  editor,
  preview,
}: {
  registry?: ComponentRegistry
  name: string
  version: string
  raw: string
  editor?: boolean
  preview?: string
}) {
  const id = name + "@" + version
  let values: Record<string, unknown>
  try {
    values = JSON.parse(raw || "{}")
    if (!values || Array.isArray(values) || typeof values !== "object") throw Error()
  } catch {
    return editor ? <p>Check component properties. Enter a JSON object.</p> : null
  }
  const Component = registry && Object.hasOwn(registry, id) ? registry[id] : null
  if (Component) return <Component {...values} />
  if (editor && preview) {
    try {
      const url = new URL(preview)
      if (url.protocol === "https:" || (url.hostname === "localhost" && url.protocol === "http:")) {
        url.hash = encodeURIComponent(JSON.stringify({ id, values }))
        return (
          <iframe
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            title={id}
            src={url.href}
            style={{ width: "100%", height: "100%", minHeight: 180, border: 0 }}
          />
        )
      }
    } catch {}
  }
  return editor ? (
    <div style={{ padding: 24, border: "1px dashed currentColor" }}>
      {id} · Connect a preview in Developer Hub
    </div>
  ) : null
}
