import { NextResponse } from "next/server"
import {
  addDomainToVercel,
  getDomainResponse,
  getConfigResponse,
  verifyDomain,
  removeDomainFromVercel,
} from "@/lib/vercel"
import { db as prisma } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"
import { revalidateTag } from "next/cache"

async function ownerSite(siteId: string) {
  const session = await getAuthSession()
  if (!session?.user?.id || !/^[a-f0-9]{24}$/i.test(siteId)) return null
  return prisma.site.findFirst({
    where: { id: siteId, userId: session.user.id },
    select: { id: true, subdomain: true, url: true },
  })
}
function valid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(value) &&
    value !== "meindesk.gr" &&
    !value.endsWith(".meindesk.gr")
  )
}

export async function POST(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { domain } = await req.json()
  const { siteId } = await params

  // Basic validation
  if (!valid(domain)) {
    return new NextResponse("Domain is required", { status: 400 })
  }

  // Check site ownership/access
  const site = await ownerSite(siteId)
  if (!site) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  try {
    const response = await addDomainToVercel(domain)

    if (response.error) {
      return new NextResponse(response.error.message, { status: 422 })
    }

    // Update DB to reflect the new custom domain
    // NOTE: This replaces the existing URL. If multiple domains are needed, schema change is required.
    await prisma.site.update({
      where: { id: siteId },
      data: { url: domain },
    })

    revalidateTag("active-team", { expire: 0 })
    return NextResponse.json(response)
  } catch (error) {
    console.error("Error adding domain:", error)
    return new NextResponse("Failed to add domain", { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params
  const { searchParams } = new URL(req.url)
  const domain = searchParams.get("domain")

  if (!valid(domain)) {
    return new NextResponse("Domain is required", { status: 400 })
  }

  const site = await ownerSite(siteId)
  if (!site) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  if (site.url !== domain)
    return new NextResponse("Domain is not connected to this website", { status: 404 })
  try {
    const response = await removeDomainFromVercel(domain)
    if (response.error) return new NextResponse(response.error.message, { status: 422 })

    // Clear URL in DB if it matches
    // Note: We might want to reset to default subdomain URL instead of empty string if possible
    // For now, we only clear if it matches exactly what we deleted
    if (site.url === domain) {
      await prisma.site.update({
        where: { id: siteId },
        data: { url: `${site.subdomain}.meindesk.gr` }, // Reset to default subdomain
      })
    }

    revalidateTag("active-team", { expire: 0 })
    return NextResponse.json(response)
  } catch (error) {
    console.error("Error removing domain:", error)
    return new NextResponse("Failed to remove domain", { status: 500 })
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const { searchParams } = new URL(req.url)
  const domain = searchParams.get("domain")
  const { siteId } = await params

  if (!valid(domain)) {
    return new NextResponse("Domain is required", { status: 400 })
  }

  const site = await ownerSite(siteId)
  if (!site) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  if (site.url !== domain)
    return new NextResponse("Domain is not connected to this website", { status: 404 })
  try {
    const [domainResponse, configResponse] = await Promise.all([
      getDomainResponse(domain),
      getConfigResponse(domain),
    ])

    if (domainResponse.error) {
      return NextResponse.json({
        status: "Invalid",
        domainJson: domainResponse,
        configJson: configResponse,
      })
    }

    // Attempt verify if not verified
    let verificationResponse = null
    if (!domainResponse.verified) {
      verificationResponse = await verifyDomain(domain)
    }

    return NextResponse.json({
      status:
        (domainResponse.verified || verificationResponse?.verified) && !configResponse.error
          ? "Valid"
          : "Invalid",
      domainJson: domainResponse,
      configJson: configResponse,
      verificationJson: verificationResponse,
    })
  } catch (error) {
    console.error("Error verifying domain:", error)
    return new NextResponse("Failed to get domain info", { status: 500 })
  }
}
