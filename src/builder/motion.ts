import type { Block, Dict } from "./model"

export const entrances = ["Fade", "Rise", "Scale", "Curtain", "Focus", "Spring", "Draw", "Drift"]
export const curves = ["ease-out", "ease-in-out", "linear", "ease-in", "ease"]
export const scrollEffects: Dict = {
  Reveal: "md-type",
  Slide: "md-slide",
  Expand: "md-expand",
  Fade: "pt-Fade",
  Rise: "pt-Rise",
  Focus: "pt-Focus",
  Zoom: "pt-Scale",
  Curtain: "pt-Curtain",
  Draw: "pt-Draw",
}
export const transitions: Dict = {
  Speed: "md-speed",
  Focus: "md-focus",
  Shutter: "md-shutter",
  Arch: "md-arch",
  Tide: "md-tide",
  Print: "md-print",
  Peak: "md-peak",
  Fade: "pt-Fade",
}
const editionCuts: Dict = {
  Stride: "Speed",
  Pulse: "Focus",
  Offset: "Shutter",
  Luna: "Arch",
  Cove: "Tide",
  Frame: "Print",
  Ridge: "Peak",
}
export function bounded(value: string, fallback: number, low: number, high: number) {
  const num = Number(value)
  return value && Number.isFinite(num) ? Math.min(high, Math.max(low, num)) : fallback
}
export function pageMotion(site: Dict, page: Dict = {}) {
  const name =
    page.pageCut ||
    site.pageCut ||
    (Object.hasOwn(editionCuts, site.edition) && editionCuts[site.edition]) ||
    "None"
  const ease = page.cutCurve || site.cutCurve
  return {
    name: Object.hasOwn(transitions, name) ? name : "None",
    duration: bounded(page.cutDuration || site.cutDuration, 610, 100, 3000),
    curve: curves.includes(ease) ? ease : "Custom",
  }
}

// Resolve the original editorial effects for existing documents as well as fresh templates.
// An explicit "None" always wins. No migration or destructive changes to saved sites.
export function motionDefaults(nodes: Block[], interior: boolean) {
  const defaults = new Map<string, Dict>()
  function visit(blocks: Block[], parent = "", expand = false) {
    blocks.forEach((b, index) => {
      const role = b.p.composition
      const preset: Dict = {}
      if (
        role === "pin" ||
        (interior &&
          parent === "Grid" &&
          b.type === "Heading" &&
          blocks[index + 1]?.type === "Accordion")
      ) {
        preset.pin = "Wide"
        preset.pinUnit = "vh"
        preset.pinOffset = "5"
      }
      if (role === "sheet") preset.pin = "Stack"
      if (role === "automations") preset.trace = "1600"
      if (role === "orbit") preset.orbit = "24"
      if (interior) {
        if (b.type === "Image") {
          preset.parallax = "Vertical"
          if (expand) preset.scrollEffect = "Expand"
        }
        if (b.type === "Heading" && b.p.level === "2") preset.scrollEffect = "Reveal"
        if (role !== "pin" && ["timeline", "itinerary", "departures", "waypoint"].includes(parent))
          preset.scrollEffect = "Slide"
      }
      if (Object.keys(preset).length) defaults.set(b.id, preset)
      visit(
        b.children,
        role || b.type,
        expand || ["film", "contact-sheet", "reverse-room", "banquet"].includes(role),
      )
    })
  }
  visit(nodes)
  return defaults
}
export function scrollRange(p: Dict) {
  const start = bounded(p.scrollStart, 0, 0, 95)
  const end = bounded(p.scrollEnd, p.scrollEffect === "Reveal" ? 100 : 80, start + 1, 100)
  return { start, end: Math.max(start + 1, end) }
}

