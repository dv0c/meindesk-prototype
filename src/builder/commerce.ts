import {validateAnswers} from "./formFields"
import { prismaClient as db } from "@/lib/prisma-client"
import { nanoid } from "nanoid"
import { z } from "zod"
import { quote, type Purchase } from "./cart"
import { begin, merchant, methods, receipt, names } from "./payments"
import { json, published } from "./repository"
import { walk, type Library } from "./model"
import type { StudioOrder } from "@/generated/client"

export const buyer = z.object({
  email: z.string().email().max(254),
  name: z.string().trim().min(1).max(120),
  address: z.string().max(500).default(""),
  country: z.string().length(2),
})
export const purchase = z.object({
  cart: z.array(z.object({ product: z.string(), qty: z.number().int(), variant: z.string() })),
  buyer,
  price: z.string(),
})
export function priceKey(value: ReturnType<typeof quote>) {
  return JSON.stringify([
    value.currency,
    value.shipping,
    value.tax,
    ...value.lines.map((l) => [l.sku, l.price, l.qty]),
  ])
}
export async function expire(siteId: string) {
  const past = await db.studioOrder.findMany({
    where: { siteId, state: "pending", expires: { lte: new Date() } },
  })
  for (const order of past) await releaseStock(order, "expired")
}
async function releaseStock(order: StudioOrder, state: string) {
  await db.$transaction(async (tx) => {
    const result = await tx.studioOrder.updateMany({
      where: { id: order.id, state: "pending" },
      data: { state },
    })
    if (!result.count) return
    for (const item of order.lines as unknown as Purchase[])
      if (!item.file)
        await tx.studioStock.update({
          where: { siteId_sku: { siteId: order.siteId, sku: item.sku } },
          data: { available: { increment: item.qty } },
        })
  })
}
export async function reserve(siteId: string, docs: Library, data: z.infer<typeof purchase>) {
  const value = quote(docs, data.cart, data.buyer.country)
  if (data.price !== priceKey(value)) throw Error("Prices changed. Review the cart again.")
  if (value.lines.some((l) => !l.file) && !data.buyer.address.trim())
    throw Error("Enter your shipping address")
  return db.$transaction(async (tx) => {
    for (const item of value.lines)
      if (!item.file) {
        const result = await tx.studioStock.updateMany({
          where: { siteId, sku: item.sku, available: { gte: item.qty } },
          data: { available: { decrement: item.qty } },
        })
        if (!result.count) throw Error("Out of stock")
      }
    return tx.studioOrder.create({
      data: {
        ...value,
        siteId,
        buyer: data.buyer,
        lines: json(value.lines),
        attempts: [],
        token: nanoid(42),
        state: "pending",
        expires: new Date(Date.now() + 1800000),
      },
    })
  })
}
export async function confirmPayment(siteId: string, id: string, receipt: string) {
  return db.$transaction(async (tx) => {
    const a = await tx.studioPayment.findFirstOrThrow({ where: { siteId, id } })
    if (a.receipt === receipt) return
    const changed = await tx.studioOrder.updateMany({
      where: { siteId, id: a.orderId, state: "pending" },
      data: { state: "paid" },
    })
    await tx.studioPayment.update({
      where: { id },
      data: { receipt, state: changed.count ? "paid" : "review" },
    })
    await tx.studioEvent.create({
      data: {
        siteId,
        kind: changed.count ? "confirmation" : "payment review",
        delivery: "queued",
        data: { order: a.orderId, payment: id },
      },
    })
  })
}
export async function reconcile(siteId: string, orderId: string, transaction?: string) {
  const order = await db.studioOrder.findFirstOrThrow({ where: { siteId, id: orderId } })
  const pending = await db.studioPayment.findMany({ where: { siteId, orderId, state: "pending" } })
  for (const attempt of pending) {
    try {
      const current = await db.studioOrder.findUniqueOrThrow({ where: { id: order.id } })
      const proof = await receipt(current, attempt, transaction)
      if (proof) await confirmPayment(siteId, attempt.id, proof)
    } catch {
      await db.studioEvent.create({
        data: {
          siteId,
          kind: "verification failed",
          data: { order: orderId, attempt: attempt.id },
        },
      })
    }
  }
  return db.studioOrder.findUniqueOrThrow({ where: { id: orderId } })
}
export async function sendEvent(siteId: string, id: string) {
  const target = merchant(siteId).notify
  if (!target?.startsWith("https://")) throw Error("Configure a notification destination first")
  const row = await db.studioEvent.findFirstOrThrow({ where: { siteId, id } })
  const lock = await db.studioEvent.updateMany({
    where: { id, delivery: { in: ["queued", "failed"] } },
    data: { delivery: "sending" },
  })
  if (!lock.count) return
  const order =
    row.kind === "confirmation"
      ? await db.studioOrder.findFirst({
          where: { siteId, id: String((row.data as { order: string }).order) },
          select: { id: true, buyer: true, total: true, currency: true },
        })
      : null
  const result = await fetch(target, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": id },
    body: JSON.stringify({ event: row, order }),
    redirect: "error",
    signal: AbortSignal.timeout(6000),
  }).catch(() => null)
  await db.studioEvent.update({ where: { id }, data: { delivery: result?.ok ? "sent" : "failed" } })
}
async function pausedProviders(siteId: string) {
  const event = await db.studioEvent.findFirst({
    where: { siteId, kind: "checkout settings" },
    orderBy: { createdAt: "desc" },
  })
  return (event?.data as { paused?: string[] } | undefined)?.paused || []
}
export async function manage(siteId: string, input?: Record<string, unknown>) {
  await expire(siteId)
  let paused = await pausedProviders(siteId)
  if (input?.action === "toggle") {
    const provider = z.enum(names).parse(input.name)
    paused = paused.includes(provider)
      ? paused.filter((p) => p !== provider)
      : [...paused, provider]
    await db.studioEvent.create({ data: { siteId, kind: "checkout settings", data: { paused } } })
  }
  if (input?.action === "stock") {
    const { sku, available } = z
      .object({ sku: z.string().min(1), available: z.number().int().min(0).max(10000000) })
      .parse(input)
    await db.studioStock.upsert({
      where: { siteId_sku: { siteId, sku } },
      create: { siteId, sku, available },
      update: { available },
    })
  }
  if (input?.action === "ship")
    await db.studioOrder.updateMany({
      where: { siteId, id: String(input.id), state: "paid" },
      data: { state: "shipped", tracking: z.string().min(1).max(200).parse(input.tracking) },
    })
  if (input?.action === "refund")
    await db.studioOrder.updateMany({
      where: { siteId, id: String(input.id), state: { in: ["paid", "shipped"] } },
      data: { state: "refunded" },
    })
  if (input?.action === "verify") await reconcile(siteId, String(input.id))
  if (input?.action === "send") await sendEvent(siteId, String(input.id))
  const page = z
    .number()
    .int()
    .min(0)
    .max(100000)
    .parse(input?.page ?? 0)
  const size = 50
  const query = z
    .string()
    .trim()
    .max(254)
    .parse(input?.query ?? "")
  const state = z
    .string()
    .max(40)
    .parse(input?.state ?? "")
  const byCustomer = input?.view === "Customers"
  const sort = [{ createdAt: "desc" as const }, { id: "desc" as const }]
  const where = { siteId, ...(state && !byCustomer ? { state } : {}) }
  // Buyer and line items are JSON. Match them before pagination, scoped to this site.
  const text = { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" }
  const search = {
    siteId: { $oid: siteId },
    ...(state && !byCustomer ? { state } : {}),
    ...(query
      ? {
          $or: [
            { "buyer.email": text },
            { "buyer.name": text },
            ...(byCustomer
              ? []
              : [
                  { "lines.name": text },
                  { "lines.variant": text },
                  { tracking: text },
                  ...(/^[a-f0-9]{24}$/i.test(query) ? [{ _id: { $oid: query } }] : []),
                ]),
          ],
        }
      : {}),
  }
  async function matchingOrders() {
    if (byCustomer) return []
    if (!query)
      return db.studioOrder.findMany({ where, orderBy: sort, skip: page * size, take: size + 1 })
    const ids = (await db.studioOrder.aggregateRaw({
      pipeline: [
        { $match: search },
        { $sort: { createdAt: -1, _id: -1 } },
        { $skip: page * size },
        { $limit: size + 1 },
        { $project: { _id: 0, id: { $toString: "$_id" } } },
      ],
    })) as unknown as { id: string }[]
    return db.studioOrder.findMany({
      where: { ...where, id: { in: ids.map((r) => r.id) } },
      orderBy: sort,
    })
  }
  const customers = byCustomer
    ? ((await db.studioOrder.aggregateRaw({
        pipeline: [
          { $match: { siteId: { $oid: siteId } } },
          { $sort: { createdAt: -1, _id: -1 } },
          {
            $group: {
              _id: { $toLower: "$buyer.email" },
              name: { $first: "$buyer.name" },
              lastOrder: { $first: "$createdAt" },
              count: { $sum: 1 },
            },
          },
          ...(query ? [{ $match: { $or: [{ _id: text }, { name: text }] } }] : []),
          { $sort: { lastOrder: -1, _id: 1 } },
          { $skip: page * size },
          { $limit: size + 1 },
          {
            $project: {
              _id: 0,
              email: "$_id",
              name: 1,
              count: 1,
              date: { $dateToString: { date: "$lastOrder", format: "%Y-%m-%d" } },
            },
          },
        ],
      })) as unknown as { name: string; email: string; count: number; date: string }[])
    : []
  const [stock, result, events, counts] = await Promise.all([
    db.studioStock.findMany({ where: { siteId } }),
    matchingOrders(),
    db.studioEvent.findMany({ where: { siteId }, orderBy: { createdAt: "desc" }, take: 150 }),
    db.studioOrder.groupBy({
      by: ["state", "currency"],
      where: { siteId },
      _count: { _all: true },
      _sum: { total: true },
    }),
  ])
  const orders = result.slice(0, size)
  const payments = await db.studioPayment.findMany({
    where: { siteId, orderId: { in: orders.map((o) => o.id) } },
    orderBy: { createdAt: "desc" },
    select: { orderId: true, provider: true, state: true, mode: true },
  })
  return {
    page,
    summary: counts.map((c) => ({
      state: c.state,
      currency: c.currency,
      count: c._count._all,
      total: c._sum.total || 0,
    })),
    hasNext: (byCustomer ? customers : result).length > size,
    customers: customers.slice(0, size),
    stock,
    orders: orders.map(({ token, ...o }) => o),
    events,
    payments,
    providers: names.map((name) => ({
      name,
      paused: paused.includes(name),
      mode: methods(siteId, "EUR").includes(name)
        ? merchant(siteId).providers?.[name]?.mode
        : "disabled",
    })),
  }
}
export async function checkout(siteId: string, input: Record<string, unknown>) {
  const docs = await published(siteId)
  if (!docs) throw Error("Store unavailable")
  if (input.op === "form") {
    const data = buyer
      .pick({ name: true, email: true })
      .extend({
        message: z.string().trim().min(1).max(4000),
        id: z.string(),
        extra: z.string().max(200).optional(),
        company_url: z.literal(""),
      })
      .parse(input)
    const form = Object.values(docs)
      .flatMap((d) => walk(d.nodes))
      .find((n) => n.id === data.id && n.type === "Form")
    if (!form) throw Error("Unknown form")
    const answers=validateAnswers(form.p,input)
    const event={...data,...(answers.length?{answers:answers.map(a=>a.label+" · "+a.value).join("\n")}:{})}
    await db.studioEvent.create({ data: { siteId, kind: "message", data:event, delivery: "queued" } })
    return { ok: true }
  }
  await expire(siteId)
  const paused = await pausedProviders(siteId)
  const providers = methods(siteId, docs.site.data.currency).filter((p) => !paused.includes(p))
  if (input.op === "availability") {
    const rows = (await db.studioStock.findMany({ where: { siteId } })).filter(
      (row) => docs[row.sku.split(":")[0]]?.kind === "product",
    )
    return { providers, stock: Object.fromEntries(rows.map((r) => [r.sku, r.available])) }
  }
  if (input.op === "reserve") {
    if (!providers.length) throw Error("Checkout is unavailable")
    const order = await reserve(siteId, docs, purchase.parse(input))
    return { token: order.token }
  }
  const order = await db.studioOrder.findFirstOrThrow({
    where: { siteId, token: z.string().length(42).parse(input.token) },
  })
  if (input.op === "cancel") {
    await releaseStock(order, "cancelled")
    return { ok: true }
  }
  if (input.op === "status") {
    const current = await reconcile(siteId, order.id, String(input.transaction || ""))
    return {
      state: current.state,
      total: current.total,
      currency: current.currency,
      tracking: current.tracking,
      downloads: ["paid", "shipped"].includes(current.state)
        ? (current.lines as unknown as Purchase[])
            .filter((l) => l.file)
            .map((l) => ({ name: l.name, file: l.file }))
        : [],
    }
  }
  if (input.op !== "pay" || order.state !== "pending") throw Error("Check order status")
  const provider = z.enum(names).parse(input.provider)
  if (!providers.includes(provider)) throw Error("Payment method unavailable")
  if ((await db.studioPayment.count({ where: { orderId: order.id } })) >= 5)
    throw Error("Too many payment attempts")
  const next = await begin(order, provider, nanoid())
  await db.studioPayment.create({
    data: {
      siteId,
      orderId: order.id,
      reference: next.reference,
      mode: next.mode,
      provider,
      state: "pending",
    },
  })
  return { url: next.url }
}
