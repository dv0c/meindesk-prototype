import { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/studio/", "/llms.txt"],
        disallow: ["/admin/", "/dashboard/", "/api/", "/studio", "/login", "/signup"],
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt"],
        disallow: ["/admin/", "/dashboard/", "/api/"],
      },
    ],
    sitemap: "https://www.meindesk.gr/sitemap.xml",
    host: "https://www.meindesk.gr",
  }
}
