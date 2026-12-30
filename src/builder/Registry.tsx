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

export function DocumentationCode({
  code,
  code2,label2,code3,label3,
  label,
  siteId,
  editing,
}: {
  code: string
  code2?:string;label2?:string;code3?:string;label3?:string
  label: string
  siteId: string
  editing: boolean
}) {
  const [origin, update] = React.useState("API_ORIGIN")
  const [state, set] = React.useState("Copy")
  React.useEffect(() => update(window.location.origin), [])
  const [tab,choose]=React.useState(0)
  const samples=[[label||"Code",code],[label2||"JavaScript",code2],[label3||"Python",code3]].filter((s,i)=>!i||s[1])
  const current=samples[tab]?tab:0
  const source = (samples[current][1] || "").replaceAll("API_ORIGIN", origin).replaceAll("YOUR_SITE_ID", siteId)
  return (
    <figure className="md-doc-code">
      <figcaption>
        {samples.length===1?samples[0][0]:samples.map(([name],i)=><button type="button" key={i} className="sample-tab" disabled={editing} aria-pressed={i===current} onClick={()=>choose(i)}>{name}</button>)}
        <button
          type="button"
          disabled={editing}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(source)
              set("Copied")
            } catch {
              set("Select text manually")
            }
            setTimeout(() => set("Copy"), 1800)
          }}
        >
          {state}
        </button>
      </figcaption>
      <pre tabIndex={0}>
        <code>{source}</code>
      </pre>
    </figure>
  )
}
