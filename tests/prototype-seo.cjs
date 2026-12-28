const { load } = require("cheerio")
const assert = require("node:assert/strict")
const base = process.env.SEO_BASE_URL || "http://localhost:3000"
const origin = "https://www.meindesk.gr"
async function read(path, xml = false) {
  const r = await fetch(base + path, {
    headers: { "user-agent": "Googlebot" },
    signal: AbortSignal.timeout(60000),
  })
  assert.equal(r.status, 200, path)
  return load(await r.text(), { xml })
}
async function audit() {
  const map = await read("/sitemap.xml", true)
  const urls = map("url")
    .toArray()
    .filter((node) =>
      /^https:\/\/www\.meindesk\.gr\/(prototype|resources|support)(\/|\?|$)/.test(
        map(node).find("loc").text(),
      ),
    )
  assert.ok(urls.length >= 166, String(urls.length))
  const seen = new Set(),
    titles = new Set(),
    images = new Set(),
    errors = []
  const count = urls.length
  async function worker() {
    while (urls.length) {
      const node = urls.pop(),
        url = map(node).find("loc").text()
      try {
        assert(!seen.has(url), "duplicate URL")
        seen.add(url)
        const $ = await read(url.slice(origin.length))
        assert.equal($("link[rel=canonical]").attr("href"), url)
        assert.equal($('meta[property="og:url"]').attr("content"), url)
        assert.doesNotMatch($("meta[name=robots]").attr("content") || "", /noindex/)
        const title = $("title").text()
        assert(title && !titles.has(title), "duplicate or missing title " + title)
        titles.add(title)
        assert.equal($("h1").length, 1, "h1 count " + $("h1").length)
        assert($("meta[name=description]").attr("content"), "missing description")
        for (const lang of ["el", "en", "x-default"]) {
          const target = url.split("?")[0] + (lang === "en" ? "?lang=en" : "")
          assert.equal(
            map(node)
              .find('[hreflang="' + lang + '"]')
              .attr("href"),
            target,
          )
          assert.equal($('link[hreflang="' + lang + '"]').attr("href"), target)
        }
        const image = $('meta[property="og:image"]').attr("content")
        assert(image?.startsWith(origin + "/"), image)
        assert.equal($('meta[name="twitter:image"]').attr("content"), image)
        images.add(image)
        $('script[type="application/ld+json"]').each((_, e) => JSON.parse($(e).text()))
      } catch (e) {
        errors.push([url, e.message])
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  for (const path of ["/prototype/login", "/prototype/register"]) {
    const $ = await read(path)
    assert.match($("meta[name=robots]").attr("content"), /noindex/)
  }
  for (const image of images) {
    const r = await fetch(base + image.slice(origin.length), { method: "HEAD" })
    if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) errors.push([image, r.status])
  }
  console.log({ count, images: images.size, failures: errors.length }, errors.slice(0, 8))
  if (errors.length) process.exitCode = 1
}
audit().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
