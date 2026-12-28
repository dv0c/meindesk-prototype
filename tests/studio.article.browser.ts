import { mkdtemp, writeFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import puppeteer from "puppeteer"
import { prismaClient as db } from "../src/lib/prisma-client"
import { nanoid } from "nanoid"
import bcrypt from "bcrypt"
import { test } from "node:test"
import assert from "node:assert/strict"
import { workspace, change } from "../src/builder/repository"
test("Gutenberg article creation, block editing and publish", { timeout: 200000 }, async () => {
  const base = new URL(process.env.NEXTAUTH_URL!)
  if (
    base.hostname !== "localhost" ||
    !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/meincheck\?/.test(process.env.DATABASE_URL || "")
  )
    throw Error("Use an isolated local application and meincheck replica set")
  const id = "qa" + nanoid(8).toLowerCase().replace(/[_-]/g, "a"),
    email = id + "@example.invalid",
    password = nanoid()
  const user = await db.user.create({
    data: { email, name: "Editor", hashedPassword: await bcrypt.hash(password, 10) },
  })
  const url = base.origin.replace("localhost", id + ".localhost")
  const site = await db.site.create({
    data: { title: "Fieldnotes", url, subdomain: id, userId: user.id },
  })
  const browser = await puppeteer.launch({ headless: true })
  try {
    const p = await browser.newPage()
    const failures: string[] = []
    p.on("pageerror", (err) => failures.push(String(err)))
    p.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warn") console.warn(msg.text().slice(0, 200))
    })
    p.setDefaultTimeout(35000)
    const snapshot = async (label: string) => {
      if (process.env.ARTICLE_SCREENSHOTS) {
        await p.screenshot({ path: `${process.env.ARTICLE_SCREENSHOTS}/${label}.png` })
      }
    }
    const chord = async (key: string, ...mods: ("Control" | "Meta" | "Alt" | "Shift")[]) => {
      for (const m of mods) await p.keyboard.down(m)
      await p.keyboard.press(key as import("puppeteer").KeyInput)
      for (const m of mods.reverse()) await p.keyboard.up(m)
    }
    const click = async (text: string) => {
      await p.waitForFunction(
        (t) =>
          Array.from(document.querySelectorAll("button")).some(
            (b) => b.innerText.trim() === t && !b.disabled,
          ),
        {},
        text,
      )
      await p.evaluate(
        (t) =>
          Array.from(document.querySelectorAll("button"))
            .find((b) => b.innerText.trim() === t)!
            .click(),
        text,
      )
    }
    await p.setViewport({ width: 1320, height: 875 })
    await p.goto(base.origin + "/api/auth/csrf")
    await p.evaluate(
      async (email, password) => {
        const csrfToken = (await (await fetch("/api/auth/csrf")).json()).csrfToken
        await fetch("/api/auth/callback/credentials", {
          method: "POST",
          body: new URLSearchParams({ email, password, csrfToken, json: "true" }),
        })
      },
      email,
      password,
    )
    await change(site.id, user.id, { op: "start", starter: "Blog" })
    const url = base.origin + "/prototype/" + site.id
    try {
      await p.goto(url + "/cms?panel=Articles")
      await p.waitForSelector(".ps-toolbar .ms-blue")
      await p.click(".ps-toolbar .ms-blue")
      await p.waitForSelector('dialog[open][aria-label="New article"] #ps-slug')
      await p.type(".ps-create input", "Early boats")
      await p.click(".ps-create .ms-blue")
      const editor = async () => {
        const frame = await p.waitForFrame((f) => f.url() === "about:srcdoc")
        await frame.waitForSelector(".paper")
        return frame
      }
      const f = await editor()
      // The first-run tour can cover the floating formatting toolbar.
      const skipTour = await p
        .waitForSelector('[aria-label="article tour"] header button:first-of-type', {
          timeout: 3000,
        })
        .catch((error) => {
          if (error.name !== "TimeoutError") throw error
          return null
        })
      await skipTour?.click()
      await f.click(".paper textarea")
      await p.keyboard.press("End")
      await p.keyboard.type(" at sunrise", { delay: 35 })
      await snapshot("post")
      await p.keyboard.press("Enter")
      await p.keyboard.type("First paragraph")
      await p.keyboard.press("Enter")
      await p.keyboard.type("Second paragraph")
      await f.waitForFunction(
        () => document.querySelectorAll("p.wp-block")[1]?.textContent === "Second paragraph",
      )
      await f.evaluate(() => document.fonts.ready.then(() => true))
      await snapshot("text")
      await f.click('[aria-label="Undo"]')
      await f.waitForFunction(
        () => !document.querySelectorAll("p.wp-block")[1]?.textContent?.trim(),
      )
      await f.click('[aria-label="Redo"]')
      await f.waitForFunction(
        () => document.querySelectorAll("p.wp-block")[1]?.textContent === "Second paragraph",
      )
      await f.click('[aria-label="Block inserter"]')
      await f.waitForSelector(".left input")
      await f.waitForFunction(() =>
        Array.from(document.querySelectorAll(".left [role=tab]")).some(
          (el) => el.textContent === "Media",
        ),
      )
      await snapshot("insert")
      await f.click('[aria-label="Block inserter"]')
      await f.waitForSelector(".left", { hidden: true })
      await f.click(".paper > textarea")
      await f.waitForSelector(".block-editor-block-contextual-toolbar", { hidden: true })
      await f.click("p.wp-block")
      await snapshot("toolbar")
      const primary = (await f.evaluate(() => /Mac/.test(navigator.platform))) ? "Meta" : "Control"
      await chord("a", primary)
      assert.equal(await f.evaluate(() => getSelection()?.toString()), "First paragraph")
      await chord("a", primary)
      await f.waitForSelector('[data-has-multi-selection="true"]')
      await f.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter(
              (a) =>
                a instanceof CSSAnimation &&
                a.animationName === "selection-overlay__fade-in-animation",
            )
            .map((a) => a.finished),
        ),
      )
      await snapshot("all")
      await p.keyboard.press("Escape")
      await f.click("p.wp-block:nth-child(2)")
      await p.keyboard.press("End")
      await p.keyboard.press("Enter")
      await p.keyboard.type("/heading")
      await f.waitForSelector("[role=option]")
      await p.keyboard.press("Enter")
      await f.waitForSelector("h2.wp-block")
      await p.keyboard.type("Heading text")
      await f.click('[aria-label="Document overview"]')
      await f.waitForSelector(".left [role=treegrid]")
      await f.click('[aria-label="Document overview"]')
      await f.click("h2.wp-block", { clickCount: 3 })
      await f.waitForSelector('[aria-label="Bold"]')
      await f.click('[aria-label="Bold"]')
      await f.waitForSelector("h2 strong")
      await f.click('[aria-label="Undo"]')
      await f.waitForSelector("h2 strong", { hidden: true })
      await f.click('[aria-label="Redo"]')
      await f.waitForSelector("h2 strong")
      await f.click("h2.wp-block")
      await p.keyboard.press("End")
      await p.keyboard.press("Enter")
      await p.keyboard.type("/image")
      await f.waitForSelector("[role=option]")
      await p.keyboard.press("Enter")
      await f.waitForSelector(".wp-block-image input[type=file]")

      await f.evaluate(() => {
        const canvas = document.createElement("canvas")
        canvas.width = 120
        canvas.height = 80
        canvas.getContext("2d")!.fillRect(0, 0, 60, 80)
        canvas.toBlob((blob) => {
          const dt = new DataTransfer()
          dt.items.add(new File([blob!], "harbour.png", { type: "image/png" }))
          const el = document.querySelector<HTMLInputElement>(".wp-block-image input[type=file]")!
          el.files = dt.files
          el.dispatchEvent(new Event("change", { bubbles: true }))
        })
      })
      await f.waitForSelector('.wp-block-image img[src*="/api/studio/"]')
      await f.click(".wp-block-image img")
      await f.type(".right textarea", "Harbour at dawn")
      await f.click('[aria-label="Add caption"]')
      await f.waitForSelector("figcaption")
      await f.click("figcaption")
      await p.keyboard.type("Island notes")
      const imageSelector = ".wp-block-image img"
      const original = await f.$eval(imageSelector, (img) => (img as HTMLImageElement).src)
      await f.click(imageSelector)
      await f.waitForSelector('[aria-label="Open Image Studio"]')
      await f.click('[aria-label="Open Image Studio"]')
      await f.waitForSelector(".image-studio a[download]")
      await snapshot("image-studio")
      await f.focus('[role="slider"][aria-label="Quality"]')
      await p.keyboard.press("ArrowRight")
      await f.waitForSelector('[role="slider"][aria-label="Quality"][aria-valuenow="85"]')
      await f.click('[data-choice="1"]')
      await f.click('[data-choice="jpeg"]')
      await f.waitForSelector('.image-studio a[download="image-80x80.jpg"]')
      assert.deepEqual(
        await f.evaluate(async () => {
          const blob = await (
            await fetch(
              document.querySelector<HTMLAnchorElement>(".image-studio a[download]")!.href,
            )
          ).blob()
          const bitmap = await createImageBitmap(blob)
          return [bitmap.width, bitmap.height, blob.type]
        }),
        [80, 80, "image/jpeg"],
      )
      await f.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLButtonElement>(".image-studio button"))
          .find((b) => b.innerText === "Reset")!
          .click(),
      )
      await f.waitForSelector('.image-studio a[download="image-120x80.webp"]')
      await f.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLButtonElement>(".image-studio button"))
          .find((b) => b.innerText.includes("Rotate right"))!
          .click(),
      )
      await f.waitForFunction(
        () =>
          document.querySelector(".image-studio a[download]")?.getAttribute("download") ===
          "image-80x120.webp",
      )
      await f.click(".studio-size input", { clickCount: 3 })
      await p.keyboard.type("40")
      await f.waitForFunction(
        () =>
          document.querySelector(".image-studio a[download]")?.getAttribute("download") ===
          "image-40x60.webp",
      )
      await f.click(".image-studio .is-primary")
      await f.waitForFunction(
        (url) => {
          const img = document.querySelector<HTMLImageElement>(".wp-block-image img")
          return img && img.src !== url && img.naturalWidth === 40 && img.naturalHeight === 60
        },
        {},
        original,
      )
      assert.equal(await f.$eval("figcaption", (el) => el.textContent), "Island notes")
      await f.click(".tabs button:first-child")
      await p.waitForSelector(".article-post textarea")
      await p.type(".article-post textarea", "A short introduction")
      const editCopy = async (selector: string) => {
        await p.click(selector)
        const dialog = await p.waitForSelector("dialog.photo-host iframe")
        const photo = await dialog!.contentFrame()
        await photo!.waitForSelector(".image-studio a[download]")
        await photo!.click('[data-choice="1"]')
        await photo!.waitForSelector(".image-studio a[download]")
        await photo!.click(".image-studio .is-primary")
        await p.waitForSelector("dialog.photo-host", { hidden: true })
      }
      await p.click(".article-post .bucket-launch")
      await p.waitForSelector(".mb-tiles button img")
      const sources = () =>
        p.$$eval(".mb-tiles img", (imgs) => imgs.map((img) => (img as HTMLImageElement).src))
      const initialSources = await sources()
      await p.click('.mb-mode [aria-label="List view"]')
      await p.waitForSelector('.mb-tiles[data-list="true"]')
      assert.deepEqual(await sources(), initialSources)
      await p.click('.mb-mode [aria-label="Grid view"]')
      await p.waitForSelector('.mb-tiles[data-list="false"]')
      await p.click(".mb-create")
      await p.type(".mb-new input", "Coast")
      await p.click(".mb-new button[type=submit]")
      await p.waitForSelector(".mb-folders [aria-label=Coast][aria-pressed=true]")
      await p.click(".mb-folders > button:first-child")
      await p.click(".mb-layout nav button:last-child")
      await p.click(".mb-tiles button:first-child")
      await p.click(".mb-tiles button:nth-child(2)")
      await snapshot("folders")
      const dragTo = async (selector: string) => {
        const { x, y } = await p.$eval(selector, (el) => {
          const r = el.getBoundingClientRect()
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
        })
        await p.mouse.move(x, y, { steps: 15 })
      }
      await dragTo(".mb-tiles button:first-child")
      await p.mouse.down()
      await dragTo(".mb-folders [aria-label=Coast]")
      await p.mouse.up()
      await p.waitForFunction(() =>
        document.querySelector(".mb-layout footer")?.textContent?.includes("moved to Coast"),
      )
      await p.click('[aria-label="Close Media Bucket"]')
      await p.click(".article-post .bucket-launch")
      await p.waitForSelector(".mb-folders [aria-label=Coast]")
      await p.click(".mb-folders [aria-label=Coast]")
      assert.deepEqual(await sources(), initialSources)
      const folderButton = (name: string) => '.mb-folders [aria-label="' + name + '"]'
      const createFolder = async (name: string, path: string) => {
        await p.click(".mb-create")
        await p.type(".mb-new input", name)
        await p.click(".mb-new button[type=submit]")
        await p.waitForSelector(folderButton(path) + "[aria-pressed=true]")
      }
      const menuAction = async (label: string) => {
        const item = await p.waitForSelector(".mb-context [role=menuitem]::-p-text(" + label + ")")
        await item!.click()
      }
      const contextBlank = async () => {
        const area = await p.$eval(".mb-body > section", (el) => {
          const r = el.getBoundingClientRect()
          return { x: r.right - 35, y: r.bottom - 30 }
        })
        await p.mouse.click(area.x, area.y, { button: "right" })
        await p.waitForSelector('.mb-context[aria-label="Library actions"]')
      }
      await p.click(folderButton("Actions for Coast"))
      await p.waitForSelector('.mb-context[aria-label="Coast"]')
      await p.keyboard.press("Escape")
      await p.waitForSelector(".mb-context", { hidden: true })
      await createFolder("Summer", "Coast/Summer")
      await p.click(folderButton("All files"))
      await contextBlank()
      await menuAction("New folder")
      await p.type(".mb-new input", "Archive")
      await p.click(".mb-new button[type=submit]")
      await p.waitForSelector(folderButton("Archive") + "[aria-pressed=true]")
      await dragTo(folderButton("Coast"))
      await p.mouse.down()
      await dragTo(folderButton("Archive"))
      await p.mouse.up()
      await p.waitForSelector(folderButton("Archive/Coast/Summer"))
      assert.deepEqual(await sources(), initialSources)
      const context = async (selector: string) => {
        await p.click(selector, { button: "right" })
        await p.waitForSelector(".mb-context [role=menuitem]")
      }
      await p.click(folderButton("Collapse Archive"))
      assert.equal(await p.$(folderButton("Archive/Coast")), null)
      assert.deepEqual(await sources(), initialSources)
      await p.click(folderButton("Expand Archive"))
      await p.waitForSelector(folderButton("Archive/Coast/Summer"))
      await context(folderButton("Archive"))
      await snapshot("folder-menu")
      await menuAction("Rename")
      await p.waitForSelector(".mb-new input")
      await p.click(".mb-new input", { clickCount: 3 })
      await p.keyboard.type("Travel")
      await p.click(".mb-new button[type=submit]")
      await p.waitForSelector(folderButton("Travel/Coast/Summer"))
      await p.click(folderButton("Travel/Coast"))
      assert.deepEqual(await sources(), initialSources)
      await p.mouse.move(10, 10)
      await snapshot("nested-folders")
      await context(folderButton("Travel/Coast"))
      await p.hover('.mb-context [aria-haspopup="menu"]')
      await menuAction("Top level")
      await p.waitForSelector(folderButton("Coast/Summer"))
      await dragTo(folderButton("Coast"))
      await p.mouse.down()
      await dragTo(folderButton("Travel"))
      await p.mouse.up()
      await p.waitForSelector(folderButton("Travel/Coast/Summer"))
      await context(folderButton("Travel"))
      await menuAction("Delete folder")
      await p.waitForSelector(".mb-folder-tools[role=alert]")
      await p.click(".mb-folder-tools .mb-delete")
      await p.waitForSelector(folderButton("Coast/Summer"))
      await p.click(folderButton("Coast"))
      assert.deepEqual(await sources(), initialSources)
      await p.click(".mb-layout nav button:last-child")
      await p.click(".mb-batch button:first-child")
      await p.click('.mb-batch [aria-label="Move to"]')
      await p.waitForSelector('.bd-option[data-value=""]')
      await p.click('.bd-option[data-value=""]')
      await p.waitForSelector(".mb-empty")
      await p.click(".mb-folders > button:nth-child(2)")
      assert.deepEqual(await sources(), initialSources)
      await p.click(".mb-folders [aria-label=Coast]")
      await context(folderButton("Coast/Summer"))
      await menuAction("Copy")
      await contextBlank()
      await menuAction("Paste")
      await p.waitForSelector(folderButton("Coast/Summer copy"))
      await p.click(folderButton("Coast/Summer copy"))
      await chord("x", "Control")
      await p.waitForSelector(folderButton("Coast/Summer copy") + '[data-cut="true"]')
      await p.click(folderButton("All files"))
      await chord("v", "Control")
      await p.waitForSelector(folderButton("Summer copy"))
      await p.click(folderButton("Coast"))
      await contextBlank()
      await snapshot("blank-menu")
      const [uploadPicker] = await Promise.all([p.waitForFileChooser(), menuAction("Upload files")])
      await uploadPicker.accept([
        "public/images/templates/blue.webp",
        "public/images/templates/cream.webp",
      ])
      await p.waitForSelector(".mb-tiles button:nth-child(2)")
      await context(".mb-tiles button:first-child")
      await snapshot("image-menu")
      await menuAction("Rename")
      await p.waitForSelector(".mb-filename:focus")
      await p.keyboard.type("Travel.webp")
      await p.click(".mb-body aside button.mb-primary")
      await p.waitForSelector('.mb-tiles [aria-label="Travel.webp"]')
      await click("Clear")
      const originals = await sources()
      await p.click('.mb-tiles [aria-label="Travel.webp"]')
      await chord("c", "Control")
      await chord("v", "Control")
      await p.waitForSelector('.mb-tiles [aria-label="Travel copy.webp"]')
      const copySrc = (await sources()).find((src) => !originals.includes(src))
      assert.ok(copySrc)
      await context('.mb-tiles [aria-label="Travel copy.webp"]')
      await menuAction("Cut")
      await p.click(folderButton("Coast/Summer"))
      await contextBlank()
      await snapshot("paste-menu")
      await menuAction("Paste")
      await p.waitForSelector('.mb-tiles [aria-label="Travel copy.webp"]')
      assert.deepEqual(await sources(), [copySrc])
      await context(".mb-tiles button:first-child")
      await menuAction("Delete")
      await p.waitForSelector(".mb-body aside .mb-delete")
      await p.click(".mb-body aside .mb-delete")
      await p.waitForSelector(".mb-empty")
      await p.click(folderButton("Coast"))
      assert.deepEqual(await sources(), originals)
      await p.keyboard.down("Meta")
      await p.click(".mb-tiles button:first-child")
      await p.keyboard.up("Meta")
      await p.keyboard.down("Shift")
      await p.click(".mb-tiles button:nth-child(2)")
      await p.keyboard.up("Shift")
      await p.waitForFunction(
        () => document.querySelectorAll(".mb-tiles [aria-pressed=true]").length === 2,
      )
      await snapshot("folder-selection")
      await context(".mb-tiles button:first-child")
      await menuAction("Delete 2 files")
      await p.waitForSelector(".mb-batch strong")
      await p.click(".mb-batch .mb-delete")
      await p.waitForSelector(".mb-empty")
      await p.click(".mb-folders > button:first-child")
      assert.deepEqual(await sources(), initialSources)
      await p.click(".mb-tiles button")
      const selectedSrc = () =>
        p.$eval(".media-bucket aside img", (el) => (el as HTMLImageElement).src)
      const before = await selectedSrc()
      const countImages = await p.$$eval(".mb-tiles img", (imgs) => imgs.length)
      await context(".mb-tiles button:first-child")
      await menuAction("Image Studio")
      const replaceDialog = await p.waitForSelector("dialog.photo-host iframe")
      const replaceFrame = await replaceDialog!.contentFrame()
      await replaceFrame!.waitForSelector(".image-studio a[download]")
      await replaceFrame!.click('[data-choice="1"]')
      await replaceFrame!.click('[data-choice="png"]')
      await replaceFrame!.waitForSelector('.image-studio a[download="image-40x40.png"]')
      await replaceFrame!.click(".replace-original")
      await replaceFrame!.click(".confirm-replace")
      await p.waitForSelector("dialog.photo-host", { hidden: true })
      assert.equal(await selectedSrc(), before)
      assert.equal(await p.$$eval(".mb-tiles img", (imgs) => imgs.length), countImages)
      await p.waitForFunction(
        () =>
          document.querySelector<HTMLImageElement>(".media-bucket aside img")?.naturalHeight === 40,
      )
      await f.waitForFunction(
        () => document.querySelector<HTMLImageElement>(".wp-block-image img")?.naturalHeight === 40,
      )
      assert.equal(
        await f.$eval(".wp-block-image img", (img) => (img as HTMLImageElement).src),
        before,
      )
      const folder = await mkdtemp(join(tmpdir(), "bucket-replace-"))
      try {
        const path = join(folder, "new-photo.jpg")
        const jpeg = await p.evaluate(() => {
          const canvas = document.createElement("canvas")
          canvas.width = 52
          canvas.height = 42
          const ctx = canvas.getContext("2d")!
          ctx.fillStyle = "#3858e9"
          ctx.fillRect(0, 0, 52, 42)
          return canvas.toDataURL("image/jpeg").split(",")[1]
        })
        await writeFile(path, Buffer.from(jpeg, "base64"))
        for (const cancel of [true, false]) {
          if (!cancel) {
            await p.click(".mb-tiles button:nth-child(2)")
            await context(".mb-tiles button:first-child")
          }
          const [picker] = await Promise.all([
            p.waitForFileChooser(),
            cancel ? p.click(".mb-replace") : menuAction("Replace from computer"),
          ])
          await picker.accept([path])
          await p.waitForSelector(".mb-replacement button:last-child:enabled")
          await snapshot("replace-computer")
          await p.click(
            cancel ? ".mb-replacement button:first-child" : ".mb-replacement button:last-child",
          )
          await p.waitForSelector(".mb-replacement", { hidden: true })
          assert.equal(await selectedSrc(), before)
          assert.equal(await p.$$eval(".mb-tiles img", (imgs) => imgs.length), countImages)
          await f.waitForFunction(
            (width) =>
              document.querySelector<HTMLImageElement>(".wp-block-image img")?.naturalWidth ===
              width,
            {},
            cancel ? 40 : 52,
          )
        }
        assert.equal(
          await p.evaluate(async (url) => (await fetch(url)).headers.get("content-type"), before),
          "image/jpeg",
        )
      } finally {
        await rm(folder, { recursive: true, force: true })
      }
      await editCopy(".media-bucket .photo-launch")
      const copy = await selectedSrc()
      assert.notEqual(copy, before)
      assert.ok(
        await p.$$eval(
          ".mb-tiles img",
          (imgs, url) => imgs.some((img) => (img as HTMLImageElement).src === url),
          before,
        ),
      )
      await p.click(".media-bucket footer .mb-primary")
      await p.waitForSelector(".article-post .post-cover img")
      assert.equal(await p.$eval(".post-cover img", (el) => (el as HTMLImageElement).src), copy)
      await p.click(".article-post .photo-launch")
      const featured = (await p.waitForSelector("dialog.photo-host iframe"))!
      const featuredFrame = (await featured.contentFrame())!
      await featuredFrame.waitForSelector(".image-studio a[download]")
      await featuredFrame.click(".studio-size input", { clickCount: 3 })
      await p.keyboard.type("30")
      await featuredFrame.waitForSelector('.image-studio a[download="image-30x30.webp"]')
      await featuredFrame.click(".replace-original")
      await featuredFrame.click(".confirm-replace")
      await p.waitForSelector("dialog.photo-host", { hidden: true })
      await p.waitForFunction(
        () => document.querySelector<HTMLImageElement>(".post-cover img")?.naturalWidth === 30,
      )
      assert.equal(await p.$eval(".post-cover img", (el) => (el as HTMLImageElement).src), copy)
      await editCopy(".article-post .photo-launch")
      const cover = await p.$eval(".post-cover img", (el) => el.getAttribute("src"))
      assert.notEqual(new URL(cover!, base).href, copy)
      await f.click("p.wp-block")
      await p.keyboard.press("End")
      await p.keyboard.press("Enter")
      // Paste a portable block document, as when copying between WordPress sites.
      await f.evaluate(() => {
        const data = new DataTransfer()
        data.setData(
          "text/html",
          `<!-- wp:list --><ul class="wp-block-list"><!-- wp:list-item --><li>Walk</li><!-- /wp:list-item --></ul><!-- /wp:list -->
<!-- wp:list {"ordered":true} --><ol class="wp-block-list"><!-- wp:list-item --><li>Sail</li><!-- /wp:list-item --></ol><!-- /wp:list -->
<!-- wp:columns --><div class="wp-block-columns"><!-- wp:column --><div class="wp-block-column"><!-- wp:group {"layout":{"type":"grid","columnCount":2},"style":{"spacing":{"blockGap":"14px"}}} --><div class="wp-block-group"><!-- wp:paragraph --><p>Inside</p><!-- /wp:paragraph -->
<!-- wp:paragraph --><p><a href="/news" target="_blank" rel="noreferrer noopener">Read more</a></p><!-- /wp:paragraph --></div><!-- /wp:group --></div><!-- /wp:column --></div><!-- /wp:columns -->`,
        )
        document.activeElement!.dispatchEvent(
          new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
        )
      })
      await f.waitForSelector(".wp-block-columns .wp-block-group p")
      await f.waitForSelector("ul.wp-block-list")
      await f.waitForSelector("ol.wp-block-list")
      const count = async () =>
        f.$$eval(".is-root-container > [data-block]", (blocks) => blocks.length)
      const total = await count()
      assert.ok(total >= 7)
      await f.click("h2.wp-block")
      const command = async (name: string) => {
        await f.click(".palette")
        await f.waitForSelector(".commands input")
        await f.type(".commands input", name)
        await p.keyboard.press("Enter")
      }
      await command("Duplicate block")
      await f.waitForFunction(() => document.querySelectorAll("h2.wp-block").length === 2)
      const duplicate = await f.$$eval("h2.wp-block", (items) => items[1].id)
      await f.$$eval("h2.wp-block", (items) => (items[1] as HTMLElement).focus())
      await f.waitForFunction(
        (id) => document.getElementById(id)?.classList.contains("is-selected"),
        {},
        duplicate,
      )
      const order = async () =>
        f.$$eval(".is-root-container > [data-block]", (items) => items.map((b) => b.id))
      await p.keyboard.type("Copy")
      await p.mouse.move(400, 400, { steps: 10 })
      await f.waitForSelector('button[aria-label="Move up"]', { visible: true })
      const position = (await order()).indexOf(duplicate)
      await f.click('button[aria-label="Move up"]')
      await f.waitForFunction(
        (id, index) =>
          document.querySelectorAll(".is-root-container > [data-block]")[index]?.id === id,
        {},
        duplicate,
        position - 1,
      )
      await command("Delete block")
      await f.waitForFunction(() => document.querySelectorAll("h2.wp-block").length === 1)
      assert.equal(await count(), total)
      await command("Code editor")
      await f.waitForSelector(".source")
      assert.match(
        await f.$eval(".source", (el) => (el as HTMLTextAreaElement).value),
        /wp:columns/,
      )
      await p.keyboard.press("Escape")
      await f.waitForSelector(".source", { hidden: true })
      await f.click(".save")
      await f.waitForFunction(() => document.querySelector(".save")?.textContent === "Saved")
      const w = await workspace(site.id)
      const draft = Object.values(w!.docs).find((d) => d.slug === "early-boats")!
      assert.match(draft.nodes.at(-1)!.p.html, /alt="Harbour at dawn"/)
      assert.match(draft.nodes.at(-1)!.p.html, /Island notes/)
      assert.equal(draft.data.cover, cover)
      assert.equal(draft.data.excerpt, "A short introduction")
      assert.equal(draft.title, "Early boats at sunrise")
      assert.ok(draft.nodes.some((n) => n.p.gutenberg?.includes("wp:columns")))
      await p.reload()
      const reloaded = await editor()
      await reloaded.waitForSelector(".wp-block-columns .wp-block-group p")
      await reloaded.waitForSelector("ol.wp-block-list")
      await reloaded.waitForSelector("ul.wp-block-list")
      await reloaded.waitForSelector('img[alt="Harbour at dawn"]')
      assert.equal(await reloaded.$eval("h2.wp-block", (el) => el.textContent), "Heading text")
      assert.equal(await reloaded.$eval("figcaption", (el) => el.textContent), "Island notes")
      assert.equal(
        await reloaded.$eval(".paper > textarea", (el) => (el as HTMLTextAreaElement).value),
        draft.title,
      )
      assert.deepEqual(
        await reloaded.$$eval(".is-root-container > [data-block]", (nodes) =>
          nodes.map((el) => el.getAttribute("data-type")),
        ),
        draft.nodes.map((n) => "core/" + n.p.gutenberg.match(/<!-- wp:([^ ]+)/)![1]),
      )
      await reloaded.evaluate(() =>
        Array.from(document.querySelectorAll("button"))
          .find((b) => b.innerText === "Publish")
          ?.click(),
      )
      await click("Publish selection")
      await reloaded.waitForFunction(
        () => document.querySelector(".save")?.textContent === "Published",
      )
      assert.ok((await workspace(site.id))?.live[draft.id])
      const publicTab = await browser.newPage()
      try {
        await publicTab.goto(site.url + "/article/" + draft.slug, { timeout: 60000 })
        await publicTab.waitForSelector(".article-blocks .wp-block-group.is-layout-grid", {
          timeout: 8000,
        })
        for (const width of [1280, 390]) {
          await publicTab.setViewport({ width, height: 800 })
          const result = await publicTab.$eval(
            ".article-blocks .wp-block-group.is-layout-grid",
            (el) => {
              const style = getComputedStyle(el)
              const a = el.querySelector("a")
              return [
                style.display,
                style.gap,
                style.gridTemplateColumns.split(" ").length,
                a?.target,
                a?.relList.contains("noopener"),
              ]
            },
          )
          assert.deepEqual(result, ["grid", "14px", 2, "_blank", true])
        }
      } finally {
        await publicTab.close()
      }
      await p.reload()
      const live = await editor()
      await live.click("p.wp-block")
      await p.keyboard.type("update ")
      await live.waitForFunction(() => document.querySelector(".save")?.textContent === "Saved")
      // Focus whitespace below a short article, then exercise the native
      // block shortcuts separately from the publishing assertions.
      await p.setViewport({ width: 1320, height: 1850 })
      await p.mouse.click(100, 1660)
      await live.waitForSelector(".is-root-container > p.is-selected")
      await p.keyboard.press("Space")
      await p.keyboard.type("A new ending")
      await live.waitForFunction(() =>
        document
          .querySelector(".is-root-container > p.is-selected")
          ?.textContent?.includes("A new ending"),
      )
      await chord("a", "Control")
      if (!(await live.$('[data-has-multi-selection="true"]'))) await chord("a", "Control")
      await live.waitForSelector('[data-has-multi-selection="true"]')
      assert.equal(
        await live.$$eval(".is-root-container > .is-multi-selected", (items) => items.length),
        total + 1,
      )
      await p.keyboard.press("Escape")
      await live.click("h2.wp-block")
      await chord("d", "Control", "Shift")
      await live.waitForFunction(() => document.querySelectorAll("h2.wp-block").length === 2)
      const mac = await live.evaluate(() => /Mac/.test(navigator.platform))
      await chord("z", mac ? "Control" : "Shift", "Alt")
      await live.waitForFunction(() => document.querySelectorAll("h2.wp-block").length === 1)
      await live.click("h2.wp-block")
      await chord("y", "Control", "Alt")
      await p.keyboard.type("Inserted after heading")
      await live.waitForFunction(
        () => document.querySelector("h2.wp-block + p")?.textContent === "Inserted after heading",
      )
      await chord("h", mac ? "Control" : "Shift", "Alt")
      await live.waitForSelector(".shortcuts")
      await live.type(".shortcuts input", "ctrl+s")
      assert.deepEqual(
        await live.$$eval(".shortcut-results section > div", (rows) =>
          rows.map((row) => row.firstChild?.textContent),
        ),
        ["Save changes"],
      )
      await p.keyboard.press("Escape")
      await live.waitForSelector(".shortcuts", { hidden: true })
      await live.waitForFunction(() => document.activeElement?.closest(".editor-styles-wrapper"))
      await p.keyboard.type("!")
      await live.waitForFunction(
        () => document.querySelector("h2.wp-block + p")?.textContent === "Inserted after heading!",
      )
      await chord(",", "Control", "Shift")
      await live.waitForSelector(".right", { hidden: true })
      await chord(",", "Control", "Shift")
      await live.waitForSelector(".right")
      await chord("0", "Control", "Shift")
      await live.waitForSelector(".editor.zoom")
      await p.keyboard.press("Escape")
      await live.waitForSelector(".editor.zoom", { hidden: true })
      await chord("o", mac ? "Control" : "Shift", "Alt")
      await live.waitForSelector(".left [role=treegrid]")
      await chord("o", mac ? "Control" : "Shift", "Alt")
      await live.waitForSelector(".left", { hidden: true })
      await chord("s", "Control")
      await live.waitForFunction(() => document.querySelector(".save")?.textContent === "Saved")
      await p.setViewport({ width: 375, height: 720 })
      await live.waitForSelector(".fixed", { visible: true })
      await live.waitForFunction(() => document.body.scrollWidth === 375)
      assert.equal(await live.evaluate(() => document.body.scrollWidth), 375)
      await snapshot("mobile")
      await p.setViewport({ width: 320, height: 720 })
      await live.waitForSelector('[aria-label="Show more tools"]', { visible: true })
      await live.click('[aria-label="Show more tools"]')
      await live.waitForFunction(() => document.querySelector(".toolbar-strip")!.scrollLeft > 0)
      await live.waitForSelector('[aria-label="Show previous tools"]', { visible: true })
      await live.click('[aria-label="Show previous tools"]')
      await live.waitForFunction(() => document.querySelector(".toolbar-strip")!.scrollLeft === 0)
      await p.setViewport({ width: 1280, height: 800 })
      const oldSite = await db.site.create({
        data: {
          title: "Classic site",
          url: site.url + "-classic",
          subdomain: id + "-classic",
          userId: user.id,
        },
      })
      try {
        const article = await db.article.create({
          data: {
            title: "Classic",
            slug: "classic",
            authorId: user.id,
            authorIds: [user.id],
            siteId: oldSite.id,
            html: "<p>Old <strong>text</strong></p>",
            categories: [],
          },
        })
        await p.goto(
          base.origin +
            "/dashboard/" +
            oldSite.id +
            "/projects/website/articles/" +
            article.id +
            "/editor",
          { timeout: 60000 },
        )
        const classic = await editor()
        await p.waitForSelector(".text-draw", { hidden: true })
        await classic.waitForSelector("p.wp-block strong")
        await classic.click("p.wp-block")
        await p.keyboard.press("End")
        await p.keyboard.type(" revised")
        await classic.waitForFunction(
          () => document.querySelector(".save")?.textContent === "Saved",
        )
        const updated = await db.article.findUniqueOrThrow({ where: { id: article.id } })
        assert.match(updated.html!, /revised/)
        assert.match(updated.html!, /<strong>/)
      } finally {
        await db.site.delete({ where: { id: oldSite.id } })
      }
      assert.deepEqual(failures, [])
    } catch (error) {
      await snapshot("failed")
      console.error(p.url(), failures)
      throw error
    }
  } finally {
    await browser.close()
    await db.site.delete({ where: { id: site.id } })
    await db.user.delete({ where: { id: user.id } })
  }
})
