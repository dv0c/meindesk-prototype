import { useState } from "react"
import type { Doc } from "./model"
const empty = { name: "", placement: "End of <body>", page: "", code: "" }
export function readScripts(raw: string) {
  try {
    const list = JSON.parse(raw)
    if (Array.isArray(list))
      return list.filter(
        (v): v is typeof empty =>
          v && Object.keys(empty).every((key) => typeof v[key] === "string"),
      )
  } catch {}
  return []
}
export function ExportScripts({
  pages,
  value,
  save,
}: {
  pages: Doc[]
  value: string
  save: (v: string) => void
}) {
  const scripts = readScripts(value)
  const [index, edit] = useState(-1)
  function open(i: number) {
    edit(i)
  }
  if (index >= 0) {
    const item = scripts[index] || empty
    return (
      <form
        className="pp-script"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          scripts[index] = { ...item, ...Object.fromEntries(form.entries()) }
          save(JSON.stringify(scripts))
          edit(-1)
        }}
      >
        <h2>{scripts[index] ? "Edit" : "Add"} script</h2>
        <section className="pp-grid">
          <label>
            Name
            <input name="name" required placeholder="Script" defaultValue={item.name} />
          </label>
          <label>
            Placement
            <select name="placement" defaultValue={item.placement}>
              {["Start of <head>", "End of <head>", "Start of <body>", "End of <body>"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Page
            <select name="page" defaultValue={item.page}>
              <option value="">All</option>
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Run
            <select disabled>
              <option>Once per page load</option>
            </select>
          </label>
          <label className="pp-wide">
            Code
            <textarea
              required
              name="code"
              rows={14}
              placeholder="<script>…</script>"
              defaultValue={item.code}
            />
          </label>
          <div className="pp-row pp-wide">
            <button type="button" onClick={() => edit(-1)}>
              Cancel
            </button>
            <button className="pp-primary">{scripts[index] ? "Save" : "Add"}</button>
          </div>
        </section>
      </form>
    )
  }
  return (
    <div className={scripts.length ? "" : "pp-empty"}>
      Custom code<p>Scripts run only in HTML exports when you opt in. Never include secrets.</p>
      {scripts.map((s, i) => (
        <div key={i} className="pp-row">
          <button onClick={() => open(i)}>{s.name}</button>
          <button onClick={() => save(JSON.stringify(scripts.filter((_, k) => k !== i)))}>
            Remove
          </button>
        </div>
      ))}
      <button onClick={() => open(scripts.length)}>Add script</button>
    </div>
  )
}
