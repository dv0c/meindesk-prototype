import { copyFile, mkdir, cp } from "node:fs/promises"
import { resolve, join } from "node:path"
const base = process.argv[2]
if (!base) throw Error("Provide an empty destination directory")
const target = resolve(base)
await mkdir(target, { recursive: false })
await cp("examples/prototype-next", target, { recursive: true })
const folder = join(target, "prototype")
await mkdir(folder)
for (const name of [
  "sdk.tsx",
  "sdk-server.ts",
  "model.ts",
  "blog.ts",
  "motion.ts",
  "timeline.ts",
  "SplitText.tsx",
  "splitCatalog.ts",
  "formFields.ts",
  "scrollSequence.ts",
  "view.tsx",
  "BuilderSelect.tsx",
  "builder-select.css",
  "Registry.tsx",
  "Shop.tsx",
  "Inline.tsx",
  "site.css",
  "article-content.css",
  "editions.css",
  "interiors.css",
  "useWorkspace.ts",
  "cart.ts",
])
  await copyFile(join("src/builder", name), join(folder, name))
for (const path of ["assets/editions","assets/builder-fonts", "images/templates"]) {
  await cp("public/" + path, join(target, "public", path), { recursive: true })
}
console.log("Created the Next.js example at", target)
