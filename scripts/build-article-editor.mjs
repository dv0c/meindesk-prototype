import { build } from "esbuild"

// Isolate the WordPress styles, keyboard handlers and data registry from Next
// and from other open editors. No WordPress installation or remote scripts.
await build({
  entryPoints: ["src/article-editor/frame.jsx", "src/article-editor/photo.jsx"],
  outdir: "public/article-editor",
  format: "esm",
  splitting: true,
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"', global: "globalThis" },
  loader: { ".svg": "dataurl", ".woff2": "dataurl", ".png": "dataurl", ".gif": "dataurl" },
  legalComments: "linked",
})

// Serve the same local font files in the builder and the exported renderer.
import { mkdir, copyFile } from "node:fs/promises"
const fontDir = "public/assets/builder-fonts"
await mkdir(fontDir, { recursive: true })
for (const family of ["inter", "manrope", "roboto", "noto-sans", "noto-serif", "roboto-mono"]) {
  const base = "node_modules/@fontsource-variable/" + family
  await copyFile(base + "/LICENSE", fontDir + "/" + family + "-LICENSE.txt")
  for (const subset of ["latin", "greek"]) {
    const file = family + "-" + subset + "-wght-normal.woff2"
    await copyFile(base + "/files/" + file, fontDir + "/" + file)
  }
}

await build({
  entryPoints: ["src/builder/exportRuntime.tsx"],
  outfile: "public/article-editor/website.js",
  bundle: true,
  jsx: "automatic",
  minify: true,
  format: "iife",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
  external: ["/assets/*", "/images/*", "/fonts/*"],
})
