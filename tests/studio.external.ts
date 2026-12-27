import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, rm } from "node:fs/promises"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { execFileSync, spawn } from "node:child_process"
import { setTimeout as wait } from "node:timers/promises"
import { prismaClient as db } from "../src/lib/prisma-client"
import { change, workspace } from "../src/builder/repository"
import { nanoid } from "nanoid"

test(
  "external Next.js project renders a published page, sections and the CMS",
  { timeout: 300000 },
  async () => {
    const base = new URL(process.env.NEXTAUTH_URL!)
    if (
      base.hostname !== "localhost" ||
      !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
    )
      throw Error("Use an isolated local application and meincheck replica set")
    const name = "external" + nanoid(8).toLowerCase()
    const user = await db.user.create({ data: { email: name + "@example.invalid", name } })
    const site = await db.site.create({
      data: { title: name, url: "http://" + name + ".localhost", subdomain: name, userId: user.id },
    })
    const temp = await mkdtemp(join(tmpdir(), "prototype-test-"))
    const cwd = join(temp, "frontend")
    try {
      await change(site.id, user.id, { op: "start", starter: "Studio" })
      const initial = (await workspace(site.id))!
      await change(site.id, user.id, {
        op: "publish",
        generation: 0,
        ids: Object.keys(initial.docs),
      })
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        PROTOTYPE_URL: base.origin,
        PROTOTYPE_SITE: site.id,
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
      }
      execFileSync(process.execPath, ["scripts/export-prototype.mjs", cwd])
      execFileSync(
        "npm",
        ["install", "--include=dev", "--no-audit", "--no-fund", "--prefer-offline"],
        { cwd, env, timeout: 140000 },
      )
      execFileSync("npm", ["run", "build"], { cwd, env, timeout: 110000, stdio: "inherit" })
      const port = Number(process.env.PROTOTYPE_TEST_PORT || 3081)
      const server = spawn(
        process.execPath,
        ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
        { cwd, env, stdio: "inherit" },
      )
      try {
        const get = (route: string) =>
          fetch("http://127.0.0.1:" + port + route, { signal: AbortSignal.timeout(6000) })
        for (let i = 0; i < 80; i++) {
          if (server.exitCode !== null) throw Error("Frontend stopped")
          if (await get("/").catch(() => false)) break
          await wait(200)
        }
        for (const [path, content] of [
          ["/", name],
          ["/article/milos", "Από την Πλάκα στο Κλήμα"],
          ["/sections", "Latest from the CMS"],
          ["/sections", "/article/milos"],
          ["/sections", "studio-portrait.png"],
        ]) {
          const res = await get(path)
          assert.equal(res.status, 200, path)
          assert.ok((await res.text()).includes(content), path + " should contain " + content)
        }
        assert.equal((await get("/unpublished")).status, 404)
        assert.equal((await get("/images/milos.svg")).status, 200)
      } finally {
        server.kill("SIGTERM")
      }
    } finally {
      const where = { siteId: site.id }
      await db.studioWorkspace.deleteMany({ where })
      await db.studioVersion.deleteMany({ where })
      await db.site.delete({ where: { id: site.id } })
      await db.user.delete({ where: { id: user.id } })
      await db.$disconnect()
      await rm(temp, { recursive: true, force: true })
    }
  },
)
