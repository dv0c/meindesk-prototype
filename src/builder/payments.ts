import type { StudioOrder, StudioPayment } from "@/generated/client"
export const names = ["Stripe", "PayPal", "Viva"] as const
type Credentials = {
  mode: "test" | "live"
  secret: string
  client?: string
  source?: string
  verificationKey?: string
  enabled?: boolean
  approved?: boolean
}
export function merchant(siteId: string) {
  const stores = JSON.parse(process.env.MEINDESK_MERCHANTS || "{}")
  return (stores[siteId] || {}) as {
    origin?: string
    notify?: string
    providers?: Record<string, Credentials>
  }
}
function account(siteId: string, name: string) {
  const m = merchant(siteId),
    c = m.providers?.[name]
  if (
    !names.some((n) => n === name) ||
    !c?.secret ||
    !m.origin ||
    !["test", "live"].includes(c.mode) ||
    (c.mode === "live" && (!c.approved || !m.origin.startsWith("https://")))
  )
    return
  if (
    name === "Stripe"
      ? !c.secret.startsWith("sk_" + c.mode + "_")
      : !c.client || (name === "Viva" && !c.source)
  )
    return
  return c
}
export function methods(siteId: string, currency: string) {
  return names.filter((n) => account(siteId, n)?.enabled && (n !== "Viva" || currency === "EUR"))
}
// Some checkout IDs exceed the precision of JavaScript numbers.
export function providerJSON(raw: string) {
  return JSON.parse(raw.replace(/("orderCode"\s*:\s*)(\d{16,})(?=\s*[,}])/gi, '$1"$2"'))
}
async function call(
  url: string,
  authorization: string,
  body?: object,
  key?: string,
  paypal = false,
) {
  const form = body instanceof URLSearchParams
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: authorization,
      "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json",
      ...(key ? { [paypal ? "PayPal-Request-Id" : "Idempotency-Key"]: key } : {}),
    },
    body: form ? body : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(14000),
  })
  if (!response.ok) throw Error("Payment provider unavailable")
  return providerJSON(await response.text())
}
async function api(c: Credentials, provider: string) {
  if (provider === "Stripe")
    return { base: "https://api.stripe.com/v1/checkout/sessions", auth: "Bearer " + c.secret }
  const pp = provider === "PayPal",
    test = c.mode === "test"
  const base = pp
    ? "https://api-m." + (test ? "sandbox." : "") + "paypal.com"
    : "https://" + (test ? "demo-" : "") + "api.vivapayments.com"
  const token = await call(
    pp
      ? base + "/v1/oauth2/token"
      : "https://" + (test ? "demo-" : "") + "accounts.vivapayments.com/connect/token",
    "Basic " + Buffer.from(c.client + ":" + c.secret).toString("base64"),
    new URLSearchParams({ grant_type: "client_credentials" }),
  )
  return {
    base: base + (pp ? "/v2/checkout/orders" : "/checkout/v2"),
    auth: "Bearer " + token.access_token,
  }
}
export async function begin(order: StudioOrder, provider: string, key: string) {
  const { siteId, currency, total } = order
  const c = account(siteId, provider)
  if (!c || !methods(siteId, currency).some((n) => n === provider))
    throw Error("Payment method unavailable")
  const { base, auth } = await api(c, provider)
  const back = merchant(siteId).origin + "/cart?payment="
  let reference: string, url: string
  if (provider === "Stripe") {
    const session = await call(
      base,
      auth,
      new URLSearchParams({
        mode: "payment",
        success_url: back + "return",
        cancel_url: back + "cancel",
        client_reference_id: order.id,
        "line_items[0][price_data][currency]": currency.toLowerCase(),
        "line_items[0][price_data][unit_amount]": String(total),
        "line_items[0][price_data][product_data][name]": "Order " + order.id,
        "line_items[0][quantity]": "1",
      }),
      key,
    )
    reference = session.id
    url = session.url
  } else if (provider === "PayPal") {
    const intent = await call(
      base,
      auth,
      {
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: order.id,
            amount: { currency_code: currency, value: (total / 100).toFixed(2) },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              return_url: back + "return",
              cancel_url: back + "cancel",
              shipping_preference: "NO_SHIPPING",
            },
          },
        },
      },
      key,
      true,
    )
    reference = intent.id
    url = intent.links.find((l: { rel: string }) =>
      ["approve", "payer-action"].includes(l.rel),
    )?.href
  } else {
    const result = await call(base + "/orders", auth, {
      amount: total,
      sourceCode: c.source,
      merchantTrns: order.id,
      paymentTimeout: 1800,
    })
    reference = String(result.orderCode)
    url =
      "https://" +
      (c.mode === "test" ? "demo" : "www") +
      ".vivapayments.com/web/checkout?ref=" +
      reference
  }
  if (!url?.startsWith("https://") || !reference || reference === "undefined")
    throw Error("Invalid checkout response")
  return { reference, url, mode: c.mode }
}
// Return URLs and notifications only trigger an authenticated provider lookup.
export async function receipt(order: StudioOrder, attempt: StudioPayment, transaction?: string) {
  const { reference, provider } = attempt,
    c = account(order.siteId, provider)
  if (!c || c.mode !== attempt.mode) return
  const { base, auth } = await api(c, provider)
  const url = base + "/" + encodeURIComponent(reference)
  if (provider === "Stripe") {
    const s = await call(url, auth)
    if (
      s.client_reference_id === order.id &&
      s.id === reference &&
      s.amount_total === order.total &&
      s.currency === order.currency.toLowerCase() &&
      s.payment_status === "paid" &&
      s.payment_intent &&
      s.livemode === (c.mode === "live")
    )
      return String(s.payment_intent)
  } else if (provider === "PayPal") {
    let s = await call(url, auth)
    if (s.status === "APPROVED" && order.state === "pending" && order.expires > new Date())
      s = await call(url + "/capture", auth, {}, attempt.id, true)
    const u = s.purchase_units?.[0],
      payment = u?.payments?.captures?.[0]
    if (
      s.id === reference &&
      u?.reference_id === order.id &&
      payment?.status === "COMPLETED" &&
      payment.id &&
      payment.amount.currency_code === order.currency &&
      Math.round(Number(payment.amount.value) * 100) === order.total
    )
      return String(payment.id)
  } else if (transaction && /^[a-f0-9-]{36}$/i.test(transaction)) {
    const s = await call(base + "/transactions/" + transaction, auth)
    if (
      String(s.orderCode) === reference &&
      s.statusId === "F" &&
      String(s.currencyCode) === "978" &&
      order.currency === "EUR" &&
      Math.round(Number(s.amount) * 100) === order.total
    )
      return transaction
  }
}
