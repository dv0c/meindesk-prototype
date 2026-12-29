export const sitePanels = {
  hosting: "Hosting plan",
  performance: "Page speed",
  security: "Website security",
} as const
export type SitePanel = keyof typeof sitePanels
export const sitePanelKeys = Object.keys(sitePanels) as SitePanel[]
export function sitePanelPath(id: string, panel: SitePanel) {
  return "/dashboard/" + id + "?panel=" + panel
}
export function publicHomepage(url: string | null) {
  if (!url || !URL.canParse(url)) return null
  const parsed = new URL(url)
  if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password) return null
  return parsed.origin + "/"
}