// Only tokens from the preset lists and bounded numbers reach generated CSS.
export function layerMotion(
  selector: string,
  p: Dict,
  image: boolean,
  entrance: string,
  paused: boolean,
) {
  let rules = ""
  if (["All", "Wide", "Stack"].includes(p.pin)) {
    const unit = p.pinUnit === "vh" ? "vh" : "px"
    const top = bounded(p.pinOffset, 0, 0, unit === "vh" ? 90 : 800)
    const sticky =
      selector +
      "[data-layer]{position:sticky;align-self:start;top:" +
      top +
      unit +
      ";" +
      (p.pinIndex ? "z-index:" + bounded(p.pinIndex, 0, 0, 100) + ";" : "") +
      "}"
    const wide = "@container site (min-width:810px){" + sticky + "}"
    rules +=
      p.pin === "Stack"
        ? "@media(min-height:761px){" + wide + "}"
        : p.pin === "Wide"
          ? wide
          : sticky
  }
  const drift = ["Vertical", "Horizontal"].includes(p.parallax)
  const effects: string[] = [],
    ranges: string[] = []
  let timelines = ""
  if (drift) {
    const distance = bounded(p.depth, 7, -35, 35)
    const axis = p.parallax === "Horizontal" ? "X" : "Y"
    const vars =
      "--md-depth:" + distance + "%;--md-zoom:" + (1.02 + Math.abs(distance) * 0.02) + ";"
    const animation = "md-pan" + axis + " linear both"
    const range = "entry 0% exit 100%"
    if (image) {
      timelines +=
        selector +
        "[data-layer]{overflow:clip}" +
        selector +
        " img{" +
        vars +
        "animation:" +
        animation +
        ";animation-timeline:view();animation-range:" +
        range +
        "}"
    } else {
      timelines += selector + "{" + vars + "--md-zoom:1;}"
      effects.push(animation)
      ranges.push(range)
    }
  }
  if (Object.hasOwn(scrollEffects, p.scrollEffect)) {
    const { start, end } = scrollRange(p)
    const segment =
      p.scrollPhase === "Exit" ? "exit" : p.scrollPhase === "Travel" ? "cover" : "entry"
    effects.push(
      scrollEffects[p.scrollEffect] + " linear both" + (segment === "exit" ? " reverse" : ""),
    )
    ranges.push(segment + " " + start + "% " + segment + " " + end + "%")
  }
  const cycle = ["Float", "Rotate", "Pulse"].includes(p.loop)
    ? "md-" +
      p.loop +
      " " +
      bounded(p.period, 6, 1, 60) +
      "s " +
      (p.loop === "Rotate" ? "linear" : "ease-in-out") +
      " infinite"
    : ""
  if (cycle) {
    const base = cycle + (entrance ? ", " + entrance : "")
    rules +=
      "@media(prefers-reduced-motion:no-preference){" +
      selector +
      "{animation:" +
      base +
      "!important;animation-play-state:running," +
      (paused ? "paused" : "running") +
      "!important}}"
  }
  if (effects.length) {
    const tracks = effects.map(() => "view()")
    const states = effects.map(() => "running")
    if (cycle) {
      effects.push(cycle)
      ranges.push("normal")
      tracks.push("auto")
      states.push("running")
    }
    if (entrance) {
      effects.push(entrance)
      ranges.push("normal")
      tracks.push("auto")
      states.push(paused ? "paused" : "running")
    }
    timelines +=
      selector +
      "{animation:" +
      effects.join(",") +
      "!important;animation-timeline:" +
      tracks.join(",") +
      "!important;animation-range:" +
      ranges.join(",") +
      "!important;animation-play-state:" +
      states.join(",") +
      "!important}"
  }
  if (timelines)
    rules +=
      "@media(prefers-reduced-motion:no-preference){@supports(animation-timeline:view()){" +
      timelines +
      "}}"
  if (p.composition === "automations")
    rules += selector + "{--md-trace:" + bounded(p.trace, 1600, 0, 5000) + "ms}"
  if (p.composition === "orbit" && p.orbit !== "0")
    rules +=
      "@media(prefers-reduced-motion:no-preference){" +
      selector +
      "::before{animation:md-revolve " +
      bounded(p.orbit, 24, 2, 90) +
      "s linear infinite}}"
  return rules
}
