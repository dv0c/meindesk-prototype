import { publishAssets } from "./release-assets.mjs"
import { spawn } from "node:child_process"
import { accessSync, rmSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

// Railpack runs this as PID 1. Next must keep serving while Docker marks
// this instance unhealthy and Traefik removes it from the backend pool.
const marker = "/tmp/meindesk-draining"
rmSync(marker, { force: true })
const store = "/var/lib/meindesk-assets"
accessSync(store) // A missing deployment volume must not quietly create a per-container cache.
const source = fileURLToPath(new URL("./.next/static/", import.meta.url))
await publishAssets(source, store)
const server = spawn(process.execPath, [fileURLToPath(new URL("./server.js", import.meta.url))], {
  env: { ...process.env, MEINDESK_ASSET_STORE: store, HOSTNAME: "0.0.0.0" },
  stdio: "inherit",
})
let timer
function drain() {
  if (timer) return
  writeFileSync(marker, "")
  console.log("Draining traffic before Next.js shutdown")
  // Three failed 2s probes, then 4s for proxy discovery. Coolify allows 30s total.
  timer = setTimeout(() => server.kill("SIGTERM"), 10_000)
}
process.on("SIGTERM", drain)
process.on("SIGINT", drain)
server.once("exit", (code) => {
  clearTimeout(timer)
  process.exitCode = code ?? (timer ? 0 : 1)
})
