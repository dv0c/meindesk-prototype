import type { NextConfig } from "next";

const imageHostAllowlist = (process.env.NEXT_IMAGE_HOSTS || "res.cloudinary.com")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

const frameAncestors =
  process.env.CMS_FRAME_ANCESTORS?.trim() ||
  "'self' https://efindly.gr https://*.efindly.gr";

const nextConfig: NextConfig = {
  ...(process.env.MEINDESK_STANDALONE === "1" ? { output: "standalone" as const } : {}),
  env: {
    NEXT_PUBLIC_APP_VERSION:
      process.env.NEXT_PUBLIC_APP_VERSION || process.env.SOURCE_COMMIT || "1.0.0",
  },
  ...(process.env.NEXT_DIST_DIR ? {distDir:process.env.NEXT_DIST_DIR} : {}),
  devIndicators: false,
  reactCompiler: false, //causing issues with Builder, haven't found a solution yet
  trailingSlash: false, // avoid redirect /api/analytics/ -> /api/analytics
  experimental: {
    viewTransition: true,
    // Build on the same host as production. Keep page generation bounded.
    cpus: 1,
    staticGenerationMaxConcurrency: 2,
    turbopackMemoryLimit: 768 * 1024 * 1024,
  },
  images: {
    qualities: [65, 75],
    remotePatterns: imageHostAllowlist.map((hostname) => ({
      protocol: "https",
      hostname,
    })),
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [{
        source: "/_next/static/:folder/:file",
        destination: "/api/release-static/:folder/:file",
      }],
      fallback: [],
    }
  },
  async headers() {
    return [
      {
        source: "/dashboard/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${frameAncestors}`,
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/kataskevi-istoselidas/nafplaktos",
        destination: "/kataskevi-istoselidas/nafpaktos",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/mesolongi",
        destination: "/kataskevi-istoselidas/messolongi",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/veroia",
        destination: "/kataskevi-istoselidas/veria",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/athens",
        destination: "/kataskevi-istoselidas/athina",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/heraklion",
        destination: "/kataskevi-istoselidas/irakleio",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/rhodes",
        destination: "/kataskevi-istoselidas/rodos",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/corfu",
        destination: "/kataskevi-istoselidas/kerkyra",
        permanent: true,
      },
      {
        source: "/kataskevi-istoselidas/thessalonica",
        destination: "/kataskevi-istoselidas/thessaloniki",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
