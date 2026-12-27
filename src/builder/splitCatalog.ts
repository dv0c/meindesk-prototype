import type { SplitConfig } from "./SplitText"
export const splitDefault: SplitConfig = {
  mode: "Letters",
  stagger: 45,
  reverse: false,
  x: 0,
  y: 110,
  rotate: 0,
  blur: 0,
  scale: 100,
  mask: true,
  start: 0,
  end: 100,
  ease: "Out",
  curve: [0.19, 1, 0.28, 1],
  units: {},
}
export const splitPresets = [
  { name: "Type cascade", art: "Forma", config: splitDefault },
  {
    name: "Word lift",
    art: "Out of office",
    config: { ...splitDefault, mode: "Words", stagger: 135, y: 120, rotate: 8 },
  },
  {
    name: "Line curtain",
    art: "Beyond\nthe fold",
    config: { ...splitDefault, mode: "Lines", stagger: 210, y: -115 },
  },
  {
    name: "Velvet focus",
    art: "Velvet",
    config: { ...splitDefault, mask: false, y: 26, blur: 12, scale: 150, reverse: true },
  },
  {
    name: "Side sweep",
    art: "In full flow",
    config: { ...splitDefault, mode: "Words", x: -110, y: 0, stagger: 130 },
  },
  {
    name: "Elastic type",
    art: "Motion",
    config: {
      ...splitDefault,
      mask: false,
      y: -75,
      rotate: -22,
      scale: 35,
      curve: [0.22, 1.48, 0.36, 1],
    },
  },
] satisfies { name: string; art: string; config: SplitConfig }[]
