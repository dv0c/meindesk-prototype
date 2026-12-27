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
export const studioPath = (site: string, studio: StudioName, id = "") =>
  "/prototype/" + site + "/" + studio + (id ? "/" + id : "")

export function demoDocument(studio: string) {
  if (studio === "articles") return "milos"
  if (studio === "theme") return "articleTemplate"
  return "home"
}
