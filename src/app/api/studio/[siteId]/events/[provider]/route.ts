import { merchant, providerJSON } from "@/builder/payments"
import { reconcile } from "@/builder/commerce"
import { rateLimit, getClientIdentifier } from "@/lib/security/rate-limit"
import { db } from "@/lib/db"
type Args = { params: Promise<{ siteId: string; provider: string }> }
export async function GET(_req: Request, { params }: Args) {
  const { siteId, provider } = await params
  const key = merchant(siteId).providers?.Viva?.verificationKey
  if (provider !== "Viva" || !key) return new Response(null, { status: 404 })
  return Response.json({ Key: key })
}
// Provider events are hints only. The server verifies payment against its own stored attempt.
export async function POST(req: Request, { params }: Args) {
  const { siteId, provider } = await params
  if (!rateLimit("notify:" + siteId + getClientIdentifier(req), 90, 60000))
    return new Response(null, { status: 429 })
  const event = providerJSON(await req.text())
  const reference = String(
    provider === "Stripe"
      ? event.data?.object?.id
      : provider === "PayPal"
        ? event.resource?.supplementary_data?.related_ids?.order_id || event.resource?.id
        : event.EventData?.OrderCode,
  )
  const payment = await db.studioPayment.findFirst({ where: { siteId, provider, reference } })
  if (payment) await reconcile(siteId, payment.orderId, event.EventData?.TransactionId)
  return Response.json({ received: true })
}
