import { marketId, marketSchema, marketSite } from "./marketTemplate"
import { applyStyle } from "./setup"
import { availableTenantName } from "../lib/tenant-hosts"
import type { Library } from "./model"
import type { Prisma } from "@/generated/client"
import { command, initialize, originals } from "./repository"

export async function provisionProject(
  tx: Prisma.TransactionClient,
  userId: string,
  formData: FormData,
  demo?: (docs: Library) => void,
) {
  const title = formData.get("title")?.toString().trim()
  const description = formData.get("description")?.toString().trim() || null
  const url = formData.get("url")?.toString().trim()
  const logo = formData.get("logo")?.toString().trim() || null
  const subdomain = formData.get("subdomain")?.toString().trim().toLowerCase() || null

  if (!title) {
    throw new Error("Title is required")
  }

  if (!url || !subdomain) {
    throw new Error("Url is required")
  }

  if (!availableTenantName(subdomain)) {
    throw new Error("Choose another subdomain using 3–40 letters, numbers or hyphens.")
  }

  const pages = JSON.parse(formData.get("pages")?.toString() || "[]")
  const siteType = formData.get("type")?.toString() || "blog"
  const mode = formData.get("mode")?.toString() || "builder" // "builder" or "cms"
  const themeId = formData.get("theme")?.toString() || "core"

  const site = await tx.site.create({
    select: { id: true, title: true },
    data: {
      title,
      description,
      url,
      logo,
      subdomain,
      template_schema: null,
      userId: userId,
      settings: {
        type: siteType,
        mode: mode, // Store mode in settings
        analyticsConnected: mode === "builder", // CMS mode requires manual connection
        themeId: themeId,
      },
    },
  })

  // Create the Home page (Always required)
  const homePage = await tx.page.create({
    data: {
      title: "Home",
      slug: "home",
      status: formData.has("starter") ? "DRAFT" : "PUBLISHED",
      siteId: site.id,
      locked: true,
    },
  })

  // Update the site with the home page ID
  await tx.site.update({
    where: { id: site.id },
    data: { home_Id: homePage.id },
  })

  // Prepare promises for other resources
  const promises: Promise<unknown>[] = [
    // Demo projects have no billing record.
    ...(demo
      ? []
      : [
          tx.subscription.create({
            data: {
              Site: { connect: { id: site.id } },
              userId: userId,
              price: 20,
              billing_cycle: "monthly",
              plan: "Enterprise",
              status: "Active",
              next_billing_date: new Date(),
            },
          }),
        ]),
    // Features
    tx.features.create({
      data: {
        Site: { connect: { id: site.id } },
        pages: mode === "cms" ? false : true, // Disable pages for CMS mode
        analytics: true, // Always enabled as a feature, but might require setup
      },
    }),

    // Install default "Core" theme
    tx.siteTheme.create({
      data: {
        siteId: site.id,
        themeId: "000000000000000000000001", // Default core theme ID
      },
    }),
  ]

  // Create selected pages
  if (pages.includes("article")) {
    promises.push(
      tx.page.create({
        data: {
          title: "Article",
          slug: "article",
          status: "PUBLISHED",
          siteId: site.id,
          locked: true,
        },
      }),
    )
  }

  if (pages.includes("articles")) {
    promises.push(
      tx.page.create({
        data: {
          title: "Articles",
          slug: "articles",
          status: "PUBLISHED",
          siteId: site.id,
          locked: true,
        },
      }),
    )
  }

  if (pages.includes("about")) {
    promises.push(
      tx.page.create({
        data: {
          title: "About Us",
          slug: "about",
          status: "PUBLISHED",
          siteId: site.id,
        },
      }),
    )
  }

  if (pages.includes("contact")) {
    promises.push(
      tx.page.create({
        data: {
          title: "Contact",
          slug: "contact",
          status: "PUBLISHED",
          siteId: site.id,
        },
      }),
    )
  }

  if (pages.includes("portfolio")) {
    promises.push(
      tx.page.create({
        data: {
          title: "Portfolio",
          slug: "portfolio",
          status: "PUBLISHED",
          siteId: site.id,
        },
      }),
    )
  }

  await Promise.all(promises)

  const type = formData.get("starter")
  if (type) {
    const asset = typeof type === "string" && marketId.test(type) ? type : ""
    const input = command.parse({
      op: "start",
      starter: asset ? "Blank" : type,
      accent: formData.get("accent") || undefined,
      palette: formData.get("palette") || undefined,
      typeface: formData.get("typeface") || undefined,
    })
    if (input.op !== "start") throw Error("Invalid starting point")
    let customize = demo
    if (asset) {
      const installed = await tx.studioInstallation.findUnique({
        where: { id: JSON.stringify([userId, asset]) },
      })
      if (!installed) throw Error("Install this template in Marketplace first.")
      const row = await tx.studioMarketTemplate.findUniqueOrThrow({ where: { id: asset } })
      const library = marketSite(marketSchema.parse(JSON.parse(row.blueprint)), title)
      applyStyle(library.site.data, input)
      customize = (docs) => {
        Object.assign(docs, library)
        demo?.(docs)
      }
    }
    await initialize(tx, site.id, userId, input, await originals(site.id, tx), customize)
  }
  return site
}
