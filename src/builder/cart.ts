import type { Doc, Library } from "./model"
export const countries =
  "GR CY AT BE BG HR CZ DK EE FI FR DE HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO CH GB IS LI".split(
    " ",
  )
export type Line = { product: string; variant: string; qty: number }
export type Purchase = Line & { name: string; sku: string; price: number; file: string }
export function variants(d: Doc) {
  return [
    ...new Set(
      (d.data.variants || "Standard")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]
}
export function quote(docs: Library, cart: Line[], country: string) {
  if (!countries.includes(country) || !cart.length || cart.length > 80)
    throw Error("Check cart and destination")
  const settings = docs.site.data
  const lines = cart.map(({ product, variant, qty }) => {
    const d = docs[product],
      price = Number(d?.data.price)
    if (
      !d ||
      d.kind !== "product" ||
      !variants(d).includes(variant) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 99 ||
      !Number.isSafeInteger(price) ||
      price < 1
    )
      throw Error("Refresh your cart")
    return {
      product,
      variant,
      qty,
      price,
      sku: product + ":" + variant,
      name: d.title,
      file: d.data.digital === "yes" ? d.data.file || "private" : "",
    }
  })
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0)
  const rates = Object.fromEntries(
    (settings.shipping || "")
      .trim()
      .split("\n")
      .map((l) => l.trim().split(/\s+/)),
  )
  const shipping = lines.some((l) => !l.file)
    ? Number(
        rates[country] ??
          (!["NO", "CH", "GB", "IS", "LI"].includes(country) ? rates.EU : undefined),
      )
    : 0
  const tax = Math.round(
    ((subtotal + shipping) * Number(settings["vat_" + country] || settings.vat || 0)) / 100,
  )
  const total = subtotal + shipping + tax
  if (!Number.isSafeInteger(shipping) || shipping < 0)
    throw Error("Shipping unavailable for this destination")
  if (!Number.isSafeInteger(total) || total > 2000000000 || tax < 0)
    throw Error("Check the store rates")
  return { total, shipping, tax, lines, currency: settings.currency || "EUR" }
}
