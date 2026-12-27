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
