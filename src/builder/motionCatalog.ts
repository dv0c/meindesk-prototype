import { properties, propertyChannels, rest, type Frame } from "./timeline"
type Cue = Partial<Frame> & { at: number }
const glide: Frame["curve"] = [0.16, 1, 0.3, 1]
const spring: Frame["curve"] = [0.18, 1.42, 0.34, 1]
function effect(category: string, name: string, art: string, cues: Cue[]) {
  const keys = properties.flatMap((prop) =>
    cues
      .filter((f) => propertyChannels[prop].some((c) => f[c] !== undefined))
      .map((f) => ({
        id: "subject",
        prop,
        time: f.at,
        frame: { ...rest, group: "store", ...f },
      })),
  )
  return { category, name, art, keys }
}
export const text = "Text reveals",
  scroll = "Scroll",
  depth = "Parallax",
  enter = "Entrances",
  out = "Exits"
export const effects = [
  effect(text, "Silk rise", "Forma", [
    { at: 0, y: 85, blur: 15, opacity: 0, curve: glide },
    { at: 420, opacity: 100 },
    { at: 850, blur: 0, y: 0 },
  ]),
  effect(depth, "Alpine drift", "peak", [
    { at: 0, y: 85, scale: 155, ease: "Linear" },
    { at: 1000, y: -85, scale: 155 },
  ]),
  effect(scroll, "Editorial zoom", "face", [
    { at: 0, scale: 155, blur: 12, opacity: 15 },
    { at: 460, scale: 100, opacity: 100, blur: 0 },
    { at: 680, scale: 100, y: 0 },
    { at: 1000, scale: 85, y: -60, opacity: 0 },
  ]),
  effect(enter, "Elastic pop", "shoe", [
    { at: 0, scale: 25, rotate: -24, opacity: 0, curve: spring },
    { at: 220, opacity: 100 },
    { at: 850, scale: 100, rotate: 0 },
  ]),
  effect(text, "Focus pull", "LUMEN", [
    { at: 0, scale: 135, opacity: 0, blur: 24, curve: glide },
    { at: 800, blur: 0, opacity: 100, scale: 100 },
  ]),
  effect(depth, "Coastline", "sea", [
    { at: 0, x: -110, scale: 165, ease: "Linear" },
    { at: 1000, x: 110, scale: 165 },
  ]),
  effect(scroll, "Gallery pass", "room", [
    { at: 0, x: 200, rotate: 12, opacity: 0 },
    { at: 400, x: 0, rotate: 0, opacity: 100 },
    { at: 620, x: 0, rotate: 0 },
    { at: 1000, x: -200, rotate: -12, opacity: 0 },
  ]),
  effect(enter, "Soft landing", "headphones", [
    { at: 0, y: -145, opacity: 0, ease: "In" },
    { at: 400, y: 18, opacity: 100 },
    { at: 620, y: -11 },
    { at: 820, y: 4 },
    { at: 1000, y: 0 },
  ]),
  effect(text, "Kinetic slide", "Shift.", [
    { at: 0, x: -270, opacity: 0, rotate: -10, curve: spring },
    { at: 360, opacity: 100 },
    { at: 960, x: 0, rotate: 0 },
  ]),
  effect(out, "Burn off", "neon", [
    { at: 150, scale: 100, opacity: 100, blur: 0, ease: "In" },
    { at: 1000, scale: 170, opacity: 0, blur: 25 },
  ]),
  effect(depth, "Dolly back", "lake", [
    { at: 0, scale: 200, y: -80, ease: "Linear" },
    { at: 1000, scale: 105, y: 0 },
  ]),
  effect(scroll, "Slow orbit", "sun", [
    { at: 0, scale: 75, rotate: -18, y: 80 },
    { at: 500, scale: 120, rotate: 0, y: 0 },
    { at: 1000, scale: 75, rotate: 18, y: -80 },
  ]),
  effect(text, "Type bounce", "Studio", [
    { at: 0, scale: 30, y: 50, opacity: 0, curve: spring },
    { at: 260, opacity: 100 },
    { at: 760, scale: 100, y: 0 },
  ]),
  effect(enter, "Paper turn", "blue", [
    { at: 0, rotate: 55, x: 115, y: 140, opacity: 0, curve: glide },
    { at: 920, rotate: 0, x: 0, y: 0, opacity: 100 },
  ]),
  effect(out, "Drop away", "scarlet", [
    { at: 100, y: 0, rotate: 0, opacity: 100, ease: "In" },
    { at: 980, y: 190, rotate: 25, opacity: 0 },
  ]),
  effect(scroll, "Through glass", "pool", [
    { at: 0, blur: 22, scale: 90, opacity: 0 },
    { at: 410, blur: 0, scale: 100, opacity: 100 },
    { at: 600, blur: 0 },
    { at: 1000, blur: 15, scale: 145, opacity: 0 },
  ]),
  effect(depth, "Reverse tide", "trail", [
    { at: 0, y: -65, scale: 155, ease: "Linear" },
    { at: 1000, y: 65, scale: 155 },
  ]),
  effect(out, "Vanishing point", "music", [
    { at: 0, scale: 100, opacity: 100 },
    { at: 260, scale: 110 },
    { at: 900, scale: 5, opacity: 0 },
  ]),
]
