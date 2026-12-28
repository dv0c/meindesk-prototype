import { doc, node, type Block, type Library } from "@/builder/model"
import { endpoints } from "@/components/Settings/contentApi"

export function docsPage(docs: Library) {
  return Object.values(docs).find((d) => d.kind === "page" && d.data.apiDocs === "yes")
}

export function createDocsPage(docs: Library) {
  const siteId = "YOUR_SITE_ID"
  const origin = "API_ORIGIN"
  const base = origin + "/api/v1/" + siteId
  const text = (text: string) => node("Text", { text })
  const sample = (label: string, code: string) =>
    node(
      "Component",
      {
        component: "DocumentationCode",
        version: "1",
        label,
        code,
      },
      {},
      [],
      label,
    )
  const section = (anchor: string, title: string, ...children: Block[]) =>
    node(
      "Section",
      { anchor },
      {},
      [node("Heading", { text: title, level: anchor === "start" ? "1" : "2" }), ...children],
      title,
    )
  const page = doc(
    "page",
    "Content API",
    [
      section(
        "start",
        "Content API",
        text(
          "Build a React feed from published articles or render an entire Visual Builder page in Next.js. Both read from the same published release.",
        ),
        text(
          "**1. Publish.** In Page Builder, select the home page and the content you need, then publish. Local demo projects have no public API.",
        ),
        text(
          "**2. Connect.** Open API Connections from your website settings. Choose Published website and send the request. Copy your site ID from the URL between /v1/ and /render. Replace YOUR_SITE_ID below if you opened this page directly.",
        ),
        sample("Terminal", `curl -i "${base}/render"`),
        text(
          "**3. Verify.** Look for HTTP 200, schema 1 and preview false. The version identifies the release. paths maps public URLs to document IDs. Use those IDs to read docs.",
        ),
        sample(
          "Response · abbreviated",
          JSON.stringify(
            {
              schema: 1,
              siteId,
              version: 3,
              preview: false,
              paths: { "/": "home" },
              docs: { home: { kind: "page", title: "Home" } },
            },
            null,
            2,
          ),
        ),
      ),
      section(
        "react",
        "React",
        text(
          "For a custom design, request only the fields you need from the articles list and render them as JSX. This example starts with an existing React app. Add the component below, then import it in App.jsx.",
        ),
        text(
          "**Serve the feed.** For a separate frontend domain, expose a fixed same-origin route on your backend to avoid browser cross-origin restrictions. Here is an Express handler for a Node server with fetch. Register it before the SPA fallback. In development, proxy /api/feed to that server or use the Vite option below.",
        ),
        sample(
          "server.js · Express",
          `app.get("/api/feed", async (_req, res) => {
  try {
    const upstream = await fetch("${base}/articles?limit=6", {
      signal: AbortSignal.timeout(10000)
    })
    if (!upstream.ok) return res.sendStatus(upstream.status)
    res.json(await upstream.json())
  } catch {
    res.sendStatus(502)
  }
})`,
        ),
        text(
          "**Vite development alternative.** To try the component without Express, merge this proxy into vite.config.js and restart Vite. Deploy the backend route above when serving the production build.",
        ),
        sample(
          "vite.config.js",
          `export default {
  server: {
    proxy: {
      "/api/feed": {
        target: "${origin}",
        changeOrigin: true,
        rewrite: () => "/api/v1/${siteId}/articles?limit=6"
      }
    }
  }
}`,
        ),
        sample(
          "src/Feed.jsx",
          `import { useEffect, useState } from "react"

export default function Feed() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      const res = await fetch("/api/feed", { signal: controller.signal })
      if (!res.ok) throw Error("Feed returned " + res.status)
      const rows = await res.json()
      if (!Array.isArray(rows)) throw Error("Unexpected feed format")
      setPosts(rows)
    }
    load().catch(e => {
      if (!controller.signal.aborted) setError(e.message)
    })
    return () => controller.abort()
  }, [])

  if (error) return <p role="alert">{error}</p>
  if (!posts) return <p>Loading articles…</p>
  if (!posts.length) return <p>No articles yet.</p>
  return posts.map(post => (
    <article key={post.id}>
      <h2>{post.title}</h2>
      <p>{post.excerpt}</p>
    </article>
  ))
}`,
        ),
        sample(
          "src/App.jsx",
          `import Feed from "./Feed"

export default function App() {
  return <main><h1>Latest articles</h1><Feed /></main>
}`,
        ),
        text(
          "Run npm run dev. Check /api/feed in the Network panel. You should see an array with up to six entries. For a detail view, request /articles/:article using the article slug. Render text fields directly in JSX.",
        ),
      ),
      section(
        "next",
        "Next.js",
        text(
          "In an App Router project, fetch on the server. Set these variables in .env.local, restart the dev server and configure the same values on your host. Use an HTTPS origin in production.",
        ),
        sample(
          ".env.local",
          `PROTOTYPE_URL=${origin}
PROTOTYPE_SITE=${siteId}`,
        ),
        sample(
          "app/news/page.jsx",
          `export default async function News() {
  const { PROTOTYPE_URL, PROTOTYPE_SITE } = process.env
  const url = new URL("/api/v1/" + PROTOTYPE_SITE + "/articles", PROTOTYPE_URL)
  url.searchParams.set("limit", "6")
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw Error("Content API returned " + res.status)
  const posts = await res.json()
  return <main>{posts.map(post => (
    <article key={post.id}><h2>{post.title}</h2><p>{post.excerpt}</p></article>
  ))}</main>
}`,
        ),
        text(
          "Visit /news. Each request reads the current release. If you cache published data in your application, invalidate it after publishing.",
        ),
      ),
      section(
        "builder",
        "Visual Builder",
        text(
          "To preserve typography, layout, widgets and bindings, use the bundled renderer. From the MeinDesk repository root, export the starter to a new directory. Add the .env.local file above before starting it.",
        ),
        sample(
          "Terminal",
          `node scripts/export-prototype.mjs ../prototype-next
cd ../prototype-next
npm install
npm run dev`,
        ),
        text(
          "Open localhost:3080. The starter includes the SDK source. getWebsite loads /render and validates the response. Keep the complete docs object so references resolve. To embed just one section, copy its ID from Developer Hub → Pages and sections. Use the ID of the page that owns it.",
        ),
        sample(
          "app/feature/page.jsx",
          `import { getWebsite } from "../../prototype/sdk-server"
import { Renderer } from "../Renderer"

export default async function Feature() {
  const site = await getWebsite()
  const pageId = site.paths["/"]
  if (!pageId) return null
  return <Renderer site={site} pageId={pageId} sectionId="YOUR_SECTION_ID" />
}`,
        ),
        text(
          "Remove sectionId to render the full page. Moving a layer preserves its ID. Recreating it can change that ID. For custom React components, register a name and version in app/Renderer.tsx, then set the same values on a Component block and supply JSON properties.",
        ),
        sample(
          "Inside the registry object",
          `"Notice@1": ({ message }) => <aside>{String(message ?? "")}</aside>,`,
        ),
      ),
      section(
        "preview",
        "Draft previews",
        text(
          "Public reads need no preview token. For a restricted preview, obtain a preview token for this site and pass it to getWebsite(token) on the server after checking the visitor’s access. Never put it in client code, browser storage or a public environment variable.",
        ),
        sample(
          "Server only · inside an authorized handler",
          `const token = process.env.PROTOTYPE_PREVIEW_TOKEN
if (!token) throw Error("Missing preview token")
const response = await fetch("${base}/render", {
  headers: { Authorization: "Bearer " + token },
  cache: "no-store",
  redirect: "error"
})
if (!response.ok) throw Error(String(response.status))
const site = await response.json()
if (!site.preview) throw Error("Expected draft")`,
        ),
        text(
          "Keep the preview response private and uncached. Remove Authorization to read the live release again.",
        ),
      ),
      section(
        "shadcn-events",
        "shadcn/ui events",
        text(
          "Insert a Switch from UI Libraries. In the Content inspector, open Advanced & events and select Switch. Under Properties, set React props binding to preferences. Under Events, add onCheckedChange, select Custom handler and enter update. Publish this draft to use it in the exported app.",
        ),
        text(
          "Create the following client component in the exported Next.js project. Pass the site returned by getWebsite() and a pageId from site.paths. Keep the two registry keys identical to the names in Studio.",
        ),
        sample(
          "app/Preferences.jsx",
          `"use client"
import { useState } from "react"
import { Renderer } from "./Renderer"

export default function Preferences({ site, pageId }) {
  const [checked, setChecked] = useState(false)
  return <Renderer
    site={site}
    pageId={pageId}
    uiBindings={{ preferences: () => ({ checked }) }}
    uiHandlers={{
      update: ({ layerId, value }) => {
        console.log(layerId, value)
        setChecked(Boolean(value))
      }
    }}
  />
}`,
        ),
        text(
          "A binding returns props for the selected React part, including controlled values and callbacks. It receives component, layerId, part and index. Custom handlers receive the event details followed by the original callback arguments. Only register functions that the published page is allowed to call.",
        ),
        text(
          "Without the SDK, listen for prototype:ui on window in your own client code. Use detail.name to choose an action. Remove the listener when the component unmounts. Avoid logging sensitive form values.",
        ),
        sample(
          "Browser listener",
          `function onUI({ detail }) {
  if (detail.name === "update") {
    console.log(detail.layerId, detail.value)
  }
}
window.addEventListener("prototype:ui", onUI)
// On cleanup:
 // window.removeEventListener("prototype:ui", onUI)`,
        ),
        text(
          "Built-in actions run in order. Use {value} for the current value and {index} for the zero-based part index. Prevent default cancels the normal action. Stop propagation affects DOM events. Test in Preview, since the design canvas keeps controls inactive for selection.",
        ),
      ),
      section(
        "reference",
        "Endpoint reference",
        text(
          "All paths below are GET requests relative to the base URL. Replace each colon parameter with an encoded value. This reference covers Visual Builder releases. Legacy sites can have different schemas and filters.",
        ),
        sample("Base URL", base),
        ...endpoints.map(([path, , description, fields]) =>
          node("Stack", {}, { gap: "6px" }, [
            text("**GET /" + path + "**"),
            text(description),
            ...(fields ? [text("Query · " + fields.split(" ").join(", "))] : []),
          ]),
        ),
        text(
          "Use limit from 1 to 500. Article pages start at 1. Filter by q, tag, author, category_slug or comma-separated category names. Omit sort for newest first, or use title for alphabetical order.",
        ),
        sample("Filtered articles", `curl "${base}/articles?limit=5&page=1&sort=title&q=travel"`),
        sample(
          "Related records",
          `curl "${base}/collections/authors/items/AUTHOR_ID/related?relatedCollection=books&relationField=author"`,
        ),
      ),
      section(
        "errors",
        "Troubleshooting",
        text(
          "**200 with an empty list** — Remove filters and check that the content was included in the release. Check the first page before increasing the limit.",
        ),
        text(
          "**401 on /render** — The preview token is incorrect or expired. Refresh the token or remove the header for published data.",
        ),
        text(
          "**404** — Check the site ID, publication status and document slug. Verify /render first. A draft-only site needs a release for public reads.",
        ),
        text(
          "**Network error or HTML response** — Check the API origin and proxy routing. A frontend fallback may return index.html instead of JSON. Test the same URL with curl -i.",
        ),
        text(
          "**Stale content** — Compare version in /render with your latest publish. Check application caches and confirm that preview is false.",
        ),
      ),
    ],
    { apiDocs: "yes" },
  )
  const used = new Set(
    Object.values(docs)
      .filter((d) => d.kind === "page")
      .map((d) => d.slug),
  )
  page.slug = "docs"
  for (let i = 2; used.has(page.slug); i++) page.slug = "docs-" + i
  return page
}
