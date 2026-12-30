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
    info: { title: "Meindesk Sites API", version: "2.1.0" },
    components: {
      securitySchemes: {
        writeKey: {
          type: "http",
          scheme: "bearer",
          description: "Site-scoped server key. Never send on GET.",
        },
      },
    },
    servers: [{ url: "https://meindesk.gr/api/v2/" + siteId }],
    paths: Object.fromEntries(
      v2Endpoints.map(([path, summary, description, query]) => [
        "/" + path.replace(":key", "{key}"),
        {
          ...writeSpec(path),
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

export const operations = ["create", "update", "delete"] as const
export const writeScopes = resources.flatMap((r) => operations.map((op) => r + ":" + op))

function writeSpec(path: string) {
  const [name, detail] = path.split("/")
  if (!resources.some((r) => r === name)) return {}
  const schema = { type: "string" }
  const properties = {
    title: { type: "string", maxLength: 200 },
    slug: schema,
    ...(["articles", "pages", "products"].includes(name) ? { text: schema, excerpt: schema } : {}),
    ...(name === "articles" ? { author: schema, tags: schema, category: schema } : {}),
    ...(name === "products" ? { price: { type: "integer", minimum: 1 } } : {}),
    ...(name === "collections"
      ? {
          fields: {
            type: "array",
            items: {
              type: "object",
              properties: { name: schema, type: { enum: ["text", "number"] } },
              required: ["name", "type"],
            },
          },
        }
      : {}),
    ...(name === "items"
      ? {
          ...(!detail ? { collection: schema } : {}),
          values: { type: "object", additionalProperties: schema },
        }
      : {}),
  }
  return Object.fromEntries(
    (detail ? ["patch", "delete"] : ["post"]).map((method) => [
      method,
      {
        summary: method.toUpperCase() + " draft " + name.slice(0, -1),
        description:
          "Requires " +
          name +
          ":" +
          ({ post: "create", patch: "update", delete: "delete" } as Record<string, string>)[method] +
          ". Changes drafts only.",
        security: [{ writeKey: [] }],
        parameters: detail
          ? [
              { name: "key", in: "path", required: true, description: "Document ID", schema },
              { name: "If-Match", in: "header", description: "Quoted draft revision", schema },
            ]
          : [],
        ...(method === "delete"
          ? {}
          : {
              requestBody: {
                required: true,
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      additionalProperties: false,
                      minProperties: 1,
                      properties,
                      ...(!detail
                        ? {
                            required: [
                              "title",
                              ...(name === "products" ? ["price"] : name === "items" ? ["collection"] : []),
                            ],
                          }
                        : {}),
                    },
                  },
                },
              },
            }),
        responses: Object.fromEntries(
          Object.entries({
            [detail ? 200 : 201]: "Draft saved",
            400: "Invalid JSON or query",
            401: "Invalid key",
            403: "Missing permission",
            404: "Not found",
            409: "Conflict",
            412: "Revision mismatch",
            413: "Payload too large",
            415: "Expected JSON",
            422: "Invalid content",
            429: "Rate limited",
            503: "Unavailable",
          }).map(([status, description]) => [status, { description }]),
        ),
      },
    ]),
  )
}
