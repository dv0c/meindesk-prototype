import { accessSync, cpSync } from "node:fs"

// Only run in Railpack's disposable runtime step. Coolify invokes npm run start.
const root = ".next/standalone"
accessSync(root + "/server.js")
cpSync(".next/static", root + "/.next/static", { recursive: true })
cpSync("public", root + "/public", { recursive: true })
cpSync("docs/prototype-nextjs.md", root + "/docs/prototype-nextjs.md")
cpSync("src/generated/client", root + "/src/generated/client", { recursive: true })
