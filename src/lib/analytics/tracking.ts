export const cleanTrackingId = (value: string) =>
  value
    .normalize("NFC")
    .replace(/\s+/gu, "-")
    .replace(/[^\p{L}\p{N}_.-]/gu, "")
    .slice(0, 64)

export function trackingGoal(kind: string, id: unknown) {
  if (typeof id !== "string" || !id || id !== cleanTrackingId(id)) return ""
  if (kind === "Button") return "button:" + id
  if (kind === "Form") return "form:" + id
  return ""
}

export function isTrackingGoal(value: string) {
  const [kind, id] = value.split(":")
  return !!id && trackingGoal(kind === "button" ? "Button" : "Form", id) === value
}

export function eventGoal(eventType: string, metadata: unknown) {
  const id = (metadata as { trackingId?: unknown } | null)?.trackingId
  if (eventType === "form_submit") return trackingGoal("Form", id)
  return ["click", "phone_click", "contact_click", "website_click"].includes(eventType)
    ? trackingGoal("Button", id)
    : ""
}
export function trackingLabel(goal: string) {
  return (goal.startsWith("button:") ? "Button · " : "Form · ") + goal.slice(goal.indexOf(":") + 1)
}
