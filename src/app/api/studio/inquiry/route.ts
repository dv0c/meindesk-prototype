import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

interface InquiryPayload {
  name?: string
  email?: string
  phone?: string
  company?: string
  interest?: string
  industry?: string
  features?: string[] | string
  pages?: string
  assets?: string[] | string
  domain?: string
  timeline?: string
  budget?: string
  preferredContact?: string
  demo?: string
  packageId?: string
  selectedItem?: string
  message?: string
  website?: string
  source?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLen)
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => sanitize(v, 80)).filter(Boolean).slice(0, 20)
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 20)
  }
  return []
}

function resolveSource(source: string, interest: string): "start" | "contact" {
  if (source === "contact" || source === "start") return source
  if (interest === "contact") return "contact"
  return "start"
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as InquiryPayload

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, referenceId: "MD-OK" })
    }

    const name = sanitize(body.name, 120)
    const email = sanitize(body.email, 160)
    const phone = sanitize(body.phone, 40)
    const company = sanitize(body.company, 160)
    const interest = sanitize(body.interest, 100)
    const industry = sanitize(body.industry, 100)
    const features = asList(body.features)
    const pages = sanitize(body.pages, 40)
    const assets = asList(body.assets)
    const domain = sanitize(body.domain, 120)
    const timeline = sanitize(body.timeline, 80)
    const budget = sanitize(body.budget, 80)
    const preferredContact = sanitize(body.preferredContact, 40)
    const demo = sanitize(body.demo, 80)
    const packageId = sanitize(body.packageId, 80)
    const selectedItem = sanitize(body.selectedItem, 200)
    const message = sanitize(body.message, 4000)
    const source = resolveSource(sanitize(body.source, 20), interest)

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please provide your name." }, { status: 400 })
    }

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      )
    }

    if (!message || message.length < 8) {
      return NextResponse.json(
        { error: "Please share a few details about your project." },
        { status: 400 }
      )
    }

    const referenceId = `MD-${Date.now().toString(36).toUpperCase().slice(-6)}`
    const submittedAt = new Date().toISOString()

    try {
      if (typeof db.studioInquiry?.create !== "function") {
        throw new Error("StudioInquiry model unavailable on Prisma client")
      }
      await db.studioInquiry.create({
        data: {
          referenceId,
          source,
          name,
          email,
          phone: phone || null,
          company: company || null,
          interest: interest || null,
          industry: industry || null,
          features,
          pages: pages || null,
          assets,
          domain: domain || null,
          timeline: timeline || null,
          budget: budget || null,
          preferredContact: preferredContact || null,
          demo: demo || null,
          packageId: packageId || null,
          selectedItem: selectedItem || null,
          message,
        },
      })
    } catch (persistErr) {
      // Do not block the lead — still email + notify below.
      console.error("[MEINDESK Studio Inquiry] Persist error:", persistErr)
    }

    const resendApiKey = process.env.RESEND_API_KEY
    const targetEmail = process.env.STUDIO_CONTACT_EMAIL || "hello@meindesk.gr"
    const fromEmail =
      process.env.STUDIO_FROM_EMAIL || "MEINDESK Studio <onboarding@resend.dev>"

    const textBody = [
      `Reference: ${referenceId}`,
      `Date: ${submittedAt}`,
      `Source: ${source}`,
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      company ? `Company: ${company}` : null,
      preferredContact ? `Preferred contact: ${preferredContact}` : null,
      interest ? `Interest / Type: ${interest}` : null,
      industry ? `Industry: ${industry}` : null,
      demo ? `Demo: ${demo}` : null,
      packageId ? `Package: ${packageId}` : null,
      selectedItem ? `Selected: ${selectedItem}` : null,
      features.length ? `Features: ${features.join(", ")}` : null,
      pages ? `Pages: ${pages}` : null,
      assets.length ? `Assets: ${assets.join(", ")}` : null,
      domain ? `Domain: ${domain}` : null,
      timeline ? `Timeline: ${timeline}` : null,
      budget ? `Budget: ${budget}` : null,
      "",
      "Message:",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n")

    if (resendApiKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [targetEmail],
            reply_to: email,
            subject: `[MEINDESK Studio] ${interest || "Inquiry"} ${selectedItem ? `— ${selectedItem}` : ""} (${name})`.trim(),
            text: textBody,
          }),
        })
      } catch (emailErr) {
        console.error("[MEINDESK Studio Inquiry] Email forward error:", emailErr)
      }
    } else {
      console.info("[MEINDESK Studio Inquiry]", textBody)
    }

    // Prototype bell — ADMIN users only
    try {
      const admins = await db.user.findMany({
        where: { role: "ADMIN" },
        select: { id: true },
      })

      if (admins.length > 0) {
        const summaryParts = [
          name,
          email,
          interest || null,
          industry || null,
          demo ? `demo:${demo}` : null,
        ].filter(Boolean)

        await Promise.all(
          admins.map((admin) =>
            db.notification.create({
              data: {
                userId: admin.id,
                title: `Νέο Studio brief · ${referenceId}`,
                message: summaryParts.join(" · "),
                type: "SYSTEM",
                link: "/studio",
                senderId: null,
                metadata: {
                  source: "studio-inquiry",
                  inquirySource: source,
                  referenceId,
                  name,
                  email,
                  phone: phone || null,
                  company: company || null,
                  interest: interest || null,
                  industry: industry || null,
                  demo: demo || null,
                  packageId: packageId || null,
                  timeline: timeline || null,
                  budget: budget || null,
                },
              },
            })
          )
        )
      }
    } catch (notifyErr) {
      console.error("[MEINDESK Studio Inquiry] Admin notify error:", notifyErr)
    }

    return NextResponse.json({ ok: true, referenceId })
  } catch {
    return NextResponse.json(
      {
        error:
          "Unable to process inquiry. Please call +30 698 687 1900 or email hello@meindesk.gr.",
      },
      { status: 500 }
    )
  }
}
