import { PrismaClient } from "@/generated/client"

declare global {
  // eslint-disable-next-line no-var, no-unused-vars
  var cachedPrisma: PrismaClient | undefined
}

function createPrismaClient() {
  return new PrismaClient()
}

/** Dev HMR keeps a global Prisma instance; recreate after `prisma generate` adds models. */
function isStaleClient(client: PrismaClient): boolean {
  const c = client as {
    analyticsDailyRollup?: { findMany?: unknown }
    studioInquiry?: { create?: unknown }
    studioArticle?: { findUnique?: unknown }
    studioWorkspace?: { findUnique?: unknown }
  }
  return (
    typeof c.analyticsDailyRollup?.findMany !== "function" ||
    typeof c.studioInquiry?.create !== "function" ||
    typeof c.studioArticle?.findUnique !== "function" ||
    typeof c.studioWorkspace?.findUnique !== "function" ||
    !client.studioMarketTemplate?.fields?.visualGeneration ||
    !client.studioInstallation?.findUnique ||
    !client.studioMotionFollow?.findUnique ||
    !client.studioMotionPost?.findUnique ||
    !client.studioMotionLibrary?.findUnique ||
    !client.studioCanvasNote?.findMany ||
    !client.studioTourProgress?.findUnique ||
    !client.siteWriteKey?.findUnique ||
    !client.studioVersion?.fields?.previewOpens ||
    !client.studioAsset?.fields?.alt
  )
}

function getPrismaClient(): PrismaClient {
  if (process.env.NODE_ENV === "production") {
    if (!global.cachedPrisma) global.cachedPrisma = createPrismaClient()
    return global.cachedPrisma
  }

  if (!global.cachedPrisma || isStaleClient(global.cachedPrisma)) {
    try {
      void global.cachedPrisma?.$disconnect()
    } catch {
      /* ignore */
    }
    global.cachedPrisma = createPrismaClient()
  }
  return global.cachedPrisma
}

export const prismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaClient()
    const value = Reflect.get(client, prop, receiver)
    return typeof value === "function" ? value.bind(client) : value
  },
})
