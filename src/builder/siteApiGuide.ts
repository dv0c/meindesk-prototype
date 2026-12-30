import {nativeGuide} from "./nativeGuide"
import { upgradeGuide } from "./writeGuide"
import { doc, node, type Block } from "./model"
import { v2Endpoints, quota } from "./contentV2"
export function guideHome() {
  const base = "API_ORIGIN/api/v2/YOUR_SITE_ID"
  const text = (text: string) => node("Text", { text })
  const code = (label: string, code: string) =>
    node("Component", { component: "DocumentationCode", version: "1", label, code }, {}, [], label)
  const section = (anchor: string, title: string, ...body: Block[]) =>
    node(
      "Section",
      { anchor },
      {},
      [node("Heading", { text: title, level: anchor === "start" ? "1" : "2" }), ...body],
      title,
    )
  const home = doc(
    "page",
    "Sites API",
    [
      section(
        "start",
        "Sites API",
        text(
          "Build with the pages, articles, products and collections you publish in Meindesk. Use the examples here with this documentation site, then substitute your own project ID from Developer Hub.",
        ),
        code("First request · Terminal", 'curl -i "' + base + '/site"'),
        text(
          "**Public reads only.** Publish a release before making your first request. No API key is needed. Keep private data out of published content. Use the dashboard for edits and preview.",
        ),
        code(
          "JavaScript · list pages",
          `const response = await fetch("${base}/pages?limit=10")
if (!response.ok) throw new Error(String(response.status))
const { data, meta } = await response.json()
for (const page of data) console.log(page.title, page.path)`,
        ),
      ),
      section(
        "pagination",
        "Filtering and pagination",
        text(
          "List endpoints return **data** and **meta**. Use page (starts at 1) and limit (1–100, default 20). Stop when meta.hasMore is false. Use meta.version to detect a new release between requests.",
        ),
        text(
          "Sort with order, title or -title. q matches the title, slug or excerpt, ignoring case. Send up to 120 characters. Encode query values with URLSearchParams.",
        ),
        code(
          "Response · abbreviated",
          JSON.stringify(
            {
              data: [{ id: "home", type: "page", title: "Sites API", path: "/" }],
              meta: { page: 1, limit: 20, total: 1, pages: 1, hasMore: false },
            },
            null,
            2,
          ),
        ),
      ),
      section(
        "limits",
        "Rate limits and caching",
        text(
          "Each website shares **" +
            quota +
            " requests per UTC minute** across clients and replicas. Conditional requests also count. Read X-RateLimit-Limit, X-RateLimit-Remaining and X-RateLimit-Reset (Unix seconds). On 429 or 503, wait for Retry-After seconds before retrying. Limit retries and add jitter.",
        ),
        text(
          "Store ETag and send it back in If-None-Match. A 304 has no body. Reuse your saved response. X-Cache shows HIT, MISS or COALESCED for the server’s release snapshot. Publishing changes the release key.",
        ),
        code(
          "Conditional GET",
          `const url = "${base}/site"
const first = await fetch(url)
if (!first.ok) throw new Error(String(first.status))
const saved = await first.json()
const next = await fetch(url, {
  headers: { "If-None-Match": first.headers.get("ETag") }
})
if (!next.ok && next.status !== 304) throw new Error(String(next.status))
console.log(next.status === 304 ? saved : await next.json())`,
        ),
      ),
      ...v2Endpoints.map(([path, title, description, query]) =>
        section(
          "ref-" + path.split("/")[0].replace(".", "-") + (path.includes(":") ? "-detail" : ""),
          title,
          text("**GET** /api/v2/{siteId}/" + path),
          text(
            description +
              (path.includes(":") ? " Replace :key with an ID or slug. Use IDs for stable links." : "") +
              (query ? " Parameters: " + query.split(" ").join(", ") + "." : "") +
              (path === "search" ? " q is required." : "") +
              (path.startsWith("items") ? " Use collection to scope by collection ID or slug." : ""),
          ),
          code(
            "Terminal · GET",
            `curl -i "${base}/${path.replace(":key", path.startsWith("pages") ? "home" : "RECORD_ID")}${path === "search" ? "?q=Sites" : query.includes("limit") ? "?limit=10" : ""}"`,
          ),
        ),
      ),
      section(
        "errors",
        "Errors and retries",
        text(
          "**400** Check for unsupported, duplicate or invalid parameters. Remove Authorization. **404** Check the site ID, release and record. **409** Use an ID to resolve duplicate slugs. **414** Keep URLs under 2,048 characters.",
        ),
        text(
          "**429** The site reached its minute quota. **503** The server is busy or unavailable. Include X-Request-Id when reporting a problem.",
        ),
        code(
          "Error · JSON",
          JSON.stringify(
            { error: { code: "invalid_query", message: "Check parameter limit", requestId: "example" } },
            null,
            2,
          ),
        ),
      ),
      section(
        "compatibility",
        "Working with v1",
        text(
          "Keep /api/v1/{siteId}/render for complete Builder layouts and existing SDKs. v2 returns a smaller public projection. List calls return summaries. Fetch a detail for text blocks, collection fields or item values.",
        ),
      ),
    ],
    { apiDocs: "yes", sitesGuide: "v2" },
    "home",
    "",
  )
  upgradeGuide(home)
  nativeGuide(home)
  return home
}
