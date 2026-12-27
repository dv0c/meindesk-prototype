import type { Dict } from "./model"

export const typefaces = {
  Original: null,
  Modern: { heading: "Arial, sans-serif", font: "Arial, sans-serif" },
  Editorial: { heading: "Georgia, serif", font: "Georgia, serif" },
  Studio: { heading: "Trebuchet MS, sans-serif", font: "Verdana, sans-serif" },
}
export const palettes = {
  Original: null,
  Clay: { ink: "#45271e", paper: "#fff5e8", accent: "#a84118" },
  Sea: { ink: "#0e3043", paper: "#eff8ff", accent: "#185ac5" },
  Forest: { ink: "#143330", paper: "#f1f7e9", accent: "#186343" },
  Night: { ink: "#f4f4f6", paper: "#151516", accent: "#5f56d9" },
}
export type StyleChoice = {
  palette?: keyof typeof palettes
  typeface?: keyof typeof typefaces
  accent?: string
}
export function applyStyle(data: Dict, { palette, typeface, accent }: StyleChoice) {
  if (palette) Object.assign(data, palettes[palette])
  if (typeface) Object.assign(data, typefaces[typeface])
  if (accent) data.accent = accent
}
const letters = Object.fromEntries(
  Array.from("αβγδεζηθικλμνξοπρσςτυφχψω").map((ch, i) => [
    ch,
    "a v g d e z i th i k l m n x o p r s s t y f ch ps o".split(" ")[i],
  ]),
)
export function suggestedAddress(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[α-ω]/g, (c) => letters[c] || c)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, 40)
    .replace(/-$/, "")
}
