import { accessSync, cpSync } from "node:fs"

// Only run in Railpack's disposable runtime step.
const root = ".next/standalone"
accessSync(root + "/server.js")
cpSync("scripts/release-assets.mjs", root + "/release-assets.mjs")
cpSync("scripts/seed-release.mjs", root + "/seed-release.mjs")
cpSync("scripts/seed-assets.json", root + "/seed-assets.json")
cpSync("scripts/serve-production.mjs", root + "/serve-production.mjs")
cpSync(".next/static", root + "/.next/static", { recursive: true })
cpSync("public", root + "/public", { recursive: true })
cpSync("docs/prototype-nextjs.md", root + "/docs/prototype-nextjs.md")
cpSync("src/generated/client", root + "/src/generated/client", { recursive: true })
await import("./package-api-docs.mjs")
