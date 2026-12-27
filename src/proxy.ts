import { NextRequest, NextResponse } from "next/server";
import { db } from "./lib/db";
import { getCachedSiteIdBySubdomain } from "./lib/actions/helpers/cached-tenant";
import { getToken } from "next-auth/jwt";

// Define your application's base domain here
const APP_BASE_DOMAIN = process.env.NODE_ENV === "development" ? "localhost:3000" : "meindesk.gr";
const DEFAULT_TENANT_SUBDOMAIN = "prototype"; // The slug for the default tenant app
/** Subdomains handled by other Vercel projects — do not rewrite as tenants here. */
const IGNORED_SUBDOMAINS = new Set(["demo"]);
/** Test tenants removed 2026-12-24 — answer 404, never rewrite to a tenant. */
const REMOVED_TEST_SUBDOMAINS = new Set([
  "mokiklil",
  "prototype",
  "tofagitoy",
  "greece-athens-travel",
  "awdawd",
  "tests",
  "efindly-ab8qw",
  "sophia-platanisioti-0oodu",
]);

export async function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();

  // Protect Admin Routes
  if (url.pathname.startsWith("/admin/themes")) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET });
    if (!token || token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  const host = req.headers.get("host") || "";

  if (process.env.PROTOTYPE_HOST && host===process.env.PROTOTYPE_HOST) {
    if(url.pathname==="/"){url.pathname="/prototype";return NextResponse.rewrite(url)}
    return NextResponse.next()
  }
  // 1. Identify Subdomain
  const isLocalhost = host.includes("localhost");
  const hostParts = host.split(".");
  let subdomain: string | null = null;
  let isNakedDomain = false;

  // Logic to determine if a subdomain exists
  if (isLocalhost) {
    if (hostParts.length > 1 && !hostParts[0].includes(':')) {
      subdomain = hostParts[0];
    } else {
      isNakedDomain = true;
    }
  } else if (hostParts.length > 2) {
    subdomain = hostParts[0];
  } else {
    isNakedDomain = true;
  }

  // Normalize and exclude 'www'
  const normalizedSubdomain = subdomain ? subdomain.toLowerCase() : null;
  const isWWW = normalizedSubdomain === "www";

  // 2. Handle Naked Domain (Main/Marketing Site)
  if (isNakedDomain || isWWW) {
    // For naked domain, pass the default tenant subdomain for lookup
    const res = NextResponse.next();
    res.headers.set("x-tenant", DEFAULT_TENANT_SUBDOMAIN);
    return res;
  }

  if (normalizedSubdomain && REMOVED_TEST_SUBDOMAINS.has(normalizedSubdomain)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // Reserved for other deployments (e.g. demo.meindesk.gr → separate Vercel project)
  if (normalizedSubdomain && IGNORED_SUBDOMAINS.has(normalizedSubdomain)) {
    return NextResponse.next();
  }

  // 3. Handle Tenant (Prototype or Custom)
  let tenantId: string | null = null;
  const isPrototypeTenant = normalizedSubdomain === DEFAULT_TENANT_SUBDOMAIN;

  // normalizedSubdomain is guaranteed non-null here
  try {
    const id = await getCachedSiteIdBySubdomain(normalizedSubdomain!);

    if (id) {
      tenantId = id;
    }
  } catch (err) {
    console.error("Tenant database resolution failed:", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }

  // 4. Perform Rewriting or 404
  if (!tenantId) {
    // Tenant (Prototype or Custom) not found in DB
    // Unknown tenant: a real 404. (Redirecting to /tenant-not-found matched
    // the [tenantId] route and produced 500s / Invalid ObjectID errors.)
    return new NextResponse("Not Found", { status: 404 });
  }

  // ✅ Rewrite the URL to the tenant route.
  // This now covers both 'prototype' and custom tenants dynamically.
  url.pathname = `/${tenantId}${url.pathname}`;

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-tenant",tenantId);
  const res = NextResponse.rewrite(url,{request:{headers:requestHeaders}});
  res.headers.set("x-tenant", tenantId);
  return res;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|assets|images|tenant-not-found).*)",
  ],
};