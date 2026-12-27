import type { Dict } from "./model"

export const kinds = [
  "text",
  "email",
  "tel",
  "textarea",
  "select",
  "date",
  "number",
  "checkbox",
] as const
export type FormField = {
  id: string
  label: string
  kind: (typeof kinds)[number]
  required: boolean
  half?: boolean
  placeholder?: string
  choices?: string
}
export const fixedField = (id: string) => ["name", "email", "message"].includes(id)
export function formFields(p: Dict): FormField[] {
  const core: FormField[] = [
    { id: "name", label: "Name", kind: "text", required: true },
    { id: "email", label: "Email", kind: "email", required: true },
    { id: "message", label: p.messageLabel || "Message", kind: "textarea", required: true },
  ]
  if (p.formFields) {
    try {
      const input = JSON.parse(p.formFields)
      if (Array.isArray(input)) {
        const rows: FormField[] = []
        for (const f of input) {
          if (
            !f ||
            typeof f.id !== "string" ||
            !/^(name|email|message|extra|field_[\w-]{1,40})$/.test(f.id) ||
            rows.some((r) => r.id === f.id) ||
            !kinds.includes(f.kind) ||
            typeof f.label !== "string"
          )
            continue
          const base = core.find((c) => c.id === f.id)
          rows.push({
            ...f,
            choices: typeof f.choices === "string" ? f.choices : undefined,
            placeholder: typeof f.placeholder === "string" ? f.placeholder : undefined,
            kind: base?.kind || f.kind,
            required: !!base || !!f.required,
          })
        }
        if (rows.length <= 24 && core.every((c) => rows.some((f) => f.id === c.id))) return rows
      }
    } catch {}
  }
  if (p.extra) core.push({ id: "extra", label: p.extra, kind: "text", required: false })
  return core
}
export const choices = (f: FormField) =>
  (f.choices || "")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean)
export const minimum = (p: Dict) => Math.max(1, Math.min(4000, Math.floor(Number(p.minimum) || 1)))
export const fieldLimit = (f: FormField) =>
  f.id === "name"
    ? 100
    : f.id === "extra"
      ? 200
      : f.kind === "textarea"
        ? 4000
        : f.kind === "email"
          ? 254
          : 500
export function validateAnswers(p: Dict, input: Record<string, unknown>) {
  const answers: { label: string; value: string }[] = []
  for (const f of formFields(p)) {
    const raw = input[f.id]
    const value = typeof raw === "string" ? raw.trim() : ""
    if (!value && !f.required) continue
    if (
      !value ||
      value.length > fieldLimit(f) ||
      (f.id === "message" && value.length < minimum(p)) ||
      (f.kind === "select" && !choices(f).includes(value)) ||
      (f.kind === "checkbox" && value !== "yes") ||
      (f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
      (f.kind === "number" &&
        (!/^-?\d+(\.\d+)?$/.test(value) || !Number.isFinite(Number(value)))) ||
      (f.kind === "date" &&
        (!/^\d{4}-\d\d-\d\d$/.test(value) ||
          !Number.isFinite(Date.parse(value)) ||
          new Date(value).toISOString().slice(0, 10) !== value))
    )
      throw Error("Invalid field: " + f.label)
    if (!fixedField(f.id) && f.id !== "extra") answers.push({ label: f.label, value })
  }
  return answers
}
