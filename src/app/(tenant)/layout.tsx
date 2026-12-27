
import { getCachedSiteDetails, getCachedSiteIdBySubdomain } from "@/lib/actions/helpers/cached-tenant";
import { headers } from "next/headers";
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import type { WebsiteSettings } from "@/lib/types";

// Define the shape of the site data we need (matching Prisma's return type)
type SiteData = {
  id: string;
  title: string;
  description: string | null;
  logo: string | null;
  theme: any;
  defaultThemePreference: string;
  settings: any; // JsonValue from Prisma, will be converted to WebsiteSettings
  url: string | null;
};

import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { TenantDbErrorFallback } from "@/components/TenantDbErrorFallback";
import { createAnalyticsIngestToken } from "@/lib/security/analytics-ingest-token";

// --- Main Layout Component ---

export default async function TenantLayout({ children }: { children: React.ReactNode }) {
  // 1. Get Tenant ID from Middleware Header
  const requestHeaders = await headers();
  const tenantHeader = requestHeaders.get("x-tenant");

  // Fallback Logic: Assuming 'prototype' is a special tenant handled directly
  const isDefaultTenant = tenantHeader === "prototype";
  const tenantLookupId = isDefaultTenant ? "prototype" : tenantHeader;

  let site: SiteData | null = null;

  // 2. Fetch Site Data
  try {
    let siteIdToFetch = null;

    if (tenantLookupId) {
      if (isDefaultTenant) {
        siteIdToFetch = await getCachedSiteIdBySubdomain(tenantLookupId);
      } else {
        siteIdToFetch = tenantLookupId;
      }
    }

    if (siteIdToFetch) {
      site = await getCachedSiteDetails(siteIdToFetch);
    }
  } catch (error) {
    console.error("Database query failed in TenantLayout:", error);
    return <TenantDbErrorFallback />;
  }

  // 3. Handle Not Found
  if (!site) {
    return notFound();
  }

  return <>{children}<AnalyticsTracker siteId={site.id} dedupeKey={site.url} ingestToken={createAnalyticsIngestToken(site.id)} /></>
}

// Export metadata for SEO
export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const tenantHeader = requestHeaders.get("x-tenant");
  const isDefaultTenant = tenantHeader === "prototype";
  const tenantLookupId = isDefaultTenant ? "prototype" : tenantHeader;

  let site: SiteData | null = null;

  try {
    let siteIdToFetch = null;
    if (tenantLookupId) {
      if (isDefaultTenant) {
        siteIdToFetch = await getCachedSiteIdBySubdomain(tenantLookupId);
      } else {
        siteIdToFetch = tenantLookupId;
      }
    }
    if (siteIdToFetch) {
      site = await getCachedSiteDetails(siteIdToFetch);
    }
  } catch (error) {
    console.error("Failed to load metadata:", error);
  }

  const settings: WebsiteSettings = site?.settings as WebsiteSettings || {} as WebsiteSettings;
  const seo = settings.seo || {};




  // Build metadata object
  const twitterCard: "summary" | "summary_large_image" =
    seo.twitterCard === "summary_large_image" ? "summary_large_image" : "summary";

  const metadata: Metadata = {
    title: seo.metaTitle || settings.title || site?.title || 'Website',
    description: seo.metaDescription || settings.description || '',
    keywords: seo.keywords?.split(',').map(k => k.trim()),
    authors: seo.author ? [{ name: seo.author }] : undefined,
    robots: seo.robots || 'index, follow',
    alternates: seo.canonical ? {
      canonical: seo.canonical,
    } : undefined,
    openGraph: {
      title: seo.ogTitle || seo.metaTitle || settings.title || site?.title || 'Website',
      description: seo.ogDescription || seo.metaDescription || settings.description || '',
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
      type: (seo.ogType as any) || 'website',
    },
    twitter: {
      card: twitterCard,
      site: seo.twitterSite,
      creator: seo.twitterCreator,
      title: seo.ogTitle || seo.metaTitle || settings.title || site?.title,
      description: seo.ogDescription || seo.metaDescription || settings.description,
      images: seo.ogImage ? [seo.ogImage] : undefined,
    },
    icons: {
      icon: settings.favicon
    },
  };

  return metadata;
}