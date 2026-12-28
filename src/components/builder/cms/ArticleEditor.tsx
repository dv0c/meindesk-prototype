"use client"

import {uploadArticleMedia} from "./uploadArticleMedia"
import { useEffect, useRef, useState } from "react"
import { createEditor } from "lexical"
import { $generateHtmlFromNodes } from "@lexical/html"
import { nodes } from "@/components/blocks/editor-x/nodes"
import { useArticle } from "@/hooks/use-article"
import { isLikelyAutoSlug, slugifyTitle } from "@/lib/slugify-title"
import { ArticleFrame, type Part, type Picker } from "@/article-editor/ArticleFrame"
import { articleHTML, blockHTML } from "@/article-editor/html"
import MediaLibraryDialog from "@/components/MediaGallery/media-select"
import EditorRightSection from "./EditorRightSection"
import { toast } from "sonner"

interface ArticleEditorProps {
  articleId: string
  siteId: string
  onClose?: () => void
  onUpdate?: () => void
  /** `page` = full-route editor (hide open-in-tab). `sheet` = list sheet. */
  variant?: "sheet" | "page"
}

type Draft = {
  title: string
  slug: string
  excerpt: string
  thumbnail: string
  categories: string[]
  authors: string[]
  seo: { metaTitle: string; metaDescription: string; ogImage: string }
  createdAt?: Date
  html: string
  parts?: Part[]
  auto: boolean
}
function initial(article: any): Draft {
  let html = article.html || ""
  if (!html && article.content?.root) {
    const editor = createEditor({
      nodes,
      onError: (e) => {
        throw e
      },
    })
    const state = editor.parseEditorState(article.content)
    editor.setEditorState(state)
    html = editor.read(() => $generateHtmlFromNodes(editor))
  }
  return {
    title: article.title,
    slug: article.slug,
    auto: isLikelyAutoSlug(article.title, article.slug),
    thumbnail: article.cover || "",
    excerpt: article.excerpt || "",
    categories: article.categories || [],
    authors: article.authorIds || [article.authorId],
    createdAt: new Date(article.createdAt),
    seo: { metaTitle: "", metaDescription: "", ogImage: "", ...article.metadata?.seo },
    html,
    parts: article.content?.format === "gutenberg-v1" ? article.content.blocks : undefined,
  }
}
export default function ArticleEditor(props: ArticleEditorProps) {
  const { getArticle, article, updateArticle } = useArticle()
  const [draft, set] = useState<Draft>()
  const [error, fail] = useState("")
  useEffect(() => {
    let active = true
    getArticle(props.siteId, props.articleId)
      .then((a) => {
        if (active) set(initial(a))
      })
      .catch(() => {
        if (active) fail("Could not open this article. Its original content has been preserved.")
      })
    return () => {
      active = false
    }
  }, [props.articleId, props.siteId, getArticle])
  if (!draft || article?.id !== props.articleId)
    return <p role="status">{error || "Opening article…"}</p>
  return (
    <Document
      key={article.id}
      {...props}
      article={article}
      updateArticle={updateArticle}
      initialDraft={draft}
    />
  )
}

