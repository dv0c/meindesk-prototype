# Prototype by MeinDesk in a Next.js project

The App Router example renders a published site, a single section and a CMS list. All three use the same release. The two local examples under /prototype/try save only in your browser and have no public API.

## Connect a site

1. Open a website in the Prototype dashboard. Choose the Studio starter for the portfolio and the sample article about Milos.
2. In Page Builder, choose Publish, include the home page and the content you want to expose, then publish the selection.
3. Check **Website settings → Connections → Send Request**. The default `render` endpoint returns the published snapshot. A draft-only site returns HTTP 404 until its first publication. Open Developer Hub for this website. Copy the project ID. The Pages and sections list shows the path, document ID and stable section IDs.
4. From the root of the MeinDesk repository, export the example into a **new** directory. Use a Node version supported by your installed Next.js version.

```sh
node scripts/export-prototype.mjs ../prototype-next
cd ../prototype-next
npm install
```

Create **.env.local** in the exported project. Use the origin that serves the Prototype API and replace the sample ID with your project ID.

```dotenv
PROTOTYPE_URL=http://localhost:3001
PROTOTYPE_SITE=000000000000000000000001
```

Start the site with `npm run dev`. Visit http://localhost:3080/ for the home page and http://localhost:3080/sections for a mixed layout. For deployment, configure both variables at build time and runtime, use HTTPS and run `npm run build` then `npm start`. Restart after changing variables.

## Use an existing Next.js application

