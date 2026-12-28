"use client"
import { useEffect, useRef, useState, type ReactNode } from "react"
import "./host.css"

export type Part = {
  id: string
  source: string
  label: string
  layout?: string
  unchanged?: boolean
}
export type Picker = {
  allowedTypes?: string[]
  multiple: boolean
  onSelect: (items: unknown) => void
}
type Props = {
  title: string
  status: string
  localRecovery?: boolean
  live: boolean
  stats?: string
  canUndo: boolean
  canRedo: boolean
  travel: (back: boolean) => void
  parts: unknown[]
  change: (parts: Part[], gesture?: symbol) => boolean
  rename: (title: string, gesture?: symbol) => void
  exit: () => void
  preview: () => void
  save: () => void
  publish?: () => void
  layout?: (id: string) => void
  pick?: (options: Picker) => void
  replacementFor?: (src: string) => ((file: File, version: string) => Promise<void>) | undefined
  upload?: (file: File) => Promise<unknown>
  media?: (type: string, query: string) => Promise<unknown[]>
  sync?: (id: string) => void
  links?: { title: string; url: string }[]
  actions: Record<string, () => void>
  children: ReactNode
}
const source =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/article-editor/frame.css"></head><body><div id="app"></div><script type="module" src="/article-editor/frame.js"></script></body></html>'
export function ArticleFrame({ children, ...props }: Props) {
  const iframe = useRef<HTMLIFrameElement>(null)
  const [ready, set] = useState(false)
  const [mounted, mount] = useState(false)
  const [failed, fail] = useState(false)
  useEffect(() => mount(true), [])
  const [top, post] = useState(0)
  const [version, bump] = useState(0)
  useEffect(() => {
    if (!ready) return
    const target = iframe.current?.contentWindow as
      (Window & { updateArticle?: (value: unknown) => void }) | null
    target?.updateArticle?.({
      ...props,
      post,
      version,
      travel: (back: boolean) => {
        props.travel(back)
        bump((n) => n + 1)
      },
    })
  })
  return (
    <div className="article-host">
      {mounted && (
        <iframe
          ref={iframe}
          title="Article editor"
          srcDoc={source}
          onLoad={() => {
            if (iframe.current?.contentWindow && "updateArticle" in iframe.current.contentWindow)
              set(true)
            else fail(true)
          }}
        />
      )}
      {!ready && !failed && (
        <div role="status" className="absolute inset-0 grid place-items-center bg-white text-sm text-zinc-600">
          Loading article editor…
        </div>
      )}
      {failed && (
        <div role="alert" style={{ position: "absolute", inset: 20 }}>
          Could not load the editor. <button onClick={() => location.reload()}>Reload</button>
        </div>
      )}
      {!!top && (
        <aside style={{ top }} className="article-post">
          {children}
        </aside>
      )}
    </div>
  )
}
