export const endpoints = [
  [
    "render",
    "Published website",
    "All documents and paths in one release. Publish your site first.",
    "",
  ],
  [
    "articles",
    "Articles",
    "Published stories with title, excerpt, cover, HTML and URL. Defaults to 10 per page.",
    "limit page q tag author category_slug categories sort",
  ],
  [
    "articles/:article",
    "Single article",
    "An article by ID or slug, including its content blocks.",
    "",
  ],
  ["pages", "Pages", "Pages with resolved layouts, metadata and nested children.", ""],
  ["pages/:page", "Single page", "A page by ID or slug. Use home for the root page.", ""],
  [
    "categories",
    "Categories",
    "Unique categories from published articles, with IDs, names and slugs.",
    "",
  ],
  ["authors", "Authors", "Unique authors from published articles, with IDs and names.", ""],
  [
    "collections",
    "Collections",
    "Collection IDs, slugs and field definitions. Match field names to item data.",
    "",
  ],
  [
    "collections/:collection/items",
    "Collection items",
    "Returns collection, items and total. Read items[i].data for field values. Default limit is 50.",
    "limit",
  ],
  [
    "collections/by-slug/:slug/items",
    "Items by slug",
    "Use a collection slug instead of an ID. Same response as collection items.",
    "limit",
  ],
  [
    "collections/:collection/items/:item/related",
    "Related items",
    "Find items in relatedCollection whose relationField equals the source item ID. Supply both query fields.",
    "relatedCollection relationField limit",
  ],
  ["snippets", "Snippets", "Reusable widgets with name, slug and content blocks.", ""],
  ["snippets/:snippet", "Single snippet", "One widget by ID or slug.", ""],
] as const

export const hints: Record<string, string> = {
  limit: "1–500",
  page: "Starts at 1",
  q: "Search text",
  tag: "Tag",
  author: "Author name",
  category_slug: "travel",
  categories: "Travel,Food",
  sort: "title or omit for newest",
  relatedCollection: "Collection ID or slug",
  relationField: "Field name",
}
