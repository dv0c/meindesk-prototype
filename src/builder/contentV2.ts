export const resources = ["pages", "articles", "products", "collections", "items"] as const
export const quota = 600
export const listQuery = "q page limit sort"
export const v2Endpoints: string[][] = [
  ["site", "Site overview", "Read the current release and resource counts.", ""],
  ["search", "Search published content", "Search titles, slugs and excerpts across resources.", listQuery],
  ...resources.flatMap((name) => [
    [
      name,
      "List " + name,
      "Browse published " + name + " with pagination.",
      listQuery + (name === "items" ? " collection" : ""),
    ],
    [
      name + "/:key",
      "Read " + name.slice(0, -1),
      "Look up a published record by ID or slug.",
      name === "items" ? "collection" : "",
    ],
  ]),
  ["openapi.json", "OpenAPI schema", "Import this contract into your API client.", ""],
]
export function specification(siteId: string) {
  const parameters: Record<string, object> = {
    key: { type: "string" },
    collection: { type: "string" },
    page: { type: "integer", minimum: 1, maximum: 100000, default: 1 },
    limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
    q: { type: "string", maxLength: 120 },
    sort: { type: "string", enum: ["title", "-title", "order"] },
  }
  return {
    openapi: "3.1.0",
    info: { title: "Meindesk Sites API", version: "2.0.0" },
    servers: [{ url: "https://meindesk.gr/api/v2/" + siteId }],
    paths: Object.fromEntries(
      v2Endpoints.map(([path, summary, description, query]) => [
        "/" + path.replace(":key", "{key}"),
        {
          get: {
            summary,
            description,
            parameters: [
              ...(path.includes(":key") ? ["key"] : []),
              ...query.split(" ").filter(Boolean),
            ].map((name) => ({
              name,
              in: name === "key" ? "path" : "query",
              required: name === "key" || (name === "q" && path === "search"),
              schema: parameters[name],
            })),
            responses: Object.fromEntries(
              Object.entries({
                200: "Published data",
                304: "Not modified",
                400: "Invalid query",
                404: "Not found",
                409: "Ambiguous slug",
                414: "URL too long",
                429: "Rate limited",
                503: "Temporarily unavailable",
              }).map(([code, description]) => [
                code,
                {
                  description,
                  ...(code === "304"
                    ? {}
                    : {
                        content: {
                          "application/json": {
                            schema:
                              code === "200"
                                ? {
                                    type: "object",
                                    ...(path === "openapi.json"
                                      ? {}
                                      : {
                                          required: ["data", "meta"],
                                          properties: {
                                            data: {
                                              type:
                                                path === "site" || path.includes(":key")
                                                  ? "object"
                                                  : "array",
                                            },
                                            meta: { type: "object" },
                                          },
                                        }),
                                  }
                                : {
                                    type: "object",
                                    required: ["error"],
                                    properties: {
                                      error: { type: "object", required: ["code", "message"] },
                                    },
                                  },
                          },
                        },
                      }),
                },
              ]),
            ),
          },
        },
      ]),
    ),
  }
}
