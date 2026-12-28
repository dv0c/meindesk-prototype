import { suggestedEvent } from "./notificationTarget"
import { NotificationFields } from "./NotificationFields"
import React, { useState } from "react"
import { ChevronDown, Plus, X, ArrowUp } from "lucide-react"
import { BuilderSelect } from "./BuilderSelect"
import { actions, fieldsFor, partsFor, readOptions, type Options, type Rule } from "./shadcnOptions"
import type { Dict } from "./model"
import "./shadcn-inspector.css"

function Choice({
  label,
  value,
  options,
  change,
}: {
  label: string
  value: string
  options: Dict
  change: (v: string) => void
}) {
  return (
    <BuilderSelect aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
      {Object.entries(options).map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </BuilderSelect>
  )
}
const choices = (list: string[]) => Object.fromEntries(list.map((x) => [x, x]))
const priority = [
  "disabled",
  "required",
  "name",
  "placeholder",
  "type",
  "variant",
  "size",
  "min",
  "max",
  "step",
  "defaultValue",
  "defaultOpen",
  "orientation",
  "side",
  "align",
  "className",
  "id",
  "aria-label",
  "onValueChange",
  "onCheckedChange",
  "onOpenChange",
  "onSelect",
  "onChange",
  "onClick",
  "onComplete",
  "onSlideChange",
  "onValueCommit",
  "onPressedChange",
  "onFocus",
  "onBlur",
  "onKeyDown",
]
function order(k: string) {
  const i = priority.indexOf(k)
  return i < 0 ? 100 : i
}
const examples: Dict = {
  custom: "cart.add",
  toast: "Selected {value}",
  navigate: "/pricing",
  focus: "email",
  toggle: "details",
  scroll: "features",
  copy: "{value}",
}
const repeat = new Set(
  "AccordionItem AccordionTrigger AccordionContent RadioGroupItem ToggleGroupItem TabsTrigger TabsContent SelectItem CarouselItem TableRow DropdownMenuItem ContextMenuItem MenubarItem NavigationMenuItem NavigationMenuLink CommandItem SidebarMenuItem PaginationItem PaginationLink BreadcrumbItem button".split(
    " ",
  ),
)

export function ShadcnInspector({
  p,
  save,
  openNotice,
}: {
  openNotice?: boolean
  p: Dict
  save: (raw: string) => void
}) {
  const key = p.component.slice(7)
  const parts = partsFor(key).filter(
    (x) => Object.keys(fieldsFor(x)).length && (x !== "a" || p.link) &&
      !(key==="card" && p.panelMode==="layers" && ["CardTitle","CardDescription"].includes(x)),
  )
  const initialPart = parts.find((x) => suggestedEvent(fieldsFor(x))) || parts[0]
  const [part, pick] = useState(openNotice ? initialPart : parts[0])
  const [index, at] = useState("")
  const [search, filter] = useState("")
  const [events, tab] = useState(!!openNotice)
  const [adding, add] = useState(false)
  const config = readOptions(p.uiConfig, key)
  const name = parts.includes(part) ? part : parts[0]
  if (!name) return null
  const entries = (p.items || "").split("\n").filter((x) => x.trim())
  const repeated =
    repeat.has(name) ||
    (key === "button-group" && name === "Button") ||
    (key === "carousel" && name === "Card") ||
    (key === "radio-group" && name === "Label")
  const path = name + (repeated && index !== "" && entries[+index] ? ":" + index : "")
  const current = config[path] || { props: {}, rules: [] }
  const { props, rules } = current
  const spec = fieldsFor(name)
  const commit = (next: Options) => {
    if (!Object.keys(next.props).length && !next.rules.length && !next.binding) delete config[path]
    else config[path] = next
    save(Object.keys(config).length ? JSON.stringify(config) : "")
  }
  function set(k: string, v?: string) {
    const next = { ...props }
    if (v === undefined) delete next[k]
    else next[k] = v
    commit({ ...current, props: next })
  }
  function edit(i: number, patch: Partial<Rule>) {
    commit({ ...current, rules: rules.map((r, j) => (i === j ? { ...r, ...patch } : r)) })
  }
  const available = Object.keys(spec)
    .filter(
      (k) =>
        (spec[k] === "event") === events &&
        (events || !Object.hasOwn(props, k)) &&
        k.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => order(a) - order(b) || a.localeCompare(b))
  function insert(k: string) {
    const type = spec[k]
    if (type === "event")
      commit({ ...current, rules: [...rules, { event: k, action: "custom", target: "" }] })
    else set(k, Array.isArray(type) ? type[0] : type === "boolean" ? "true" : "")
    filter("")
    add(false)
  }
  const suggested = suggestedEvent(spec)
  const panel = React.useRef<HTMLDetailsElement>(null)
  const total = Object.values(config).reduce(
    (n, c) => n + c.rules.length + Object.keys(c.props).length + Number(!!c.binding),
    0,
  )
  return (
    <>
      {suggested && key !== "sonner" && (
        <div className="sc-options">
          <button
            type="button"
            className="sc-add-option"
            onClick={() => {
              if (!rules.some((r) => r.action === "toast" && r.event === suggested))
                commit({
                  ...current,
                  rules: [
                    ...rules,
                    {
                      event: suggested,
                      action: "toast",
                      target: "Notification",
                      duration: "4",
                      position: "bottom-center",
                    },
                  ],
                })
              tab(true)
              add(false)
              filter("")
              if (panel.current) panel.current.open = true
            }}
          >
            {rules.some((r) => r.action === "toast" && r.event === suggested) ? "Edit" : "+"} Sonner
            · {suggested}
          </button>
        </div>
      )}
      <details ref={panel} open={openNotice || undefined} className="sc-options">
        <summary>
          <ChevronDown size={14} />
          Advanced & events <small>{total || ""}</small>
        </summary>
        <div className="sc-config">
          <small>Component part</small>
          <Choice
            label="Component part"
            value={name}
            change={(x) => {
              pick(x)
              at("")
              filter("")
              add(false)
            }}
            options={Object.fromEntries(
              parts.map((x) => [
                x,
                x + (Object.keys(config).some((k) => k.split(":")[0] === x) ? " •" : ""),
              ]),
            )}
          />
          {repeated && entries.length > 0 && (
            <Choice
              label="Apply to item"
              value={index}
              change={at}
              options={{
                "": "All items",
                ...Object.fromEntries(entries.map((x, i) => [i, i + 1 + " · " + x.split("|")[0]])),
              }}
            />
          )}
          <div className="sc-mode">
            {["Properties", "Events"].map((x, i) => (
              <button
                type="button"
                key={x}
                aria-pressed={events === !!i}
                onClick={() => {
                  tab(!!i)
                  filter("")
                  add(false)
                }}
              >
                {x} {i ? rules.length : Object.keys(props).length}
              </button>
            ))}
          </div>
          {!events &&
            Object.entries(props).map(([k, v]) => {
              const t = spec[k]
              return (
                <div key={k} className="sc-setting">
                  <div>
                    <code>{k}</code>
                    <button type="button" aria-label={"Reset " + k} onClick={() => set(k)}>
                      <X />
                    </button>
                  </div>
                  {Array.isArray(t) || t === "boolean" ? (
                    <Choice
                      label={k}
                      options={choices(Array.isArray(t) ? t : ["true", "false"])}
                      value={v}
                      change={(x) => set(k, x)}
                    />
                  ) : (
                    <input
                      aria-label={k}
                      type={t === "number" ? "number" : t === "date" ? "date" : "text"}
                      value={v}
                      placeholder={
                        k === "snapPoints"
                          ? "0.25, 0.5, 1"
                          : k === "defaultValue" && entries.length
                            ? "Item index, starting at 0"
                            : k
                      }
                      onChange={(e) => set(k, e.target.value)}
                    />
                  )}
                </div>
              )
            })}
          {!events && (
            <details>
              <summary>React props binding</summary>
              <small>
                Use a key from uiBindings in your React renderer for controlled values, callbacks or
                custom objects.
              </small>
              <input
                aria-label="React props binding"
                value={current.binding || ""}
                placeholder="e.g. checkout.quantity"
                onChange={(e) => commit({ ...current, binding: e.target.value })}
              />
            </details>
          )}
          {events &&
            rules.map((r, i) => (
              <div className="sc-setting" key={i}>
                <div>
                  <code>{r.event}</code>
                  {i > 0 && (
                    <button
                      type="button"
                      aria-label="Move action up"
                      onClick={() => {
                        const next = [...rules]
                        next.splice(i - 1, 0, ...next.splice(i, 1))
                        commit({ ...current, rules: next })
                      }}
                    >
                      <ArrowUp />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={"Remove " + r.event}
                    onClick={() => commit({ ...current, rules: rules.filter((_, j) => j !== i) })}
                  >
                    <X />
                  </button>
                </div>
                <Choice
                  label="Action"
                  options={actions}
                  value={r.action}
                  change={(action) =>
                    edit(i, {
                      action,
                      target: "",
                      ...(action === "toast" ? { duration: "4", position: "bottom-center" } : {}),
                    })
                  }
                />
                {r.action === "toast" && (
                  <NotificationFields notice={r} change={(notice) => edit(i, notice)} />
                )}
                {r.action !== "toast" && r.action !== "cancel" && (
                  <input
                    aria-label={r.action === "custom" ? "Handler name" : "Action value"}
                    placeholder={examples[r.action]}
                    value={r.target}
                    onChange={(e) => edit(i, { target: e.target.value })}
                  />
                )}
                {r.action === "custom" && (
                  <small>Use this name in uiHandlers or listen for prototype:ui.</small>
                )}
                {r.action !== "custom" && r.action !== "cancel" && (
                  <small>
                    Use {"{value}"} or {"{index}"} for dynamic text.
                  </small>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={!!r.prevent}
                    onChange={(e) => edit(i, { prevent: e.target.checked })}
                  />
                  Prevent default
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={!!r.stop}
                    onChange={(e) => edit(i, { stop: e.target.checked })}
                  />
                  Stop propagation
                </label>
              </div>
            ))}
          <button
            type="button"
            className="sc-add-option"
            onClick={() => {
              add(!adding)
              filter("")
            }}
          >
            {adding ? <X /> : <Plus />}
            {adding ? "Close" : events ? "Add event" : "Add property"}
          </button>
          {adding && (
            <>
              <input
                autoFocus
                aria-label="Filter options"
                placeholder={events ? "Find an event…" : "Find a property…"}
                value={search}
                onChange={(e) => filter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && available.length) {
                    e.preventDefault()
                    insert(available[0])
                  }
                }}
              />
              <div className="sc-picks">
                {available.map((k) => (
                  <button type="button" key={k} onClick={() => insert(k)}>
                    {k}
                  </button>
                ))}
                {!available.length && (
                  <small>No matches for this part. Try a different component part.</small>
                )}
              </div>
            </>
          )}
        </div>
      </details>
    </>
  )
}
