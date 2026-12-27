import { copy, pathOf, refs, slugify, uid, type Doc, type Library } from "./model"

export function duplicateDocument(source: Doc, docs: Library): Doc {
  const result = structuredClone(source)
  result.id = uid()
  result.nodes = copy(source.nodes)
  const suffix = source.title + " copy"
  const slug = source.slug ? source.slug + "-copy" : slugify(suffix) || "copy"
  const rows = Object.values(docs)
  const paths = new Set(rows.map((d) => pathOf(d, docs)).filter(Boolean))
  const names = new Set(rows.filter((d) => d.kind === source.kind).map((d) => d.title))
  let number = 1
  do {
    result.slug = slug + (number === 1 ? "" : "-" + number)
    result.title = suffix + (number === 1 ? "" : " " + number)
    number++
  } while (paths.has(pathOf(result, docs)) || names.has(result.title))
  return result
}

export function deletionBlocker(d: Doc, docs: Library) {
  if (["site", "home", "header", "footer", "articleTemplate", "productTemplate"].includes(d.id))
    return "This is a required part of the website. You can edit its content and design."
  const users = Object.values(docs).filter(
    (other) =>
      other.id !== d.id &&
      (refs(other).includes(d.id) ||
        (d.kind === "page" && d.slug === "cart" && other.kind === "product") ||
        docs[other.data.collection]?.fields.some(
          (f) => f.type === "relation" && other.data[f.id] === d.id,
        )),
  )
  if (!users.length) return ""
  const names = users
    .slice(0, 4)
    .map((x) => x.title || x.kind)
    .join(", ")
  return (
    "Used by " +
    names +
    (users.length > 4 ? " and " + (users.length - 4) + " more" : "") +
    ". Remove these references first."
  )
}
