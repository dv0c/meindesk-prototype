import { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/dashboard/", "/api/", "/studio", "/login", "/signup"],
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt"],
        disallow: ["/admin/", "/dashboard/", "/api/"],
      },
    ],
    sitemap: "https://meindesk.gr/sitemap.xml",
    host: "https://meindesk.gr",
  }
}
