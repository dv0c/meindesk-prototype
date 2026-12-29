export const studios = {
  builder: "Page Builder",
  cms: "CMS Studio",
  articles: "Article Editor",
  widgets: "Widget Studio",
  theme: "Theme Builder",
  design: "Design System",
  forms: "Form Builder",
  store: "Store Manager",
  developers: "Developer Hub",
}
export type StudioName = keyof typeof studios
export function hasVisualCanvas(studio: StudioName, hub: boolean) {
  return !hub && (studio === "builder" || studio === "widgets")
}
export const studioPath = (site: string, studio: StudioName, id = "") =>
  "/prototype/" + site + "/" + studio + (id ? "/" + id : "")

export const cmsPanels = { page: "Pages", article: "Articles", collection: "Collections" } as const
export function cmsCreateLinks(site: string) {
  return Object.entries(cmsPanels).map(([kind, panel]) => ({
    label: "New " + kind,
    href: studioPath(site, "cms") + "?panel=" + panel + "&create=" + kind,
  }))
}

export function demoDocument(studio: string) {
  if (studio === "articles") return "milos"
  if (studio === "theme") return "articleTemplate"
  return "home"
}
