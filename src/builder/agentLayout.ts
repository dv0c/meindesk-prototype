import { find, type Library } from "./model"
import { plan, response } from "./agentPlan"

export const devices = {
  desktop: [1440, 900],
  tablet: [768, 1024],
  phone: [390, 844],
} as const
export type Device = keyof typeof devices
export type Finding = {
  page: string
  device: Device
  doc: string
  id: string
  problem: string
}

export function previewPages(docs: Library, changed: string[], current: string) {
  const pages = new Set<string>()
  for (const id of changed) {
    const d = docs[id]
    if (!d) continue
    if (
      d.kind === "site" ||
      d.kind === "widget" ||
      d.kind === "template" ||
      ["header", "footer"].includes(id)
    ) {
      for (const p of Object.values(docs)) {
        if (p.data.template === id || (p.kind === "page" && d.kind !== "template")) pages.add(p.id)
      }
      if (docs[current] && docs[current].kind !== "site") pages.add(current)
    }
    if (d.kind !== "site" && !["header", "footer"].includes(id)) pages.add(id)
  }
  if (!pages.size && docs.home) pages.add("home")
  return [...pages]
}

export function inspectLayout(frame: HTMLElement, page: string, device: Device) {
  const issues: Finding[] = []
  const bounds = frame.getBoundingClientRect()
  if (!bounds.width || !bounds.height) throw Error("Empty preview viewport.")
  const win = frame.ownerDocument.defaultView!
  function report(el: HTMLElement, problem: string) {
    const layer = el.closest<HTMLElement>("[data-layer]")
    const id = layer?.dataset.sourceLayer || layer?.dataset.layer || ""
    const doc = layer?.dataset.widgetOwner || layer?.closest<HTMLElement>("[data-doc]")?.dataset.doc || page
    if (!issues.some((i) => i.id === id && i.doc === doc && i.problem === problem))
      issues.push({ page, device, doc, id, problem })
  }
  const controls: HTMLElement[] = []
  for (const el of frame.querySelectorAll<HTMLElement>(
    "[data-layer],a[href],button,input,textarea,select",
  )) {
    const box = el.getBoundingClientRect()
    if (!box.width || !box.height || win.getComputedStyle(el).visibility === "hidden") continue
    const interactive = el.matches("a[href],button,input,textarea,select")
    if (box.left < bounds.left - 2 || box.right > bounds.right + 2) {
      let parent = el.parentElement
      while (parent && parent !== frame && win.getComputedStyle(parent).overflowX === "visible")
        parent = parent.parentElement
      if (parent === frame && (interactive || frame.scrollWidth > frame.clientWidth + 2))
        report(
          el,
          "Outside viewport by " +
            Math.ceil(Math.max(bounds.left - box.left, box.right - bounds.right)) +
            "px",
        )
    }
    if (
      !interactive ||
      el.closest('[aria-hidden="true"],[inert]') ||
      win.getComputedStyle(el).pointerEvents === "none"
    )
      continue
    const css = win.getComputedStyle(el)
    if (
      el.matches("button,a") &&
      el.textContent?.trim() &&
      css.textOverflow !== "ellipsis" &&
      ((css.overflowX === "hidden" && el.scrollWidth > el.clientWidth + 2) ||
        (css.overflowY === "hidden" && el.scrollHeight > el.clientHeight + 2))
    )
      report(el, "Clipped control text")
    if (box.top < 0 || box.bottom > bounds.bottom || !el.closest("[data-layer]")) continue
    for (const other of controls) {
      if (other.contains(el) || other.parentElement !== el.parentElement) continue
      const b = other.getBoundingClientRect()
      const area =
        Math.max(0, Math.min(box.right, b.right) - Math.max(box.left, b.left)) *
        Math.max(0, Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top))
      if (area > 0.2 * Math.min(box.width * box.height, b.width * b.height))
        report(el, "Overlapping sibling controls")
    }
    controls.push(el)
  }
  if (!issues.length && frame.scrollWidth > frame.clientWidth + 2)
    report(frame, "Horizontal scroll")
  return issues
}

const layoutKey =
  /^(?:width|maxWidth|minWidth|height|minHeight|maxHeight|flexWrap|flex|flexDirection|gridTemplateColumns|gap|columnGap|padding|margin|fontSize|lineHeight|left|right|alignItems|justifyContent)$/
export function repairLayout(docs: Library, focus: string, issues: Finding[], json: unknown) {
  const { actions } = response.parse(json)
  if (!actions.length) throw Error("No layout repair returned.")
  for (const a of actions) {
    if (
      a.op !== "layer" ||
      !a.doc ||
      !a.styles ||
      a.p ||
      a.name ||
      a.bind ||
      !docs[a.doc] ||
      !find(docs[a.doc].nodes, a.id)
    )
      throw Error("Expected style changes only.")
    for (const [device, styles] of Object.entries(a.styles)) {
      if (
        !issues.some((i) => i.doc === a.doc && i.id === a.id && i.device === device) ||
        Object.keys(styles || {}).some((k) => !layoutKey.test(k))
      )
        throw Error("Outside layout repair scope.")
    }
  }
  return plan(docs, focus, actions)
}
