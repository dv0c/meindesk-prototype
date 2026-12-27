import { BuilderSelect } from "./BuilderSelect"
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { countries } from "./cart"

const names = new Intl.DisplayNames(["en"], { type: "region" })
const places = ["EU", ...countries]
export const destinationName = (code: string) =>
  code === "EU" ? "EU default" : countries.includes(code) ? names.of(code) || code : code

export function Amount({
  label,
  cents,
  change,
  free = false,
}: {
  label: string
  cents: string
  change: (next: string) => void
  free?: boolean
}) {
  const [editing, edit] = useState<string | null>(null)
  const amount = editing ?? (Number(cents || 0) / 100).toFixed(2)
  const valid = (v: string) =>
    /^\d{1,8}([.,]\d{0,2})?$/.test(v) && (free || Number(v.replace(",", ".")) > 0)
  return (
    <>
      <label className="ms-field">
        <span>{label}</span>
        <input
          inputMode="decimal"
          value={amount}
          aria-invalid={!valid(amount)}
          onChange={(event) => {
            const next = event.target.value
            edit(next)
            if (valid(next)) change(String(Math.round(Number(next.replace(",", ".")) * 100)))
          }}
          onBlur={() => {
            if (valid(amount)) edit(null)
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") edit(null)
          }}
        />
      </label>
      {!valid(amount) && (
        <small role="alert">
          Use {free ? "0 or " : ""}a positive amount with up to two decimals. Press Esc to revert.
        </small>
      )}
    </>
  )
}

export function ShippingRates({
  value,
  currency,
  change,
}: {
  value: string
  currency: string
  change: (rates: string) => void
}) {
  const rows = value
    .split("\n")
    .filter((l) => l.trim())
    .map((line) => line.trim().split(/\s+/))
  const available = places.filter((code) => !rows.some(([key]) => key === code))
  const [picked, pick] = useState("")
  const next = available.includes(picked) ? picked : available[0]
  const update = (values: string[][]) => change(values.map((row) => row.join(" ")).join("\n"))
  return (
    <section className="ps-rates">
      <h2>Shipping rates</h2>
      <p>
        Physical orders use the destination rate first, then the EU default for EU countries. Other
        destinations need their own rate. Zero means free shipping.
      </p>
      {rows.map(([code, cents], i) => (
        <div className="ms-line" key={code + i}>
          <Amount
            free
            label={destinationName(code) + " · " + currency}
            cents={cents}
            change={(amount) => update(rows.map((r, j) => (i === j ? [code, amount] : r)))}
          />
          <button
            title={"Remove " + destinationName(code)}
            onClick={() => update(rows.filter((_, j) => i !== j))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {next && (
        <div className="ms-line">
          <BuilderSelect
            aria-label="New shipping destination"
            value={next}
            onChange={(e) => pick(e.target.value)}
          >
            {available.map((code) => (
              <option key={code} value={code}>
                {destinationName(code)}
              </option>
            ))}
          </BuilderSelect>
          <button onClick={() => update([...rows, [next, "0"]])}>
            <Plus /> Add rate
          </button>
        </div>
      )}
      <small>Publish to apply rates. Stock updates immediately.</small>
    </section>
  )
}
