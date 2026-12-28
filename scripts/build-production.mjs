import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"

// Coolify builds on the live Linux host. Leave memory for the serving containers.
function availableMiB() {
  const info = readFileSync("/proc/meminfo", "utf8")
  const match = info.match(/^MemAvailable:\s+(\d+)/m)
  if (!match) throw new Error("Missing host memory information")
  const swap = Number(info.match(/^SwapFree:\s+(\d+)/m)?.[1] ?? 0)
  return { ram: Math.floor(Number(match[1]) / 1024), swap: Math.floor(swap / 1024) }
}

const reserve = 640
const initial = availableMiB().ram
console.log(`Available before build: ${initial} MiB`)
if (initial < reserve) throw new Error("Insufficient memory to start production build")

const build = spawn("npm", ["run", "build"], {
  detached: true,
  stdio: "inherit",
  env: {
    ...process.env,
    MALLOC_ARENA_MAX: "2",
    RAYON_NUM_THREADS: "1",
    NODE_OPTIONS: [process.env.NODE_OPTIONS, "--max-old-space-size=1024"].filter(Boolean).join(" "),
  },
})
let lowest = initial
let stopped = false
let lowSamples = 0
const monitor = setInterval(() => {
  const { ram: available, swap } = availableMiB()
  // Only allow lower physical headroom while at least 1 GiB of swap is free.
  const buffered = swap >= 1024
  lowest = Math.min(lowest, available)
  // The compiler exits as the page worker starts. Allow a short overlap.
  lowSamples = available < (buffered ? 256 : reserve) ? lowSamples + 1 : 0
  if (stopped || (available >= (buffered ? 160 : 512) && lowSamples < 5)) return
  stopped = true
  console.error(`Stopping build to protect production: ${lowest} MiB available`)
  process.kill(-build.pid, "SIGKILL")
}, 250)
build.on("exit", code => {
  clearInterval(monitor)
  console.log(`Lowest available memory during build: ${lowest} MiB`)
  process.exitCode = stopped ? 1 : (code ?? 1)
})
