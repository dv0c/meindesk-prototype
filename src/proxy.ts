import { proof, probePath } from "./lib/domain-check"
import { REMOVED_TEST_SUBDOMAINS } from "./lib/tenant-hosts"
import { NextRequest, NextResponse } from "next/server"
import { customSite } from "./lib/site-domains"
import { getCachedSiteIdBySubdomain } from "./lib/actions/helpers/cached-tenant"
import { getToken } from "next-auth/jwt"

// Define your application's base domain here
const APP_BASE_DOMAIN = process.env.NODE_ENV === "development" ? "localhost:3000" : "meindesk.gr"
const DEFAULT_TENANT_SUBDOMAIN = "prototype" // The slug for the default tenant app
/** Subdomains handled by other Vercel projects — do not rewrite as tenants here. */
const IGNORED_SUBDOMAINS = new Set(["demo"])
export async function proxy(req: NextRequest) {
  const url = req.nextUrl.clone()

  // The Sophia theme references these public files on both dashboard and tenant hosts.
  // Pass only the bundled asset names through, preserving tenant pages under /sophia.
  if (/^\/sophia\/(?:site\.css|[a-f0-9]{20}(?:-(?:640|828|1080|1920))?\.(?:jpg|png|svg|webp|woff2))$/.test(url.pathname)) {
    return NextResponse.next()
  }

  // Protect Admin Routes
  if (url.pathname.startsWith("/admin/themes")) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET })
    if (!token || token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url))
    }
  }

  const host = req.headers.get("host") || ""

  if (process.env.PROTOTYPE_HOST && host === process.env.PROTOTYPE_HOST) {
    if (url.pathname === "/") {
      url.pathname = "/prototype"
      return NextResponse.rewrite(url)
    }
    return NextResponse.next()
  }
  const hostname = host.toLowerCase().split(":")[0]
  const base = hostname === "localhost" || hostname.endsWith(".localhost") ? "localhost" : "meindesk.gr"
  const custom = hostname.includes(".") && hostname !== base && !hostname.endsWith("." + base)
  const normalizedSubdomain = custom
    ? null
    : hostname.endsWith("." + base)
      ? hostname.slice(0, -base.length - 1)
      : null
  const isNakedDomain = !custom && !normalizedSubdomain
  const isWWW = normalizedSubdomain === "www"

  // 2. Handle Naked Domain (Main/Marketing Site)
  if (isNakedDomain || isWWW) {
    // For naked domain, pass the default tenant subdomain for lookup
    const res = NextResponse.next()
    res.headers.set("x-tenant", DEFAULT_TENANT_SUBDOMAIN)
    return res
  }

  if (normalizedSubdomain && REMOVED_TEST_SUBDOMAINS.has(normalizedSubdomain)) {
    return new NextResponse("Not Found", { status: 404 })
  }

  // Reserved for other deployments (e.g. demo.meindesk.gr → separate Vercel project)
  if (normalizedSubdomain && IGNORED_SUBDOMAINS.has(normalizedSubdomain)) {
    return NextResponse.next()
  }

  // 3. Handle Tenant (Prototype or Custom)
  let tenantId: string | null = null
  const isPrototypeTenant = normalizedSubdomain === DEFAULT_TENANT_SUBDOMAIN

  // normalizedSubdomain is guaranteed non-null here
  try {
    const route = custom ? await customSite(hostname) : null
    if (route && url.pathname.startsWith(probePath)) {
      const nonce = url.pathname.slice(probePath.length)
      if (!/^[a-f0-9]{32}$/.test(nonce)) return new NextResponse(null, { status: 404 })
      return new NextResponse(null, {
        headers: {
          "Cache-Control": "no-store",
          "x-meindesk-route": proof(hostname, route.siteId, nonce),
        },
      })
    }
    if (route?.primary && route.primary !== hostname && ["GET", "HEAD"].includes(req.method)) {
      const destination = new URL("https://" + route.primary)
      destination.pathname = url.pathname
      destination.search = url.search
      return NextResponse.redirect(destination, {
        status: 301,
        headers: { "Cache-Control": "no-store" },
      })
    }
    const id = custom ? route?.siteId : await getCachedSiteIdBySubdomain(normalizedSubdomain!)

    if (id) {
      tenantId = id
    }
  } catch (err) {
    console.error("Tenant database resolution failed:", err)
    return new NextResponse("Internal Server Error", { status: 500 })
  }

  // 4. Perform Rewriting or 404
  if (!tenantId) {
    // Tenant (Prototype or Custom) not found in DB
    // Unknown tenant: a real 404. (Redirecting to /tenant-not-found matched
    // the [tenantId] route and produced 500s / Invalid ObjectID errors.)
    return new NextResponse("Not Found", { status: 404 })
  }

  // ✅ Rewrite the URL to the tenant route.
  // This now covers both 'prototype' and custom tenants dynamically.
  url.pathname = `/${tenantId}${url.pathname}`

  const requestHeaders = new Headers(req.headers)
  requestHeaders.set("x-tenant", tenantId)
  const res = NextResponse.rewrite(url, { request: { headers: requestHeaders } })
  res.headers.set("x-tenant", tenantId)
  return res
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|assets|images|tenant-not-found).*)",
  ],
}
