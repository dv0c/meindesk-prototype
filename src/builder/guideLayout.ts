export const guideFields = {
  guideBrand: ["Brand", "Meindesk"],
  guideArea: ["Header label", "Developers"],
  guideSearch: ["Search label", "Search documentation"],
  guideConsole: ["Console label", "API Console"],
  guideVersion: ["Version label", "REST API v2"],
  guideTools: ["Tools heading", "Developer tools"],
  guideTry: ["Request label", "Try a request"],
  guidePlayground: ["Playground title", "API playground"],
} as const

export type GuideField = keyof typeof guideFields
