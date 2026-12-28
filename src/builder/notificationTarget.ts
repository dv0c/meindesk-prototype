import { fieldsFor, partsFor, readOptions, type Rule } from "./shadcnOptions"
import type { Block } from "./model"

export function suggestedEvent(spec: ReturnType<typeof fieldsFor>) {
  return [
    "onCheckedChange",
    "onPressedChange",
    "onValueCommit",
    "onValueChange",
    "onOpenChange",
    "onComplete",
    "onSlideChange",
    "onClick",
    "onSelect",
    "onChange",
  ].find((k) => spec[k] === "event")
}
export function noticeTarget(block?: Block): {event:string; exists:boolean; patch:Record<string,string>} | undefined {
  if (!block) return
  const { p, type } = block
  if (type === "Button" || type === "Form") {
    const form = type === "Form"
    const field = form ? "successNotice" : "clickNotice"
    return {
      event: form ? "on success" : "on click",
      exists: !!p[field],
      patch: {
        [field]: JSON.stringify({
          target: form ? p.success || "Message received." : "Notification",
          tone: form ? "success" : "normal",
          duration: "4",
          position: "bottom-center",
        }),
      },
    }
  }
  if (
    type !== "Component" ||
    !p.component?.startsWith("shadcn/") ||
    p.component === "shadcn/sonner"
  )
    return
  const key = p.component.slice(7)
  const part = partsFor(key).find((part) => suggestedEvent(fieldsFor(part)))
  if (!part) return
  const event = suggestedEvent(fieldsFor(part))!
  const config = readOptions(p.uiConfig, key)
  const options = (config[part] ??= { props: {}, rules: [] })
  const exists = options.rules.some((rule) => rule.event === event && rule.action === "toast")
  const rule: Rule = {
    event,
    action: "toast",
    target: "Notification",
    duration: "4",
    position: "bottom-center",
  }
  if (!exists) options.rules.push(rule)
  return { event, exists, patch: { uiConfig: JSON.stringify(config) } }
}
