import { replacementFor } from "./replaceImage"
import { useMemo, useState } from "react"
import { Marked } from "marked"
import { createPortal } from "react-dom"
import { ArticleFrame, type Part, type Picker } from "@/article-editor/ArticleFrame"
import { blockHTML } from "@/article-editor/html"
import { type Block, type Doc, type Library, node, pathOf, safeURL } from "./model"
import { articleStats, articleText } from "./blog"
import { request } from "./useWorkspace"
import { MediaBucket } from "./MediaBucket"
import { mediaURL, type MediaLibrary } from "./media"
import type { ComponentProps } from "react"

const inline = new Marked({
  renderer: {
    html: ({ raw }) => raw.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
    image: ({ raw }) => raw.replaceAll("<", "&lt;"),
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens)
      return safeURL(href)
        ? '<a href="' + href.replaceAll('"', "&quot;") + '">' + text + "</a>"
        : text
    },
  },
})
function fromNode(b: Block, docs: Library) {
  const { id, p } = b
  if (b.type === "HTML" && p.gutenberg) return { id, source: p.gutenberg }
  if (!p.locked && !Object.keys(b.bind).length && !b.children.length && !p.href) {
    const content = inline.parseInline(p.text || "", { async: false })
    const para = { name: "core/paragraph", attributes: { content } }
    switch (b.type) {
      case "Text":
        return { id, ...para }
      case "Heading":
        return { id, name: "core/heading", attributes: { content, level: Number(p.level) || 2 } }
      case "List":
        return {
          id,
          name: "core/list",
          children: (p.text || "").split("\n").map((line) => ({
            name: "core/list-item",
            attributes: { content: inline.parseInline(line, { async: false }) },
          })),
        }
      case "Quote":
        return { id, name: "core/quote", children: [para] }
      case "Divider":
        return { id, name: "core/separator" }
      case "Image":
        return {
          id,
          name: "core/image",
          attributes: { url: safeURL(p.src), alt: p.alt, caption: p.caption },
        }
      case "Video":
      case "Audio":
        return { id, name: "core/" + b.type.toLowerCase(), attributes: { src: safeURL(p.src) } }
    }
  }
  const source = b.type === "Widget" ? docs[p.widget] : undefined
  return {
    id,
    layout: {
      keyId: id,
      label: source?.title || b.name,
      description: articleText(source?.nodes || [b]).slice(0, 320),
    },
  }
}
type Props = Omit<ComponentProps<typeof ArticleFrame>, "parts" | "change" | "title" | "rename"> & {
  doc: Doc
  docs: Library
  url: string
  owner: boolean
  siteId: string
  update: (fn: (doc: Doc) => void, gesture?: symbol) => void
  warn: (msg: string) => void
}
export function ArticleBlocks({ owner, doc, docs, url, siteId, update, warn, ...props }: Props) {
  const [picker, pick] = useState<Picker>()
  const local = siteId === "try"
  const parts = useMemo(() => doc.nodes.map((b) => fromNode(b, docs)), [doc.nodes])
  const stats = articleStats(doc)
  function change(items: Part[], gesture?: symbol) {
    const old = new Map(doc.nodes.map((b) => [b.id, b]))
    const protectedIds = parts.filter((p) => "layout" in p).map((p) => p.id)
    if (
      JSON.stringify(items.filter((i) => i.layout).map((i) => i.layout)) !==
      JSON.stringify(protectedIds)
    ) {
      warn("Edit protected layouts in Design before moving or removing them.")
      return false
    }
    const nodes = items.map(({ layout, id, source, label, unchanged }) => {
      const prior = old.get(layout || id)
      if (prior && (layout || prior.p.gutenberg === source || (unchanged && !prior.p.gutenberg)))
        return prior
      const next = node("HTML", { gutenberg: source, html: blockHTML(source) }, {}, [], label)
      next.id = id
      if (prior) next.styles = prior.styles
      return next
    })
    update((x) => {
      x.nodes = nodes
    }, gesture)
    return true
  }
  const kind = picker?.allowedTypes?.length === 1 ? picker.allowedTypes[0] : undefined
  return (
    <>
      <ArticleFrame
        key={doc.nodes
          .filter((b) => b.type === "Widget")
          .map((b) => b.id)
          .join(":")}
        {...props}
        title={doc.title}
        parts={parts}
        change={change}
        stats={
          stats.words +
          " words · " +
          stats.characters +
          " characters · " +
          stats.minutes +
          " min read"
        }
        links={Object.values(docs)
          .map((d) => ({ title: d.title, url: pathOf(d, docs) }))
          .filter((l) => l.url)}
        rename={(title, gesture) =>
          update((x) => {
            x.title = title
          }, gesture)
        }
        pick={local ? undefined : pick}
        media={
          local
            ? undefined
            : async (type, query) => {
                try {
                  const data: MediaLibrary = await request(url + "?get=bucket")
                  return data.items
                    .filter(
                      (a) =>
                        a.mime.startsWith(type + "/") &&
                        a.name.toLowerCase().includes(query.toLowerCase()),
                    )
                    .map((a) => ({
                      sourceId: a.id,
                      title: a.name,
                      url: a.src,
                      alt: a.alt,
                      caption: a.caption,
                    }))
                } catch (error) {
                  warn((error as Error).message)
                  return []
                }
              }
        }
        replacementFor={owner && !local ? (src) => replacementFor(url, src) : undefined}
        upload={
          local
            ? undefined
            : async (file) => {
                const data = new FormData()
                data.append("file", file)
                const result = await request(url, data)
                window.dispatchEvent(new Event("bucket-changed"))
                return {
                  url: mediaURL(siteId, result.id),
                  title: file.name,
                  mime: file.type,
                  type: file.type.split("/")[0],
                }
              }
        }
      />
      {picker &&
        createPortal(
          <MediaBucket
            url={url}
            kind={kind === "image" || kind === "video" || kind === "audio" ? kind : undefined}
            multiple={picker.multiple}
            close={() => pick(undefined)}
            choose={(items) => {
              const media = items.map((a) => ({
                url: a.src,
                alt: a.alt,
                caption: a.caption,
                title: a.name,
                mime: a.mime,
                type: a.mime.split("/")[0],
              }))
              picker.onSelect(picker.multiple ? media : media[0])
            }}
          />,
          document.body,
        )}
    </>
  )
}
