import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"

// Coolify builds on the live Linux host. Leave memory for the serving containers.
function availableMiB() {
  const match = readFileSync("/proc/meminfo", "utf8").match(/^MemAvailable:\s+(\d+)/m)
  if (!match) throw new Error("Missing host memory information")
  return Math.floor(Number(match[1]) / 1024)
}

const reserve = 768
const initial = availableMiB()
console.log(`Available before build: ${initial} MiB`)
if (initial < reserve) throw new Error("Insufficient memory to start production build")

const build = spawn("npm", ["run", "build"], {
  detached: true,
  stdio: "inherit",
  env: {
    ...process.env,
    MALLOC_ARENA_MAX: "2",
    RAYON_NUM_THREADS: "2",
    NODE_OPTIONS: [process.env.NODE_OPTIONS, "--max-old-space-size=1536"].filter(Boolean).join(" "),
  },
})
let lowest = initial
let stopped = false
let lowSamples = 0
const monitor = setInterval(() => {
  const available = availableMiB()
  lowest = Math.min(lowest, available)
  // The compiler exits as the page worker starts. Allow a short overlap.
  lowSamples = available < reserve ? lowSamples + 1 : 0
  if (stopped || (available >= 512 && lowSamples < 5)) return
  stopped = true
  console.error(`Stopping build to protect production: ${lowest} MiB available`)
  process.kill(-build.pid, "SIGKILL")
}, 250)
build.on("exit", code => {
  clearInterval(monitor)
  console.log(`Lowest available memory during build: ${lowest} MiB`)
  process.exitCode = stopped ? 1 : (code ?? 1)
})
