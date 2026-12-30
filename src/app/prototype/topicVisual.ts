import type { topics } from "./topics"

type Topic = (typeof topics)[number][0]

// Keep product screens tied to their own tools, including inside the chapter switcher.
const screens: Partial<Record<Topic, string>> = {
  design: "prototype-editor",
  cms: "prototype-articles",
  themes: "prototype-theme",
  apps: "photos/marketplace",
  widgets: "photos/widgets",
  motion: "photos/motion",
  media: "photos/media",
  forms: "photos/forms",
  analytics: "photos/analytics",
  api: "photos/api",
  start: "photos/start",
  type: "photos/type",
  libraries: "photos/libraries",
  layouts: "photos/layouts",
  responsive: "photos/responsive",
  ai: "photos/assistant",
  agents: "photos/assistant",
  store: "photos/store",
}
const photos: Partial<Record<Topic, string>> = {
  platform: "office-4",
  business: "office-2",
  publishers: "office-3",
  portfolio: "editorial-2",
  blog: "editorial-10",
  content: "office-8",
  team: "office-6",
  publish: "editorial-7",
  security: "tech-1",
  seo: "tech-4",
  enterprise: "tech-3",
  pricing: "tech-5",
  hosting: "tech-6",
  localize: "editorial-0",
  optimize: "tech-2",
  aeo: "tech-0",
  campaigns: "editorial-3",
  figma: "office-1",
  cloud: "tech-8",
  developers: "tech-0",
  agencies: "office-0",
  freelancers: "office-4",
  performance: "tech-5",
  experience: "editorial-6",
  technical: "tech-7",
  engineering: "tech-3",
  alliances: "editorial-1",
  partners: "office-5",
  referrals: "editorial-8",
}
// Reserve the right space before each non-16:10 screenshot is decoded.
const screenSizes: Record<string, [number, number]> = {
  "photos/assistant": [560, 1229],
  "photos/marketplace": [1320, 840],
  "photos/forms": [1280, 840],
  "photos/media": [1360, 900],
  "photos/analytics": [2100, 1313],
  "photos/api": [1320, 840],
  "photos/start": [1320, 840],
  "photos/store": [2100, 1313],
}

export function topicVisual(slug: Topic) {
  const screen = screens[slug]
  const [width, height] = (screen && screenSizes[screen]) || [1440, 900]
  return {
    width,
    height,
    src: "/studio/" + (screen ?? "photos/" + photos[slug]) + ".webp",
    screen: Boolean(screen),
    portrait: screen === "photos/assistant",
  }
}
