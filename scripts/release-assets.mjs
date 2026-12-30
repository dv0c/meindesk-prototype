import { copyFile, mkdir, readdir, rename, rm, stat, utimes } from "node:fs/promises"
import { join } from "node:path"
import { randomUUID } from "node:crypto"

const ttl = 14 * 86400_000
const budget = 1024 ** 3

// Keep the local build intact. The shared store is a fallback for other builds,
// including a new build while the old server is still accepting requests.
export async function publishAssets(source, store, now = Date.now()) {
  const local = new Set()
  for (const dir of await readdir(source, { withFileTypes: true })) {
    if (!dir.isDirectory() || !/^[\w-]+$/.test(dir.name)) continue
    const target = join(store, dir.name)
    await mkdir(target, { recursive: true })
    for (const file of await readdir(join(source, dir.name), { withFileTypes: true })) {
      if (!file.isFile() || file.name.endsWith(".map")) continue
      const dest = join(target, file.name)
      local.add(dest)
      const temp = join(target, ".pending-" + randomUUID())
      try {
        await copyFile(join(source, dir.name, file.name), temp)
        await utimes(temp, new Date(now), new Date(now))
        await rename(temp, dest)
      } finally {
        await rm(temp, { force: true })
      }
    }
  }
  if (!local.size) throw Error("No static release assets found")
  const old = []
  let size = 0
  for (const dir of await readdir(store, { withFileTypes: true })) {
    if (!dir.isDirectory() || !/^[\w-]+$/.test(dir.name)) continue
    for (const file of await readdir(join(store, dir.name), { withFileTypes: true })) {
      if (!file.isFile()) continue
      const path = join(store, dir.name, file.name)
      const info = await stat(path)
      size += info.size
      if (!local.has(path)) old.push({ path, ...info })
    }
  }
  for (const entry of old.sort((a, b) => a.mtimeMs - b.mtimeMs)) {
    if (now - entry.mtimeMs <= ttl && size <= budget) break
    // Never evict the other side of a rolling update under disk pressure.
    if (now - entry.mtimeMs < 3600_000) break
    await rm(entry.path, { force: true })
    size -= entry.size
  }
  console.log("Published static release assets", local.size, "store bytes", size)
}
