import {TrackingField} from "./TrackingField"
import { useState, type ReactNode } from "react"
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Monitor,
  Smartphone,
  GripVertical,
  Copy,
} from "lucide-react"
import { uid, type Dict } from "./model"
import { fixedField, formFields, kinds, type FormField } from "./formFields"
import { FontPicker } from "./FontPicker"
import { WorkspaceSelect } from "./WorkspaceSelect"
import "./form-designer.css"

export function FormStage({ children, title }: { children: ReactNode; title: string }) {
  const [mobile, resize] = useState(false)
  return (
    <div className="forms-stage">
      <header>
        <strong>{title}</strong>
        <button aria-label="Desktop preview" aria-pressed={!mobile} onClick={() => resize(false)}>
          <Monitor />
        </button>
        <button aria-label="Phone preview" aria-pressed={mobile} onClick={() => resize(true)}>
          <Smartphone />
        </button>
      </header>
      <article data-mobile={mobile}>{children}</article>
      <small>Live preview · Test submissions stay here</small>
    </div>
  )
}
export function FormDesigner({
  config: p,
  update,
  children,
}: {
  config: Dict
  update: (k: string, v: string) => void
  children: ReactNode
}) {
  const [tab, choose] = useState("Fields"),
    [selected, pick] = useState("name")
  const fields = formFields(p)
  const field = fields.find((f) => f.id === selected) || fields[0]
  const save = (rows: FormField[]) => update("formFields", JSON.stringify(rows))
  function edit(patch: Partial<FormField>) {
    save(fields.map((f) => (f === field ? { ...f, ...patch } : f)))
  }
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= fields.length || from === to) return
    const next = fields.slice()
    next.splice(to, 0, ...next.splice(from, 1))
    save(next)
  }
  function add(base?: FormField) {
    const next: FormField = {
      kind: "text",
      required: false,
      ...base,
      id: "field_" + uid(),
      label: base ? base.label + " copy" : "New field",
    }
    save([...fields, next])
    pick(next.id)
  }
  function input(k: string, label: string, hint: string) {
    return (
      <label>
        {label}
        <input placeholder={hint} value={p[k] || ""} onChange={(e) => update(k, e.target.value)} />
      </label>
    )
  }
  return (
    <div className="forms-panel">
      <nav>
        {["Fields", "Design", "Settings"].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => choose(t)}>
            {t}
          </button>
        ))}
      </nav>
      {tab === "Fields" ? (
        <>
          <header>
            <strong>Fields · {fields.length}</strong>
            <button disabled={fields.length >= 24} onClick={() => add()}>
              <Plus />
              Add field
            </button>
          </header>
          <div>
            {fields.map((f, i) => (
              <div
                key={f.id}
                className="forms-row"
                data-active={field.id === f.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("application/x-field", f.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  move(
                    fields.findIndex((r) => r.id === e.dataTransfer.getData("application/x-field")),
                    i,
                  )
                }}
              >
                <button onClick={() => pick(f.id)}>
                  <GripVertical />
                  <span>
                    {f.label || f.kind}
                    {f.required ? " *" : ""}
                  </span>
                </button>
                <button
                  aria-label={"Move up " + f.label}
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  <ChevronUp />
                </button>
                <button
                  aria-label={"Move down " + f.label}
                  disabled={i === fields.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ChevronDown />
                </button>
              </div>
            ))}
          </div>
          <label>
            Label
            <input value={field.label} onChange={(e) => edit({ label: e.target.value })} />
          </label>
          {fixedField(field.id) ? (
            <small>Required · {field.kind}</small>
          ) : (
            <>
              <WorkspaceSelect
                label="Field type"
                value={field.kind}
                options={Object.fromEntries(kinds.map((k) => [k, k]))}
                change={(kind) =>
                  edit({
                    kind: kind as FormField["kind"],
                    choices: field.choices ?? "Option 1\nOption 2",
                  })
                }
              />
              <label className="forms-toggle">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) => edit({ required: e.target.checked })}
                />
                Required
              </label>
            </>
          )}
          {field.kind === "select" && (
            <label>
              Options · one per line
              <textarea
                rows={4}
                value={field.choices || ""}
                onChange={(e) => edit({ choices: e.target.value })}
              />
            </label>
          )}
          {!["date", "checkbox"].includes(field.kind) && (
            <label>
              Placeholder
              <input
                value={field.placeholder || ""}
                onChange={(e) => edit({ placeholder: e.target.value })}
              />
            </label>
          )}
          {field.id === "message" && (
            <label>
              Minimum characters
              <input
                type="number"
                min={1}
                max={4000}
                value={p.minimum || ""}
                placeholder="1"
                onChange={(e) => update("minimum", e.target.value)}
              />
            </label>
          )}
          <nav>
            {["Full width", "Half width"].map((l, i) => (
              <button
                key={l}
                aria-pressed={!!field.half === !!i}
                onClick={() => edit({ half: !!i })}
              >
                {l}
              </button>
            ))}
          </nav>
          <header>
            <button disabled={fields.length >= 24} onClick={() => add(field)}>
              <Copy />
              Duplicate
            </button>
            {!fixedField(field.id) && (
              <button
                onClick={() => {
                  save(fields.filter((f) => f !== field))
                  pick("name")
                }}
              >
                <Trash2 />
                Remove
              </button>
            )}
          </header>
        </>
      ) : tab === "Design" ? (
        <>
          <strong>Form appearance</strong>
          <FontPicker value={p.formFont} set={(v) => update("formFont", v)} />
          <label>
            Button color
            <input
              type="color"
              value={p.formAccent || "#24242b"}
              onChange={(e) => update("formAccent", e.target.value)}
            />
          </label>
          <label>
            Corner radius · {p.formRadius || 8}px
            <input
              type="range"
              min="0"
              max="32"
              value={p.formRadius || 8}
              onChange={(e) => update("formRadius", e.target.value)}
            />
          </label>
          <button onClick={() => update("formAccent", "")}>Use website color</button>
        </>
      ) : (
        <>
          {input("text", "Submit button", "Send message")}
          <TrackingField form value={p.trackingId} set={v=>update("trackingId",v)}/>
          {input("success", "Success message", "Message received.")}
          {input("failure", "Error message", "Could not send. Please try again.")}
        </>
      )}
      <footer>{children}</footer>
    </div>
  )
}
