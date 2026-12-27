
import {Ui} from "@/builder/Preferences"
import { BuilderSelect } from "./BuilderSelect"
import { ShippingRates, destinationName } from "./StoreFields"
import { ContentTable } from "./ContentTable"
import { type ComponentProps, useEffect, useState, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { changeView } from "./navigation"
import { storePages } from "./starters"
import {
  ShoppingBag,
  Package,
  CreditCard,
  ShoppingCart,
  LayoutPanelTop,
  ChevronRight,
  Plus,
} from "lucide-react"
import { walk, currency, type Dict, type Library } from "./model"
import { countries, variants, type Purchase } from "./cart"
import { Field, type Editor } from "./controls"
import { request } from "./useWorkspace"
type Data = {
  summary: { state: string; currency: string; count: number; total: number }[]
  customers: { name: string; email: string; count: number; date: string }[]
  page: number
  hasNext: boolean
  stock: { sku: string; available: number }[]
  orders: {
    id: string
    buyer: Dict
    state: string
    tracking: string
    total: number
    currency: string
    createdAt: string
    shipping: number
    tax: number
    lines: Purchase[]
  }[]
  events: { id: string; kind: string; data: Dict; delivery: string }[]
  payments: { orderId: string; provider: string; state: string; mode: string }[]
  providers: { name: string; mode: string; paused: boolean }[]
}
export function Merchant({
  docs,
  open,
  change,
  warn,
  url,
  create,
  catalog,
  design = open,
}: Editor & {
  catalog: Pick<
    ComponentProps<typeof ContentTable>,
    "w" | "owner" | "isLive" | "duplicate" | "remove" | "chosen"
  >
  design?: (id: string) => void
  siteId: string
  change: (fn: (docs: Library) => void) => void
  create: () => void
}) {
  const [report, set] = useState<Data>()
  const tabs = ["Catalog", "Orders", "Customers", "Storefront", "Settings", "Inbox"]
  const params = useSearchParams()
  const param = params.get("tab")
  const tab = param && tabs.includes(param) ? param : "Catalog"
  const page = Math.min(100000, Math.max(0, parseInt(params.get("page") || "0", 10) || 0))
  const state = tab === "Orders" ? params.get("status") || "" : ""
  const [pending, setPending] = useState(true)
  const [term, find] = useState({ tab, query: "" })
  const query = tab === term.tab ? term.query : ""
  const search = (q: string) => {
    find({ tab, query: q })
    if (page) changeView({ page: "" }, true)
  }
  const requestId = useRef(0)
  const [editSku, edit] = useState("")
  const [dispatch, shipping] = useState("")
  function show(next: string, q = "") {
    changeView({ tab: next, edit: "", page: "", status: "" })
    find({ tab: next, query: q })
  }
  const serverQuery = tab === "Orders" || tab === "Customers" ? query.trim() : ""
  async function load(data?: object) {
    if (data && pending) return
    const id = ++requestId.current
    setPending(true)
    try {
      const response = await request(
        url + "?get=manage",
        data || tab === "Orders" || tab === "Customers"
          ? { op: "manage", page, view: tab, state, query: serverQuery, ...data }
          : undefined,
      )
      if (id === requestId.current) set(response)
    } catch (error) {
      if (id === requestId.current) {
        warn((error as Error).message)
        set(undefined)
      }
    } finally {
      if (id === requestId.current) setPending(false)
    }
  }
  useEffect(() => {
    const timer = setTimeout(() => void load(), serverQuery ? 230 : 0)
    return () => {
      clearTimeout(timer)
      requestId.current++
    }
  }, [url, tab, state, page, serverQuery])
  const config = (k: string, label: string, options?: string[], multi = false) => (
    <Field
      key={k}
      label={label}
      v={docs.site.data[k]}
      set={(v) =>
        change((next) => {
          next.site.data[k] = v
        })
      }
      options={options}
      multi={multi}
    />
  )
  const match = (...values: string[]) =>
    values.join(" ").toLowerCase().includes(query.trim().toLowerCase())
  const products = Object.values(docs).filter(
    (d) => d.kind === "product" && match(d.title, d.slug, d.data.variants),
  )
  const orders = report?.orders || []
  const pages = Object.values(docs).filter((d) => d.kind === "page")
  const shop = pages.find((d) =>
    walk(d.nodes).some((n) => n.type === "Collection" && n.p.source === "product"),
  )
  const cart = pages.find((d) => d.slug === "cart" && walk(d.nodes).some((n) => n.type === "Cart"))
  const paid = report?.summary.filter((x) => ["paid", "shipped"].includes(x.state)) || []
  const sales = paid
    .filter((x) => x.currency === docs.site.data.currency)
    .reduce((sum, x) => sum + x.total, 0)
  const gateways = report?.providers.filter((x) => !x.paused && x.mode !== "disabled") || []
  const storefront = [
    { page: shop, label: "Product grid", icon: LayoutPanelTop },
    { page: docs.productTemplate, label: "Product template", icon: Package },
    { page: cart, label: "Cart and checkout", icon: ShoppingCart },
  ]
  function setup() {
    let target = ""
    change((next) => {
      target = storePages(next).shop.id
    })
    if (target) changeView({ tab: "Storefront", edit: "" })
  }
  return (
    <div className="ps-merchant">
      <div className="ps-tabs">
        {tabs.map((t) => (
          <button key={t} data-guide={t} aria-current={tab === t ? "page" : undefined} onClick={() => show(t)}>
            <Ui text={t}/>
          </button>
        ))}
      </div>
      {tab === "Catalog" && (
        <div className="ps-sales">
          <button onClick={() => show("Orders")}>
            <span><Ui text="Paid sales ·" /> {docs.site.data.currency || "EUR"}</span>
            <b>{report ? currency(sales, docs.site.data.currency) : "—"}</b>
          </button>
          <button onClick={() => show("Orders")}>
            <span><Ui text="Orders" /></span>
            <b>{report ? report.summary.reduce((n, x) => n + x.count, 0) : "—"}</b>
          </button>
          <button onClick={() => show("Settings")}>
            <span><Ui text="Payment methods" /></span>
            <b>{report ? gateways.length : "—"}</b>
          </button>
        </div>
      )}
      {tab === "Catalog" && report && !gateways.length && (
        <div className="ps-callout">
          <CreditCard />
          <span><Ui text="Checkout is unavailable until a payment provider is enabled." /></span>
          <button onClick={() => show("Settings")}>
            <Ui text="Payments" /> <ChevronRight />
          </button>
        </div>
      )}
      {["Catalog", "Orders", "Customers"].includes(tab) && (
        <div className="ps-toolbar">
          <input
            type="search"
            aria-label="Search current view"
            maxLength={254}
            placeholder={
              tab === "Catalog"
                ? "Find products or variants"
                : tab === "Customers"
                  ? "Find customers by name or email"
                  : "Find an order, customer or product"
            }
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {tab === "Orders" && (
            <BuilderSelect
              aria-label="Order status"
              value={state}
              onChange={(e) => changeView({ status: e.target.value, page: "" })}
            >
              <option value=""><Ui text="All statuses" /></option>
              {["pending", "paid", "shipped", "refunded", "expired", "cancelled"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </BuilderSelect>
          )}
          {tab === "Catalog" ? (
            <button className="ms-blue" onClick={create}>
              <Plus /> <Ui text="New product" />
            </button>
          ) : (
            <>
              <button
                disabled={!page || pending}
                onClick={() => changeView({ page: page > 1 ? String(page - 1) : "" })}
              >
                <Ui text="← Previous" />
              </button>
              <Ui text="Page" /> {page + 1}
              <button
                disabled={pending || !report?.hasNext}
                onClick={() => changeView({ page: String(page + 1) })}
              >
                <Ui text="Next →" />
              </button>
            </>
          )}
        </div>
      )}
      {(!report || (pending && ["Orders", "Customers"].includes(tab))) &&
        (pending ? (
          <div className="ps-store-pending" role="status" aria-label="Loading store">
            <i />
            <i />
            <i />
          </div>
        ) : (
          <p role="alert">
            <Ui text="Store data unavailable." />{" "}
            <button className="ms-outline" onClick={() => void load()}>
              <Ui text="Try again" />
            </button>
          </p>
        ))}
      {tab === "Storefront" ? (
        <>
          <h2><Ui text="Store pages" /></h2>
          {(!shop || !cart) && (
            <div className="ps-callout">
              <ShoppingBag />
              <span><Ui text="Add the missing store blocks to your website draft." /></span>
              <button className="ms-blue" onClick={setup}>
                <Ui text="Set up storefront" />
              </button>
            </div>
          )}
          {storefront.map(
            ({ page, label, icon: Icon }) =>
              page && (
                <section className="ms-line" key={label}>
                  <Icon />
                  <span>{label}</span>
                  <b>{page.title}</b>
                  <button onClick={() => design(page.id)}>
                    <Ui text="Edit layout" /> <ChevronRight />
                  </button>
                </section>
              ),
          )}
          <p>
            <Ui text="Product cards use your catalog. Publish the shop page and the products you want to sell together." />
          </p>
        </>
      ) : tab === "Catalog" ? (
        <>
          {!products.length && (
            <div className="ps-empty">
              <ShoppingBag />
              <h2>{query ? "No matching products" : "Add your first product"}</h2>
              {query ? (
                <button onClick={() => search("")}><Ui text="Clear search" /></button>
              ) : (
                <>
                  <p>
                    <Ui text="Sell physical products or digital downloads. Your first product adds the shop and cart to the draft." />
                  </p>
                  <button className="ms-outline" onClick={() => show("Storefront")}>
                    <Ui text="Store pages" /> <ChevronRight />
                  </button>
                </>
              )}
            </div>
          )}
          {!!products.length && (
            <div className="ps-collection">
              <ContentTable
                kind="product"
                matches={products}
                {...catalog}
                docs={docs}
                select={open}
                open={design}
                details={(d) => (
                  <div className="ps-stock">
                    {d.data.digital === "yes" && (
                      <small>
                        {d.data.file
                          ? "Download attached"
                          : "Attach a download in product settings"}
                      </small>
                    )}
                    {d.data.digital !== "yes" &&
                      variants(d).map((v) => {
                        const sku = d.id + ":" + v,
                          available = report?.stock.find((x) => x.sku === sku)?.available || 0
                        return (
                          <div key={sku} className="ms-line">
                            <span>
                              {v} ·{" "}
                              {report
                                ? available + " available"
                                : pending
                                  ? "Checking stock…"
                                  : "Stock unavailable"}
                            </span>
                            {editSku === sku ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault()
                                  const count = Number(new FormData(e.currentTarget).get("stock"))
                                  edit("")
                                  void load({ action: "stock", sku, available: count })
                                }}
                              >
                                <input
                                  required
                                  autoFocus
                                  aria-label="Stock excluding held units"
                                  type="number"
                                  min="0"
                                  max="10000000"
                                  name="stock"
                                  defaultValue={available}
                                />
                                <button disabled={pending} className="ms-blue">
                                  <Ui text="Save stock" />
                                </button>
                                <button type="button" onClick={() => edit("")}>
                                  <Ui text="Cancel" />
                                </button>
                              </form>
                            ) : (
                              <button disabled={pending || !report} onClick={() => edit(sku)}>
                                <Ui text="Set stock" />
                              </button>
                            )}
                          </div>
                        )
                      })}
                  </div>
                )}
              />
            </div>
          )}
        </>
      ) : tab === "Settings" ? (
        <>
          <section>
            <h2><Ui text="Currency and tax" /></h2>
            {config("currency", "Currency", ["EUR", "GBP", "CHF", "PLN", "SEK", "DKK", "NOK"])}
            {config("vat", "VAT %")}
            {config("vat_GR", "Greece VAT %")}
            <details>
              <summary><Ui text="Destination VAT overrides" /></summary>
              {countries
                .filter((c) => c !== "GR")
                .map((c) => config("vat_" + c, destinationName(c) + " VAT %"))}
            </details>
          </section>
          <ShippingRates
            value={docs.site.data.shipping || ""}
            currency={docs.site.data.currency || "EUR"}
            change={(rates) =>
              change((next) => {
                next.site.data.shipping = rates
              })
            }
          />
          <section>
            <h2><Ui text="Payment accounts" /></h2>
            {report?.providers.map((p) => (
              <div className="ms-line" key={p.name}>
                <span>
                  {p.name} · {p.mode}
                </span>
                {p.mode !== "disabled" && (
                  <button onClick={() => load({ action: "toggle", name: p.name })}>
                    {p.paused ? "Enable" : "Pause"}
                  </button>
                )}
              </div>
            ))}
            <small><Ui text="Merchant credentials and live approval are managed on the server." /></small>
          </section>
        </>
      ) : tab === "Orders" ? (
        pending || !report ? null : !orders.length ? (
          <p>
            {query || state ? "No matching orders." : "Orders will appear here after checkout."}
          </p>
        ) : (
          orders.map((o) => (
            <section className="ms-section" key={o.id}>
              <b>
                {o.state} · {currency(o.total, o.currency)}
              </b>
              <p>
                {o.buyer.name} · {o.buyer.email} · {o.buyer.address} {o.buyer.country}
              </p>
              {o.lines.map((l, i) => (
                <div key={i}>
                  {l.qty} × {l.name} · {l.variant}
                </div>
              ))}
              <small>
                {new Date(o.createdAt).toLocaleString()} <Ui text="· Shipping" />{" "}
                {currency(o.shipping, o.currency)} <Ui text="· VAT" /> {currency(o.tax, o.currency)}
              </small>
              {report?.payments
                .filter((p) => p.orderId === o.id)
                .map((p, i) => (
                  <small key={i}>
                    {p.provider} · {p.mode} · {p.state}
                  </small>
                ))}
              <small>
                {o.id} {o.tracking}
              </small>
              <button onClick={() => load({ action: "verify", id: o.id })}><Ui text="Verify payment" /></button>
              {o.state === "paid" &&
                o.lines.some((l) => !l.file) &&
                (dispatch === o.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      const tracking = String(new FormData(e.currentTarget).get("tracking")).trim()
                      if (tracking) {
                        shipping("")
                        void load({ action: "ship", id: o.id, tracking })
                      }
                    }}
                  >
                    <input
                      required
                      name="tracking"
                      autoFocus
                      maxLength={200}
                      aria-label="Tracking reference"
                      placeholder="Tracking reference"
                    />
                    <button className="ms-blue"><Ui text="Confirm shipment" /></button>
                    <button type="button" onClick={() => shipping("")}>
                      <Ui text="Cancel" />
                    </button>
                  </form>
                ) : (
                  <button onClick={() => shipping(o.id)}><Ui text="Mark shipped" /></button>
                ))}
              {["shipped", "paid"].includes(o.state) && (
                <button
                  onClick={() =>
                    confirm("Record a completed provider refund and revoke downloads?") &&
                    load({ action: "refund", id: o.id })
                  }
                >
                  <Ui text="Record refund" />
                </button>
              )}
            </section>
          ))
        )
      ) : tab === "Customers" ? (
        pending || !report ? null : !report.customers.length ? (
          <p>{query ? "No matching customers." : "Customers will appear here after checkout."}</p>
        ) : (
          report.customers.map((person) => (
            <section className="ms-line ps-person" key={person.email}>
              <span>
                <b>{person.name}</b>
                <small>{person.email}</small>
              </span>
              <span>
                {person.count} {person.count === 1 ? "order" : "orders"}
                <small><Ui text="Last order ·" /> {person.date}</small>
              </span>
              <button onClick={() => show("Orders", person.email)}>
                <Ui text="View orders" /> <ChevronRight />
              </button>
            </section>
          ))
        )
      ) : report && !report.events.length ? (
        <p><Ui text="No store events or messages yet." /></p>
      ) : (
        report?.events.map((e) => (
          <section key={e.id} className="ms-section">
            <strong>
              {e.kind} {e.delivery}
            </strong>
            {Object.entries(e.data)
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <p key={k} style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>
                  {k} · {String(v)}
                </p>
              ))}
            {["queued", "failed"].includes(e.delivery) && (
              <button onClick={() => load({ action: "send", id: e.id })}><Ui text="Send notification" /></button>
            )}
          </section>
        ))
      )}
    </div>
  )
}
