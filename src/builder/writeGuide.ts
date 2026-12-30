import { walk, node, type Block, type Doc } from "./model"
const text = (text: string) => node("Text", { text })
const code = (label: string, code: string) =>
  node("Component", { component: "DocumentationCode", version: "1", label, code }, {}, [], label)
const section = (anchor: string, title: string, method: string, ...children: Block[]) =>
  node(
    "Section",
    { anchor, docMethod: method, docGroup: anchor === "write-keys" ? "Write API" : "" },
    {},
    [node("Heading", { text: title, level: "2" }), ...children],
    title,
  )
const playgroundHelp = "In the official docs playground, select v2 and POST, PATCH or DELETE. Enter your project ID from Developer Hub. Enter a scoped key and a JSON object for POST or PATCH. Use data.id for PATCH and DELETE, and optionally data.revision for If-Match. These requests change real drafts."
export function writeGuide() {
  const curl = (method: string, path: string, body?: object) =>
    code(
      method + " · " + path,
      [
        "curl -i -X " + method + ' "$BASE/' + path + '"',
        '  -H "Authorization: Bearer $MEINDESK_KEY"',
        ...(body
          ? ['  -H "Content-Type: application/json"', "  --data '" + JSON.stringify(body) + "'"]
          : []),
      ].join(" " + String.fromCharCode(92) + "\n"),
    )
  return [
    section(
      "write-keys",
      "API keys and permissions",
      "",
      text(
        "Open your website’s **Settings → API Connections → Write API keys** as its owner. Choose New key, set an expiry and select only the permissions your integration needs. Copy the key once into a server secret store. To rotate it, switch to a new key and revoke the old one.",
      ),
      text(
        "Keep keys out of browser code, logs, URLs and published examples. Run writes from your backend. " + playgroundHelp + " Set MEINDESK_KEY in your server environment and use your own project ID.",
      ),
      code("Terminal · configure your website", 'BASE="https://meindesk.gr/api/v2/$SITE_ID"'),
      text(
        "Grant **create**, **update** and **delete** separately for pages, articles, collections, items and products. For example, articles:create cannot edit or delete articles. Keys cannot publish. Review drafts in Publish, where the integration name and key suffix identify each change.",
      ),
      text(
        "Each key has 60 authenticated requests per minute. Respect Retry-After on 429. POST and PATCH require application/json, up to 64 KiB. No query parameters. Use document IDs for updates and deletes.",
      ),
    ),
    section(
      "write-create",
      "Create pages and articles",
      "POST",
      text(
        "POST to the resource list. Supply a title, an optional slug and plain text. The response includes the new ID and draft revision. GET continues to show the last published release.",
      ),
      curl("POST", "pages", { title: "About", slug: "about", text: "Our story" }),
      curl("POST", "articles", {
        title: "Release notes",
        slug: "release-notes",
        author: "Editorial team",
        text: "Today we launched our API.",
      }),
      code(
        "201 · Example response",
        JSON.stringify(
          {
            data: { id: "example", deleted: false, revision: "revision-id" },
            meta: { draft: true, generation: 3 },
          },
          null,
          2,
        ),
      ),
    ),
    section(
      "write-update",
      "Update a draft",
      "PATCH",
      text(
        "Send only fields you want to change. To avoid overwriting a newer edit, use the quoted data.revision from your last write as If-Match. A stale revision returns 412. Text updates support empty or single text-block documents. Edit complex layouts in Canvas.",
      ),
      curl("PATCH", "articles/ARTICLE_ID", { title: "Updated release notes", excerpt: "What changed" }),
      code(
        "Node.js · conditional update",
        `async function updatePage(siteId, id, revision, title) {
  const res = await fetch("https://meindesk.gr/api/v2/" + siteId + "/pages/" + id, {
    method: "PATCH",
    headers: {
      "Authorization": "Bearer " + process.env.MEINDESK_KEY,
      "Content-Type": "application/json",
      "If-Match": JSON.stringify(revision)
    },
    body: JSON.stringify({ title })
  })
  const result = await res.json()
  if (!res.ok) throw Error(result.error.message)
  return result.data
}`,
      ),
    ),
    section(
      "write-collections",
      "Collections and items",
      "POST",
      text(
        "Use the collection ID and field IDs returned by the first call in the next request. PATCH on collections adds fields without replacing existing definitions. Item values are strings keyed by text or number field IDs. The parent collection cannot be changed.",
      ),
      curl("POST", "collections", { title: "Destinations", fields: [{ name: "City", type: "text" }] }),
      curl("POST", "items", {
        title: "Athens",
        collection: "COLLECTION_ID",
        values: { FIELD_ID: "Athens" },
      }),
      curl("PATCH", "collections/COLLECTION_ID", { fields: [{ name: "Population", type: "number" }] }),
      curl("PATCH", "items/ITEM_ID", { values: { FIELD_ID: "Paris" } }),
    ),
    section(
      "write-products",
      "Create a product",
      "POST",
      text(
        "Set up the store and cart in Studio first. Price is a positive integer in minor currency units. Use PATCH /products/PRODUCT_ID to change price or title.",
      ),
      curl("POST", "products", { title: "Notebook", price: 1250, text: "A pocket notebook." }),
    ),
    section(
      "write-delete",
      "Delete a draft record",
      "DELETE",
      text(
        "DELETE stages removal from the next release. Check references first. Remove collection entries before their collection. The homepage and required documents are protected. Review changes in Publish before going live.",
      ),
      curl("DELETE", "pages/PAGE_ID"),
      curl("DELETE", "articles/ARTICLE_ID"),
      curl("DELETE", "items/ITEM_ID"),
      curl("DELETE", "collections/COLLECTION_ID"),
      text(
        "**401** Invalid, expired or revoked key. **403** Missing permission. **409** Check references or simultaneous edits. **412** Stale revision. **413** Body too large. **415** Send JSON. **422** Check fields, paths and dependencies. Verify the draft before retrying a failed write.",
      ),
    ),
  ]
}
export function upgradeGuide(page: Doc) {
  if(page.data.guideLayout==="blocks") {
    const keys = walk(page.nodes).find(n => n.p.anchor === "write-keys")
    const note = keys?.children.find(n => n.p.text?.includes("The public playground supports GET only."))
    if (!note) return false
    const next = note.p.text.replace(/The public playground supports GET only\.[^.]*DELETE\. Enter a scoped key[^]*?These requests change real drafts\./, playgroundHelp)
    if (next === note.p.text) throw Error("Unexpected playground help")
    note.p.text = next
    return true
  }
  const keys = page.nodes.find((n) => n.p.anchor === "write-keys")
  if (keys) {
    const old = "The playground only sends public GET requests."
    const note = keys.children.find((n) => n.p.text?.includes(old))
    if (!note) return false
    note.p.text = note.p.text.replace(old, playgroundHelp)
    return true
  }
  const start = page.nodes.find((n) => n.p.anchor === "start")
  const intro = start?.children.find((n) => n.p.text?.startsWith("**Public reads only.**"))
  if (intro)
    intro.p.text =
      "**Public reads, private writes.** GET returns published content without a key. Server integrations can edit drafts with scoped API keys. Review and publish in the dashboard."
  const errors = page.nodes.find((n) => n.p.anchor === "errors")
  for (const b of errors?.children || [])
    if (b.p.text) b.p.text = b.p.text.replace("Remove Authorization.", "Remove Authorization on GET.")
  const pos = page.nodes.findIndex((n) => n.p.anchor === "errors")
  page.nodes.splice(pos < 0 ? page.nodes.length : pos, 0, ...writeGuide())
  return true
}