Copy the exported **prototype/** directory and **app/Renderer.tsx** alongside your app directory as in the example. Install the dependencies listed in the exported package.json, including marked and nanoid. Keep your application layout. Merge the rewrites in **next.config.mjs** with your existing configuration. The example proxies this site's storefront requests, /images and /assets/prototype to the configured origin. Resolve any conflicts with local assets before deploying. Leave authentication and team APIs on MeinDesk. For a storefront, test the checkout return URLs, callbacks and download links against your configured domains.

Keep the data request in a server component. In **app/[[...path]]/page.tsx**, the catch-all below maps the home page and all published paths. If you already have a root route, place this handler under the path you want to manage and adapt the link paths for that prefix.

```tsx
import { notFound } from "next/navigation"
import { getWebsite } from "../../prototype/sdk-server"
import { Renderer } from "../Renderer"

export default async function Page({ params }: {
  params: Promise<{ path?: string[] }>
}) {
  const site = await getWebsite()
  const path = "/" + ((await params).path ?? []).join("/")
  const pageId = site.paths[path]
  if (!pageId) notFound()
  return <Renderer site={site} pageId={pageId} />
}
```

## Embed a section and query the CMS

Use the section ID from Developer Hub to keep the selection stable when sections move. Page ID and section ID are different. A deleted or recreated section can have a new ID. Check it before rendering. Keep the document library intact so the renderer can resolve templates, widgets, fields and relationships.

```tsx
import { getWebsite } from "../../prototype/sdk-server"
import { find, layout } from "../../prototype/model"
import { Renderer } from "../Renderer"

export default async function Highlights() {
  const site = await getWebsite()
  const home = site.docs.home
  const sectionId = "replace-with-the-section-id"
  const section = find(layout(home, site.docs), sectionId)
  const articles = Object.entries(site.paths).filter(
    ([, id]) => site.docs[id]?.kind === "article"
  )
  return <main>
    {section && <Renderer site={site} pageId={home.id} sectionId={section.id} />}
    {articles.map(([path, id]) =>
      <a key={id} href={path}>{site.docs[id].title}</a>
    )}
  </main>
}
```

For a custom collection, select documents with `d.kind === "item" && d.data.collection === collectionId`. Field values are in `d.data`. Use the field keys defined in CMS Studio. Render text as React text and validate the shape of media, link and relation fields before using them. The article endpoint at `/api/v1/{siteId}/articles/{slug}` also provides a standalone article. Use the page renderer for visual sections and interactions.

## Custom components and live preview

Register trusted React components in **app/Renderer.tsx**. The key combines the component name and version, for example `Newsletter@1`. The client wrapper keeps component functions out of the server payload. Treat incoming props as untrusted data and validate them. The example newsletter displays a message and has no mailing list connection.

1. Copy **app/component-preview/page.tsx** into the app. It resolves registered components by name and version.
2. Set Preview URL in Developer Hub to http://localhost:3080/component-preview for local work or to your trusted HTTPS preview route. Allow embedding from your editor origin.
3. Insert a React component in Page Builder, enter Newsletter, version 1 and JSON properties such as `{"label":"Join the list"}`. The editor passes the component key and public props through the URL fragment to a sandboxed frame.
4. Deploy the registry version before publishing content that uses it. Keep previous versions available for releases you may restore. Unknown registrations render nothing on the external site.

## Releases, previews and failures

`GET /api/v1/{siteId}/render` returns JSON with schema 1, siteId, version, preview, docs keyed by ID and paths keyed by URL path. Published content is publicly readable. Never place secrets or private customer details in published fields or component props. The SDK uses a ten-second timeout, disables caching and rejects redirects, mismatched sites and unexpected schema versions. The whole library is sent to the renderer. Measure payloads for large catalogs.

For a private preview, generate a ten-minute token in Developer Hub. In an authenticated, authorized server route, pass it to `getWebsite(token)`. The SDK sends an Authorization Bearer header. A preview contains the entire draft, including unpublished documents. Restrict every route that renders it to authorized editors. Keep the token out of public environment variables, URLs, logs and client props. Disable shared caches for previews. Request a new token after expiry.

- A 401 means the preview token expired, is invalid or lacks site access.
- A 404 from the render API means the site is inactive, missing or has no public release. Check the ID and publish the home page.
- A missing path in a successful response means that route is unavailable in this release. Return a 404 for that page.
- For network failures or an incompatible schema, show a retry state in your app's error boundary. Never fall back to draft content.
- After updating the builder, export to a fresh directory, review renderer changes and run a production build of your consuming application.

## Publish a blog

Create an article in CMS Studio. If the project has no article feed, the editor creates a Blog page in the draft. It reuses an existing feed such as Journal. Use **Edit Blog** or **Edit Journal** to design the collection cards. Set the collection source to Articles and enable Search to show the full-text search, category, tag and author filters.

In the Article Editor, add a featured image, alternative text, byline, display date, category and comma-separated tags. The display date controls sorting. It does not schedule a release. Leave the excerpt empty to generate a summary from the body. Pin an article to place it above the latest posts.

First publication preselects the unpublished feed when needed. Check the selection before publishing. **Preview selection** renders the selected draft versions alongside the unchanged live versions. Only the owner can release or unpublish. **Unpublish** removes an article from the live snapshot and preserves the draft. History can restore a project draft or roll back the entire live site.

For websites using builder releases, fetch published posts with the following request. Replace SITE with the website ID and use the Prototype origin.

```http
GET /api/v1/SITE/articles?q=travel&tag=Walking&page=1&limit=10
```

The list supports `q`, `category_slug`, `categories`, `tag`, `author`, `sort=title`, `page` and `limit`. Pages start at 1. Read a single article by slug at `/api/v1/SITE/articles/SLUG`. The response includes `tags`, `featured`, `readingMinutes`, `coverAlt` and `metadata.noindex`. Use the exported renderer for full layouts and interactive widgets.

## Media Bucket

Each Free website has 250 MB (250,000,000 bytes) of storage for Prototype gallery uploads, with a 4 MB limit per file. Using a file in several articles consumes space once. Uploading another copy consumes additional space. External URLs, legacy cloud assets and private store downloads are separate from the public bucket. Media URLs are public as soon as the file is uploaded. Keep sensitive files out of the gallery.

The example proxies `/api/studio/SITE/images/:id` to Prototype, including for audio and video. Preserve this rewrite when moving the example into another Next.js project. Attachment descriptions are copied into a block on insertion. Existing blocks keep their own alternative text and captions. To delete an attachment as the site owner, remove references from the draft and publish those changes first. Permanent deletion may break older versions still referencing the file.
