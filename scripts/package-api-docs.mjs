import { build } from "esbuild"
await build({
  entryPoints: ["scripts/provision-api-docs.ts"],
  platform: "node",
  format: "cjs",
  bundle: true,
  minify: true,
  outfile: ".next/standalone/provision-api-docs.cjs",
  plugins: [
    {
      name: "standalone-prisma",
      setup(builder) {
        builder.onResolve({ filter: /^@\/generated\/client$/ }, () => ({
          path: "./src/generated/client",
          external: true,
        }))
      },
    },
  ],
})
