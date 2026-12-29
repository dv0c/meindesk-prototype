export const websiteSections = [
  ["General", "", "Settings"],
  ["SEO & sharing", "/features", "SEO"],
  ["Domains", "/domains", "Domains"],
  ["Team", "/team", "Team"],
  ["Connections", "/api", "Connections"],
  ["Webhooks", "/webhooks", "Webhooks"],
] as const

export function websiteSettings(siteId: string) {
  return websiteSections.map(([title, path, key]) => ({
    title,
    key,
    href: "/dashboard/" + siteId + "/projects/settings" + path,
  }))
}