function Document({
  article,
  initialDraft,
  updateArticle,
  articleId,
  siteId,
  onClose,
  onUpdate,
  variant,
}: ArticleEditorProps & {
  article: any
  initialDraft: Draft
  updateArticle: ReturnType<typeof useArticle>["updateArticle"]
}) {
  const [draft, set] = useState(initialDraft)
  const [past, back] = useState<Draft[]>([]),
    [future, forward] = useState<Draft[]>([])
  const [picker, pick] = useState<Picker>()
  const restored = useRef(false)
  const [preview, show] = useState(false)
  const [status, notify] = useState("")
  const saved = useRef(initialDraft),
    queue = useRef(Promise.resolve()),
    live = article.status === "PUBLISHED"
  const published = useRef(live)
  const key = "article-recovery:" + siteId + ":" + articleId
  const lastGesture = useRef<symbol | undefined>(undefined)
  function edit(change: Partial<Draft>, gesture?: symbol) {
    if (!gesture || gesture !== lastGesture.current) back((items) => [...items.slice(-49), draft])
    lastGesture.current = gesture
    forward([])
    set((value) => ({ ...value, ...change }))
  }
  function travel(reverse: boolean) {
    lastGesture.current = undefined
    const stack = reverse ? past : future
    if (!stack.length) return
    ;(reverse ? back : forward)(stack.slice(0, -1))
    ;(reverse ? forward : back)((items) => [...items, draft])
    set(stack[stack.length - 1])
  }
  const { title, slug, excerpt, thumbnail, categories, authors, createdAt, seo, html, parts } =
    draft
  const buildMetadata = () => ({
    ...((article?.metadata as any) || {}),
    seo,
    readingTime: Math.ceil((html?.replace(/<[^>]*>/g, "").split(/\s+/).length || 0) / 200),
    seoScore: (() => {
      let score = 0
      if (title.length > 5 && title.length <= 60) score += 30
      else if (title.length > 0) score += 10
      const desc = seo.metaDescription || excerpt
      if (desc.length > 10 && desc.length <= 160) score += 30
      else if (desc.length > 0) score += 10
      if (thumbnail) score += 20
      const wordCount = html?.replace(/<[^>]*>/g, "").split(/\s+/).length || 0
      if (wordCount > 300) score += 20
      else if (wordCount > 100) score += 10
      return score
    })(),
  })

  function save(status?: "PUBLISHED" | "DRAFT", auto = false) {
    const run = queue.current.then(async () => {
      if (auto && published.current) return
      if (!status && draft === saved.current) return
      notify("Saving…")
      const content = parts
        ? {
            format: "gutenberg-v1",
            blocks: parts,
            original:
              article.content?.format === "gutenberg-v1"
                ? article.content.original
                : { content: article.content, html: article.html },
          }
        : article.content
      const result = await updateArticle(siteId, articleId, {
        title,
        slug,
        excerpt,
        cover: thumbnail,
        categories,
        authorIds: authors,
        createdAt: createdAt?.toISOString(),
        metadata: buildMetadata(),
        content,
        html,
        status,
      })
      published.current = result.status === "PUBLISHED"
      saved.current = draft
      try {
        if (sessionStorage.getItem(key) === JSON.stringify(draft)) sessionStorage.removeItem(key)
      } catch {}
      notify("Saved")
      if (!auto) onUpdate?.()
    })
    queue.current = run.catch(() => notify("Retry save"))
    return run
  }
  useEffect(() => {
    if (saved.current === draft) {
      if (past.length || future.length) {
        notify("Saved")
        try {
          sessionStorage.removeItem(key)
        } catch {}
      }
      return
    }
    try {
      sessionStorage.setItem(key, JSON.stringify(draft))
    } catch {}
    notify(live ? "Local changes" : "Unsaved")
    const timer = live ? undefined : setTimeout(() => void save(undefined, true), 1000)
    const guard = (e: BeforeUnloadEvent) => {
      if (saved.current !== draft) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener("beforeunload", guard)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("beforeunload", guard)
    }
  }, [draft, live])
  useEffect(() => {
    if (restored.current) return
    restored.current = true
    let value
    try {
      value = sessionStorage.getItem(key)
    } catch {
      return
    }
    if (value && confirm("Restore unsaved changes from this tab?")) {
      try {
        const recovered = JSON.parse(value)
        edit({
          ...recovered,
          createdAt: recovered.createdAt ? new Date(recovered.createdAt) : undefined,
        })
      } catch {
        toast.error("Could not read the local recovery copy.")
      }
    }
  }, [])
  const manual = () => {
    if (!live) return void save().catch(() => {})
    if (draft === saved.current) {
      notify("Saved")
      return
    }
    try {
      sessionStorage.setItem(key, JSON.stringify(draft))
      notify("Saved locally")
    } catch {
      notify("Local save failed")
    }
  }
  const exit = () => {
    if (live && saved.current !== draft) {
      if (confirm("Leave without updating the published article? Changes will remain in this tab."))
        onClose?.()
    } else
      void save()
        .then(() => onClose?.())
        .catch(() => {})
  }
  return (
    <div
      className={
        variant === "page"
          ? "relative flex flex-col h-dvh"
          : "relative flex flex-col h-full min-h-0"
      }
    >
      <ArticleFrame
        title={title}
        status={live ? status || "Save locally" : status}
        localRecovery={live}
        live={live}
        actions={{
          ...(live
            ? {
                "Move to draft": () => {
                  if (confirm("Unpublish this article?")) void save("DRAFT")
                },
              }
            : {}),
          ...(variant === "sheet"
            ? {
                "Open in new tab": () =>
                  window.open(
                    "/dashboard/" + siteId + "/projects/website/articles/" + articleId + "/editor",
                    "_blank",
                    "noopener",
                  ),
              }
            : {}),
        }}
        parts={parts ?? (html ? [{ html: articleHTML(html) }] : [])}
        change={(blocks, gesture) => {
          if (blocks.some((b) => b.layout)) {
            toast.error("Site layouts require Studio.")
            return false
          }
          edit({ parts: blocks, html: blockHTML(blocks.map((b) => b.source).join("\n")) }, gesture)
          return true
        }}
        rename={(title, gesture) => edit({ title, ...(draft.auto ? { slug: slugifyTitle(title) } : {}) }, gesture)}
        canUndo={!!past.length}
        canRedo={!!future.length}
        travel={travel}
        save={manual}
        publish={() => {
          if (title.trim() && slug.trim()) void save("PUBLISHED")
          else toast.error("Add a title and slug first.")
        }}
        exit={exit}
        preview={() => show(true)}
        pick={pick}
        upload={(file)=>uploadArticleMedia(siteId,file)}
      >
        <div className="post-meta">
          <strong>{live ? "Published" : "Draft"}</strong>
          <EditorRightSection
            article={article}
            {...{ title, slug, excerpt, thumbnail, categories, authors, createdAt, seo }}
            setSlug={(slug) => edit({ slug, auto: false })}
            setExcerpt={(excerpt) => edit({ excerpt })}
            setThumbnail={(thumbnail) => edit({ thumbnail })}
            setCategories={(categories) => edit({ categories })}
            setAuthors={(authors) => edit({ authors })}
            setCreatedAt={(createdAt) => edit({ createdAt })}
            setSeo={(seo) => edit({ seo })}
            onSlugUserEdit={() => edit({ auto: false })}
            onResetSlugFromTitle={() => edit({ auto: true, slug: slugifyTitle(title) })}
          />
        </div>
      </ArticleFrame>
      {preview && (
        <div className="absolute inset-0 z-10 bg-white text-black overflow-auto p-6">
          <button onClick={() => show(false)}>← Back to editor</button>
          <article className="prose mx-auto article-blocks">
            <h1>{title}</h1>
            <div dangerouslySetInnerHTML={{ __html: articleHTML(html) }} />
          </article>
        </div>
      )}
      {picker && (
        <MediaLibraryDialog
          siteId={siteId}
          isOpen
          multiSelect={picker.multiple}
          onClose={() => pick(undefined)}
          onSelect={(items) => {
            const assets = items.map(({ url, alt, name, type }) => ({
              url,
              alt,
              title: name,
              type: type?.split("/")[0] || "image",
            }))
            picker.onSelect(picker.multiple ? assets : assets[0])
            pick(undefined)
          }}
        />
      )}
    </div>
  )
}
