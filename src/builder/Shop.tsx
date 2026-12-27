import { BuilderSelect } from "./BuilderSelect"
import { createContext, useContext, type ReactNode, useEffect, useState } from "react"
import { currency, type Doc, type Library } from "./model"
import { countries, quote, variants, type Line } from "./cart"
import { request } from "./useWorkspace"
const regionNames = new Intl.DisplayNames(["en"], { type: "region" })
type Status = {
  state: string
  tracking?: string
  total: number
  currency: string
  downloads: { file: string; name: string }[]
}
const PreviewBasket = createContext<{ lines: Line[]; update: (lines: Line[]) => void } | null>(null)
export function PreviewCart({ children }: { children: ReactNode }) {
  const [lines, update] = useState<Line[]>([])
  return <PreviewBasket.Provider value={{ lines, update }}>{children}</PreviewBasket.Provider>
}
export function Shop({
  label,
  hidePrice,
  openCart,
  siteId,
  docs,
  product,
  preview,
}: {
  siteId: string
  docs: Library
  label?: string
  hidePrice?: boolean
  openCart?: (id: string) => void
  product?: Doc
  preview: boolean
}) {
  const url = "/api/studio/" + siteId,
    key = "cart:" + siteId
  const basket = useContext(PreviewBasket)
  const [stored, render] = useState<Line[]>([]),
    [country, destination] = useState("GR"),
    [selection, choose] = useState("")
  const [providers, methods] = useState<string[]>([]),
    [stock, inventory] = useState<Record<string, number>>({}),
    [error, alert] = useState(""),
    [busy, wait] = useState(false)
  const [previous, remember] = useState<string[]>([])
  const [token, hold] = useState(""),
    [order, review] = useState<Status>()
  const StoreChoice = preview ? BuilderSelect : "select"
  const cart = preview && basket ? basket.lines : stored
  function save(lines: Line[]) {
    if (preview) return basket?.update(lines)
    localStorage.setItem(key, JSON.stringify(lines))
    window.dispatchEvent(new Event(key))
  }
  useEffect(() => {
    if (preview) return
    function sync() {
      try {
        const list = JSON.parse(localStorage.getItem(key) || "[]")
        if (Array.isArray(list))
          render(
            list.filter(
              (l) =>
                l &&
                docs[l.product]?.kind === "product" &&
                variants(docs[l.product]).includes(l.variant),
            ),
          )
      } catch {
        alert("Could not read the cart on this device.")
      }
    }
    sync()
    window.addEventListener(key, sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener(key, sync)
      window.removeEventListener("storage", sync)
    }
  }, [key, preview, docs])
  async function run(fn: () => Promise<void>) {
    wait(true)
    alert("")
    try {
      await fn()
    } catch (e) {
      alert((e as Error).message)
    } finally {
      wait(false)
    }
  }
  async function status(t: string) {
    const row = await request(url, {
      op: "status",
      token: t,
      transaction: new URLSearchParams(location.search).get("t"),
    })
    hold(t)
    review(row)
    if (["paid", "shipped"].includes(row.state)) {
      const recent: string[] = JSON.parse(localStorage.getItem(key + "-recent") || "[]")
      if (!recent.includes(t)) {
        save([])
        recent.unshift(t)
        localStorage.setItem(key + "-recent", JSON.stringify(recent.slice(0, 20)))
        remember(recent.slice(0, 20))
      }
    }
  }
  useEffect(() => {
    if (preview) return
    void run(async () => {
      remember(JSON.parse(localStorage.getItem(key + "-recent") || "[]"))
      const available = await request(url, { op: "availability" })
      methods(available.providers)
      inventory(available.stock)
      const t = localStorage.getItem(key + "-order")
      if (!product && t) await status(t)
    })
  }, [siteId, preview])
  const code = docs.site.data.currency
  const pending = order?.state === "pending"
  if (product) {
    if (product.kind !== "product") return <p>Choose a product to preview buying options.</p>
    const options = variants(product)
    const variant = options.includes(selection) ? selection : options[0]
    const left = stock[product.id + ":" + variant] || 0,
      ok = preview || product.data.digital === "yes" || left > 0
    return (
      <div className="md-shop">
        {!hidePrice && <strong>{currency(Number(product.data.price), code)}</strong>}
        {(options.length > 1 || options[0] !== "Standard") && (
          <StoreChoice aria-label="Variant" value={variant} onChange={(e) => choose(e.target.value)}>
            {options.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </StoreChoice>
        )}
        <button
          className="md-button"
          disabled={!ok || (preview && !basket)}
          onClick={() => {
            alert("")
            const old = cart.find((l) => l.product === product.id && l.variant === variant)
            if (old && old.qty >= 99) return alert("Maximum quantity reached")
            if (!preview && old && old.qty >= left && product.data.digital !== "yes")
              return alert("No more stock")
            save(
              old
                ? cart.map((l) => (l === old ? { ...l, qty: l.qty + 1 } : l))
                : [...cart, { product: product.id, variant, qty: 1 }],
            )
          }}
        >
          {!ok ? "Out of stock" : label || "Add to cart"}
        </button>
        {(!preview || basket) && (
          <a
            href="/cart"
            onClick={(e) => {
              if (!preview) return
              e.preventDefault()
              const page = Object.values(docs).find((d) => d.kind === "page" && d.slug === "cart")
              if (page) openCart?.(page.id)
              else alert("Add a cart page before previewing checkout.")
            }}
          >
            Cart ({cart.reduce((s, l) => s + l.qty, 0)}) →
          </a>
        )}
        {error}
      </div>
    )
  }
  function reset() {
    localStorage.removeItem(key + "-order")
    hold("")
    review(undefined)
  }
  if (order)
    return (
      <div className="md-shop">
        <strong>
          Order {order.state} · {currency(order.total, order.currency)}
        </strong>
        {order.tracking && <p>Shipment {order.tracking}</p>}
        {order.downloads.map((l) => (
          <button
            key={l.file}
            onClick={() =>
              run(async () => {
                const response = await fetch(url, {
                  method: "POST",
                  body: JSON.stringify({ op: "download", token, file: l.file }),
                })
                if (!response.ok) throw Error("Download unavailable")
                const a = document.createElement("a")
                a.href = URL.createObjectURL(await response.blob())
                a.download = decodeURIComponent(
                  response.headers.get("Content-Disposition")?.split("''")[1] || l.name,
                )
                a.click()
                setTimeout(() => URL.revokeObjectURL(a.href), 2000)
              })
            }
          >
            Download {l.name} ↓
          </button>
        ))}
        {pending &&
          providers.map((provider) => (
            <button
              key={provider}
              disabled={busy}
              className="md-button"
              onClick={() =>
                run(async () => {
                  location.assign((await request(url, { op: "pay", provider, token })).url)
                })
              }
            >
              Pay with {provider}
            </button>
          ))}
        <button disabled={busy} onClick={() => run(() => status(token))}>
          Check payment
        </button>
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              if (pending) await request(url, { op: "cancel", token })
              reset()
            })
          }
        >
          {pending ? "Cancel order" : "Back to cart"}
        </button>
        {error}
      </div>
    )
  const purchases = previous.length ? (
    <details>
      <summary>Previous purchases on this device</summary>
      {previous.map((t, i) => (
        <button type="button" className="md-button" key={t} onClick={() => run(() => status(t))}>
          View order {previous.length - i}
        </button>
      ))}
    </details>
  ) : null
  if (!cart.length)
    return (
      <>
        <div className="md-basket-empty">
          <h2>Shopping cart</h2>
          <p>Your cart is empty.</p>
          {Object.values(docs)
            .filter((d) => d.kind === "page" && d.slug === "shop")
            .map((d) => (
              <a
                href="/shop"
                key={d.id}
                onClick={() => {
                  if (preview && basket) openCart?.(d.id)
                }}
              >
                Continue shopping →
              </a>
            ))}
        </div>
        {purchases}
      </>
    )
  let summary: ReturnType<typeof quote> | undefined,
    notice = ""
  try {
    summary = quote(docs, cart, country)
  } catch (e) {
    notice = (e as Error).message
  }
  const price = summary
    ? JSON.stringify([
        summary.currency,
        summary.shipping,
        summary.tax,
        ...summary.lines.map((l) => [l.sku, l.price, l.qty]),
      ])
    : ""
  return (
    <form
      className="md-checkout"
      onSubmit={(e) => {
        e.preventDefault()
        if (preview || busy || !providers.length || !summary) return
        const buyer = Object.fromEntries(new FormData(e.currentTarget))
        void run(async () => {
          const t = (await request(url, { op: "reserve", buyer, cart, price })).token
          localStorage.setItem(key + "-order", t)
          await status(t)
        })
      }}
    >
      <h2>Shopping cart</h2>
      {purchases}
      {cart.map((l) => (
        <div className="md-cart-line" key={l.product + l.variant}>
          <div>
            <strong>{docs[l.product]?.title}</strong>
            <small>{l.variant}</small>
          </div>
          <strong>{currency(Number(docs[l.product]?.data.price) * l.qty, code)}</strong>
          <input
            aria-label="Quantity"
            type="number"
            min={1}
            max={99}
            value={l.qty}
            onChange={(e) =>
              save(cart.map((i) => (i === l ? { ...l, qty: Number(e.target.value) } : i)))
            }
          />
          <button type="button" onClick={() => save(cart.filter((i) => i !== l))}>
            Remove
          </button>
        </div>
      ))}
      <h3>Contact and delivery</h3>
      <label>
        Full name
        <input name="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <label>
        Country
        <StoreChoice aria-label="Country" name="country" value={country} onChange={(e) => destination(e.target.value)}>
          {countries.map((k) => (
            <option key={k} value={k}>
              {regionNames.of(k)}
            </option>
          ))}
        </StoreChoice>
      </label>
      {cart.some((l) => docs[l.product]?.data.digital !== "yes") && (
        <label>
          Shipping address
          <textarea name="address" required />
        </label>
      )}
      {summary && (
        <>
          <p>
            Shipping {currency(summary.shipping, code)} · VAT {currency(summary.tax, code)}
          </p>
          <strong>Total {currency(summary.total, code)}</strong>
        </>
      )}
      <button className="md-button" disabled={!summary || !providers.length || busy || preview}>
        {preview
          ? "Preview only · payments disabled"
          : providers.length
            ? "Review & pay"
            : "Checkout unavailable"}
      </button>
      {error || notice}
    </form>
  )
}
