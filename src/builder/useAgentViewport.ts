import { useLayoutEffect, useState, type RefObject } from "react"

export const compactAgent = () => window.matchMedia("(max-width: 720px), (max-height: 500px) and (pointer: coarse)").matches

// Mobile keyboards resize the visual viewport without necessarily changing 100dvh.
export function useAgentViewport(ref: RefObject<HTMLElement | null>, open: boolean) {
  const [compact, setCompact] = useState(false)
  useLayoutEffect(() => {
    const panel = ref.current
    if (!open || !panel) return
    const viewport = window.visualViewport
    function sync() {
      if (!panel) return
      const mobile = compactAgent()
      setCompact(mobile)
      panel.toggleAttribute("data-compact", mobile)
      if (!mobile) return
      panel.style.setProperty("--agent-height", (viewport?.height ?? innerHeight) + "px")
      panel.style.setProperty("--agent-top", (viewport?.offsetTop ?? 0) + "px")
    }
    sync()
    window.addEventListener("resize", sync)
    viewport?.addEventListener("resize", sync)
    viewport?.addEventListener("scroll", sync)
    return () => {
      window.removeEventListener("resize", sync)
      viewport?.removeEventListener("resize", sync)
      viewport?.removeEventListener("scroll", sync)
    }
  }, [open, ref])
  return compact
}
