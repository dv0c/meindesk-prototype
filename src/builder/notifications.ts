import { toast } from "sonner"

export const tones = {
  normal: "Default",
  success: "Success",
  info: "Info",
  warning: "Warning",
  error: "Error",
}
export const positions = {
  "bottom-center": "Bottom center",
  "bottom-left": "Bottom left",
  "bottom-right": "Bottom right",
  "top-center": "Top center",
  "top-left": "Top left",
  "top-right": "Top right",
}
export type Notice = {
  target: string
  description?: string
  tone?: keyof typeof tones
  position?: keyof typeof positions
  duration?: string
  closeButton?: boolean
}
export function notify(n: Notice, expand: (s: string) => string = (x) => x) {
  if (typeof n?.target !== "string" || !n.target.trim()) return
  const show = n.tone && Object.hasOwn(tones, n.tone) && n.tone !== "normal" ? toast[n.tone] : toast
  return show(expand(n.target), {
    description: typeof n.description === "string" ? expand(n.description) : undefined,
    position: n.position && Object.hasOwn(positions, n.position) ? n.position : undefined,
    duration: n.duration ? Math.max(1, Math.min(60, Number(n.duration) || 4)) * 1000 : undefined,
    closeButton: n.closeButton !== false,
  })
}
export function readNotice(raw?: string): Notice | undefined {
  if (!raw) return
  try {
    const data = JSON.parse(raw)
    if (typeof data?.target === "string") return data
  } catch {
    return
  }
}
