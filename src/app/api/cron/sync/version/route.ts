import { NextResponse } from "next/server";

// Keep the build version in sync with VersionProvider.
const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0";

export const GET = async (req: Request) => {
  try {
    return NextResponse.json({
      version: APP_VERSION,
      revision: process.env.SOURCE_COMMIT || process.env.VERCEL_GIT_COMMIT_SHA || null,
      timestamp: new Date().toISOString(),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return NextResponse.json({ error: "Failed to get version" }, { status: 500 });
  }
};
