import { notify } from "./notifications"
import { toast } from "sonner"
import { safeURL } from "./model"
import type { Rule } from "./shadcnOptions"

export type UIEventDetail = {
  name: string
  layerId: string
  component: string
  part: string
  index: number
  event: string
  value: unknown
}
export type UIBindings = Record<
  string,
  (
    source: Pick<UIEventDetail, "component" | "layerId" | "part" | "index">,
  ) => Record<string, unknown>
>
export type UIHandlers = Record<string, (detail: UIEventDetail, ...args: unknown[]) => void>
export function runRules(
  rules: Rule[],
  source: Omit<UIEventDetail, "name" | "value">,
  args: unknown[],
  handlers?: UIHandlers,
) {
  const first = args[0] as {
    preventDefault?: () => void
    stopPropagation?: () => void
    target?: { value?: unknown; checked?: boolean; type?: string }
  } | null
  const target = first?.target
  const value = target
    ? target.type === "checkbox"
      ? target.checked
      : (target.value ?? "")
    : args[0]
  let stringValue = ""
  try {
    stringValue = typeof value === "object" ? JSON.stringify(value) : String(value ?? "")
  } catch {
    /* Circular library payloads still reach React handlers. */
  }
  let prevented = false
  for (const rule of rules) {
    if (rule.prevent || rule.action === "cancel") {
      first?.preventDefault?.()
      prevented = true
    }
    if (rule.stop) first?.stopPropagation?.()
    const expand = (s: string) =>
      s.replaceAll("{value}", () => stringValue).replaceAll("{index}", () => String(source.index))
    const text = expand(rule.target)
    if (rule.action === "custom") {
      if (!rule.target.trim()) continue
      const detail = { ...source, name: rule.target.trim(), value }
      if (handlers && Object.hasOwn(handlers, detail.name)) handlers[detail.name](detail, ...args)
      if (
        typeof window !== "undefined" &&
        !window.dispatchEvent(new CustomEvent("prototype:ui", { detail, cancelable: true }))
      ) {
        first?.preventDefault?.()
        prevented = true
      }
    } else if (rule.action === "toast") notify(rule, expand)
    else if (rule.action === "navigate" && safeURL(text)) window.location.assign(text)
    else if (rule.action === "copy")
      void navigator.clipboard?.writeText(text).catch(() => toast.error("Copy failed"))
    else if (text) {
      const el = document.getElementById(text.replace(/^#/, ""))
      if (!el || !el.closest(".md-site")) continue
      if (rule.action === "scroll") el.scrollIntoView({ behavior: "smooth" })
      if (rule.action === "focus") el.focus()
      if (rule.action === "toggle") el.hidden = !el.hidden
    }
  }
  return prevented
}
