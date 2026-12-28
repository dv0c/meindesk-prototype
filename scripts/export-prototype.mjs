import { copyFile, mkdir, cp, readFile, writeFile, readdir } from "node:fs/promises"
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
  "Shadcn.tsx",
  "overlayLinks.ts",
  "panelLayers.ts",
  "Coverflow.tsx",
  "shadcnSchema.json",
  "shadcnOptions.ts",
  "shadcnRuntime.ts",
  "shadcnEvents.ts",
  "notifications.ts",
  "responsiveSite.tsx",
  "canvasMerge.ts",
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
for (const path of ["assets/editions", "assets/builder-fonts", "images/templates"]) {
  await cp("public/" + path, join(target, "public", path), { recursive: true })
}
// Export local shadcn sources with the same package versions and Tailwind tokens.
const root = JSON.parse(await readFile("package.json", "utf8"))
const manifest = JSON.parse(await readFile(join(target, "package.json"), "utf8"))
const ui = join(target, "components/ui")
await mkdir(ui, { recursive: true })
for (const name of await readdir("src/components/ui")) {
  if (name.endsWith(".tsx") && name !== "sonner.tsx")
    await copyFile(join("src/components/ui", name), join(ui, name))
}
await mkdir(join(target, "hooks"))
await copyFile("src/hooks/use-mobile.ts", join(target, "hooks/use-mobile.ts"))
await mkdir(join(target, "lib"))
await writeFile(
  join(target, "lib/utils.ts"),
  `import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
export const cn = (...args: ClassValue[]) => twMerge(clsx(args))
`,
)
for (const [name, version] of Object.entries(root.dependencies)) {
  if (
    name.startsWith("@radix-ui/") ||
    [
      "class-variance-authority",
      "clsx",
      "tailwind-merge",
      "cmdk",
      "input-otp",
      "react-day-picker",
      "recharts",
      "sonner",
      "vaul",
      "embla-carousel-react",
      "swiper",
      "date-fns",
    ].includes(name)
  )
    manifest.dependencies[name] = version
}
for (const name of ["tailwindcss", "@tailwindcss/postcss", "tw-animate-css"])
  manifest.devDependencies[name] = root.devDependencies[name] || root.dependencies[name]
await writeFile(join(target, "package.json"), JSON.stringify(manifest, null, 2))
await writeFile(
  join(target, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        lib: ["dom", "dom.iterable", "esnext"],
        module: "esnext",
        moduleResolution: "bundler",
        jsx: "react-jsx",
        strict: true,
        resolveJsonModule: true,
        skipLibCheck: true,
        noEmit: true,
        esModuleInterop: true,
        paths: { "@/*": ["./*"] },
      },
      exclude: ["node_modules"],
    },
    null,
    2,
  ),
)
await copyFile("postcss.config.mjs", join(target, "postcss.config.mjs"))
const styles = await readFile("src/app/globals.css", "utf8")
await writeFile(
  join(target, "app/ui.css"),
  '@import "tailwindcss";\n@import "tw-animate-css";\n' +
    styles.slice(styles.indexOf("@custom-variant dark"), styles.indexOf("@layer components")),
)
console.log("Created the Next.js example at", target)
