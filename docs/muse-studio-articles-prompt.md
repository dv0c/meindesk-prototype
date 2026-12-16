# Muse / AI — MEINDESK Studio articles ingest

Use this when publishing SEO blog posts to `https://meindesk.gr/articles`.

## Endpoint

`POST https://meindesk.gr/api/studio/articles`

Headers:

- `Authorization: Bearer <STUDIO_ARTICLES_SECRET>`
- `Content-Type: application/json`

Unauthorized requests return **404** (not 401).

## Body

```json
{
  "title": "string (required)",
  "brief": "string (required, ~1–2 sentences)",
  "bodyHtml": "<p>…</p><h2>…</h2><table>…</table>",
  "categories": ["SEO", "Web Design"],
  "coverImage": "https://…",
  "slug": "optional-url-slug",
  "locale": "el",
  "status": "published"
}
```

- `locale`: **`el`** or **`en`** (default `el`). The entire article (`title`, `brief`, `bodyHtml`, category labels) must be written in that language.
- Prefer English category labels that work in both locales when possible (`SEO`, `Web Design`, `E-commerce`, `Local SEO`). For Greek-only topics you may use Greek labels on `locale: "el"` posts.
- English slugs: lowercase ASCII (`website-design-amaliada`). Greek posts may use transliterated slugs.
- Upserts by `slug`. Safe HTML only (tables, lists, headings, images, links, blockquotes, code).

## Writing rules

1. Publish **both** languages over time: when you write a Greek post, also publish a matching English edition with `locale: "en"` and its own slug (e.g. append `-en` or use a natural English slug).
2. Tone: practical, local-business friendly, not fluffy. Focus on websites, SEO, e-shops, PDA/hospitality tech, and Greece/local markets (Amaliada, Ilia, Greece).
3. Structure: short intro, 2–5 `h2` sections, concrete tips, optional comparison **table**, clear CTA toward booking a brief (`https://meindesk.gr/start`).
4. Do not invent fake case studies or prices. On-screen studio prices are typically shown without 24% VAT unless noted.
5. Cover image: absolute `https://` URL only.

## Example — English

```json
{
  "title": "Website design for local businesses in Amaliada",
  "brief": "Why a fast, clear site helps Amaliada businesses get found and contacted.",
  "bodyHtml": "<p>Local customers search before they call…</p><h2>Local SEO basics</h2><p>…</p>",
  "categories": ["Local SEO", "Web Design"],
  "coverImage": "https://meindesk.gr/studio/hero-bg.jpg",
  "slug": "website-design-amaliada",
  "locale": "en",
  "status": "published"
}
```

## Example — Greek

```json
{
  "title": "Κατασκευή ιστοσελίδας στην Αμαλιάδα",
  "brief": "Γιατί μια καθαρή, γρήγορη ιστοσελίδα φέρνει τοπικούς πελάτες.",
  "bodyHtml": "<p>Οι επιχειρήσεις στην Αμαλιάδα…</p><h2>Τοπικό SEO</h2><p>…</p>",
  "categories": ["Local SEO", "Web Design"],
  "coverImage": "https://meindesk.gr/studio/hero-bg.jpg",
  "slug": "kataskevi-istoselidas-amaliada",
  "locale": "el",
  "status": "published"
}
```
