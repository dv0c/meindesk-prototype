import { resources } from "@/builder/contentV2"
export function validProject(id: string) {
  return /^[a-f0-9]{24}$/i.test(id)
}
export type Resource = (typeof resources)[number]
export const methods = ["GET", "POST", "PATCH", "DELETE"] as const
export type Method = (typeof methods)[number]
export const scopeFor = { POST: "create", PATCH: "update", DELETE: "delete" } as const
export function sampleBody(resource: Resource, patch: boolean) {
  const fields = {
    pages: { text: "Hello world" },
    articles: { excerpt: "A short introduction", text: "Article content" },
    products: { price: 2500 },
    collections: { fields: [{ name: "City", type: "text" }] },
    items: { collection: "COLLECTION_ID", values: { FIELD_ID: "Athens" } },
  }
  return JSON.stringify(
    patch ? { title: "Updated title" } : { title: "Example " + resource.slice(0, -1), ...fields[resource] },
    null,
    2,
  )
}
export function checkBody(raw: string) {
  if (new TextEncoder().encode(raw).length > 65536) return "Body exceeds 64 KiB."
  if (/mdw_[\w-]{43}/.test(raw)) return "Remove the API key from the body. Use the API key field."
  try {
    const obj = JSON.parse(raw)
    if (!obj || typeof obj !== "object" || Array.isArray(obj) || Object.keys(obj).length === 0)
      return "Enter a non-empty JSON object."
  } catch (e) {
    const pos = Number((e as Error).message.match(/position (\d+)/)?.[1])
    return Number.isFinite(pos)
      ? "Invalid JSON on line " + raw.slice(0, pos).split("\n").length + "."
      : "Invalid JSON. Check quotes, commas and brackets."
  }
  return ""
}
export function snippets(method: Method, url: string, body?: string, revision?: string) {
  const quote = (s: string) => "'" + s.replaceAll("'", "'\\''") + "'"
  const match = revision ? JSON.stringify(revision) : ""
  const curl = ["curl -X " + method + " " + quote(url), "-H 'Accept: application/json'"]
  const js = [
    "  method: " + JSON.stringify(method) + ",",
    "  headers: {",
    '    Accept: "application/json",',
  ]
  if (method !== "GET") {
    curl.push('-H "Authorization: Bearer $MEINDESK_KEY"')
    js.push('    Authorization: "Bearer " + process.env.MEINDESK_KEY,')
  }
  if (match) {
    curl.push("-H " + quote("If-Match: " + match))
    js.push('    "If-Match": ' + JSON.stringify(match) + ",")
  }
  if (body !== undefined) {
    curl.push("-H 'Content-Type: application/json'", "--data-raw " + quote(body))
    js.push('    "Content-Type": "application/json",')
  }
  js.push("  },")
  if (body !== undefined) js.push("  body: " + JSON.stringify(body) + ",")
  return {
    curl: curl.join(" " + String.fromCharCode(92) + "\n  "),
    js: [
      "const response = await fetch(" + JSON.stringify(url) + ", {",
      ...js,
      "})",
      "const result = await response.json()",
      "console.log(response.status, result)",
    ].join("\n"),
  }
}
