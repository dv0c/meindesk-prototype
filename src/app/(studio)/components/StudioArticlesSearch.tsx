"use client"

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { FileText, Hash, History, Search } from "lucide-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { StudioArticleListItem } from "../lib/studio-articles-shared"
import type { StudioBlogCopy } from "../data/studio-blog-copy"

const HISTORY_KEY = "meindesk-studio-article-search-history"
const HISTORY_LIMIT = 5
const RESULT_LIMIT = 8

type HistoryItem = {
  type: "article" | "category" | "query"
  label: string
  href?: string
  category?: string
  query?: string
  image?: string | null
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as HistoryItem[]
    return Array.isArray(parsed) ? parsed.slice(0, HISTORY_LIMIT) : []
  } catch {
    return []
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)))
  } catch {
    /* private mode */
  }
}

export function StudioArticlesSearch({
  articles,
  copy,
  open,
  onOpenChange,
  onSelectCategory,
  onSelectQuery,
}: {
  articles: StudioArticleListItem[]
  copy: StudioBlogCopy
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectCategory: (category: string) => void
  onSelectQuery: (query: string) => void
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [history, setHistory] = useState<HistoryItem[]>([])

  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  useEffect(() => {
    if (!open) setQuery("")
  }, [open])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const article of articles) {
      for (const raw of article.categories) {
        const cat = raw.trim()
        if (!cat) continue
        counts.set(cat, (counts.get(cat) || 0) + 1)
      }
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [articles])

  const popular = categories.slice(0, 5)

  const needle = normalize(query.trim())
  const matchedCategories = needle
    ? categories
        .filter((c) => normalize(c.name).includes(needle))
        .slice(0, 6)
    : []
  const matchedArticles = needle
    ? articles
        .filter((article) => {
          const hay = normalize(
            [
              article.title,
              article.brief,
              article.categories.join(" "),
              article.slug,
            ].join(" ")
          )
          return hay.includes(needle)
        })
        .slice(0, RESULT_LIMIT)
    : []

  function pushHistory(item: HistoryItem) {
    setHistory((prev) => {
      const next = [
        item,
        ...prev.filter((h) => {
          if (item.type === "article") return h.href !== item.href
          if (item.type === "category") return h.category !== item.category
          return h.query !== item.query
        }),
      ].slice(0, HISTORY_LIMIT)
      saveHistory(next)
      return next
    })
  }

  function close() {
    onOpenChange(false)
  }

  function goArticle(article: StudioArticleListItem) {
    pushHistory({
      type: "article",
      label: article.title,
      href: `/articles/${article.slug}`,
      image: article.coverImage,
    })
    close()
    router.push(`/articles/${article.slug}`)
  }

  function goCategory(name: string) {
    pushHistory({
      type: "category",
      label: name,
      category: name,
    })
    close()
    onSelectCategory(name)
  }

  function goQuery(term: string) {
    const trimmed = term.trim()
    if (!trimmed) return
    pushHistory({
      type: "query",
      label: trimmed,
      query: trimmed,
    })
    close()
    onSelectQuery(trimmed)
  }

  function clearHistory() {
    setHistory([])
    saveHistory([])
  }

  const hasQuery = needle.length > 0
  const empty = hasQuery && matchedArticles.length === 0 && matchedCategories.length === 0

  const itemClass =
    "gap-3 rounded-none px-3 py-2.5 text-[#121211] data-[selected=true]:bg-[#F6F5F1] data-[selected=true]:text-[#121211]"
  const groupClass =
    "text-[#121211] [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-[#7D7A72]"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="studio-articles-cmdk gap-0 overflow-hidden border border-[#DFDDD5] bg-white p-0 shadow-[0_24px_60px_rgba(18,18,17,0.16)] sm:max-w-xl"
      >
        <DialogTitle className="sr-only">{copy.searchLabel}</DialogTitle>
        <DialogDescription className="sr-only">
          {copy.searchPlaceholder}
        </DialogDescription>
        <Command
          shouldFilter={false}
          className="bg-white text-[#121211]"
        >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder={copy.searchPlaceholder}
        className="h-12 text-[15px] text-[#121211] placeholder:text-[#A3A097]"
      />
      <CommandList className="max-h-[min(60vh,420px)]">
        {empty ? (
          <CommandEmpty className="py-8 text-[13px] text-[#6B6860]">
            {copy.searchNoInline}
          </CommandEmpty>
        ) : null}

        {!hasQuery && history.length > 0 ? (
          <CommandGroup heading={copy.searchRecent} className={groupClass}>
            <div className="mb-1 flex justify-end px-2">
              <button
                type="button"
                onClick={clearHistory}
                className="text-[11px] font-medium text-[#6B6860] hover:text-[#EA580C]"
              >
                {copy.searchClearRecent}
              </button>
            </div>
            {history.map((item) => (
              <CommandItem
                key={`${item.type}-${item.label}`}
                value={`history ${item.label}`}
                onSelect={() => {
                  if (item.type === "article" && item.href) {
                    close()
                    router.push(item.href)
                  } else if (item.type === "category" && item.category) {
                    goCategory(item.category)
                  } else if (item.type === "query" && item.query) {
                    goQuery(item.query)
                  }
                }}
                className={itemClass}
              >
                {item.image ? (
                  <span className="relative h-8 w-8 shrink-0 overflow-hidden bg-[#E8E6DF]">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="32px"
                      unoptimized
                    />
                  </span>
                ) : item.type === "category" ? (
                  <Hash className="h-4 w-4 shrink-0 text-[#A3A097]" />
                ) : item.type === "query" ? (
                  <Search className="h-4 w-4 shrink-0 text-[#A3A097]" />
                ) : (
                  <History className="h-4 w-4 shrink-0 text-[#A3A097]" />
                )}
                <span className="min-w-0 truncate text-[13.5px]">{item.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}

        {!hasQuery && popular.length > 0 ? (
          <>
            {history.length > 0 ? <CommandSeparator className="bg-[#DFDDD5]" /> : null}
            <CommandGroup heading={copy.searchPopular} className={groupClass}>
              {popular.map((cat) => (
                <CommandItem
                  key={cat.name}
                  value={`popular ${cat.name}`}
                  onSelect={() => goCategory(cat.name)}
                  className={itemClass}
                >
                  <Hash className="h-4 w-4 shrink-0 text-[#A3A097]" />
                  <span className="min-w-0 flex-1 truncate text-[13.5px]">
                    {cat.name}
                  </span>
                  <span className="studio-mono shrink-0 text-[11px] text-[#7D7A72]">
                    {cat.count}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {hasQuery && matchedCategories.length > 0 ? (
          <CommandGroup heading={copy.categories} className={groupClass}>
            {matchedCategories.map((cat) => (
              <CommandItem
                key={cat.name}
                value={`category ${cat.name}`}
                onSelect={() => goCategory(cat.name)}
                className={itemClass}
              >
                <Hash className="h-4 w-4 shrink-0 text-[#A3A097]" />
                <span className="min-w-0 flex-1 truncate text-[13.5px]">
                  {cat.name}
                </span>
                <span className="studio-mono shrink-0 text-[11px] text-[#7D7A72]">
                  {cat.count}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}

        {hasQuery && matchedArticles.length > 0 ? (
          <>
            {matchedCategories.length > 0 ? (
              <CommandSeparator className="bg-[#DFDDD5]" />
            ) : null}
            <CommandGroup heading={copy.articles} className={groupClass}>
              {matchedArticles.map((article) => (
                <CommandItem
                  key={article.slug}
                  value={`article ${article.title} ${article.brief} ${article.slug}`}
                  onSelect={() => goArticle(article)}
                  className={itemClass}
                >
                  <span className="relative h-11 w-14 shrink-0 overflow-hidden bg-[#E8E6DF]">
                    {article.coverImage ? (
                      <Image
                        src={article.coverImage}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="56px"
                        unoptimized
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center">
                        <FileText className="h-4 w-4 text-[#A3A097]" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-[13.5px] font-medium leading-snug text-[#121211]">
                      {article.title}
                    </span>
                    <span className="mt-0.5 line-clamp-1 block text-[12px] text-[#6B6860]">
                      {article.brief}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

      </CommandList>

      {hasQuery ? (
        <button
          type="button"
          onClick={() => goQuery(query)}
          className="flex w-full items-center justify-between border-t border-[#DFDDD5] bg-white px-4 py-3 text-left text-[13px] font-medium text-[#121211] transition-colors hover:text-[#EA580C]"
        >
          <span>{copy.searchViewAll}</span>
        </button>
      ) : null}

      <div className="hidden items-center justify-between border-t border-[#ECEAE3] bg-[#F6F5F1] px-4 py-2.5 text-[11px] text-[#7D7A72] sm:flex">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <kbd className="border border-[#DFDDD5] bg-white px-1.5 py-0.5 studio-mono text-[10px]">
              ↑
            </kbd>
            <kbd className="border border-[#DFDDD5] bg-white px-1.5 py-0.5 studio-mono text-[10px]">
              ↓
            </kbd>
            <span>{copy.searchNavHint}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="border border-[#DFDDD5] bg-white px-1.5 py-0.5 studio-mono text-[10px]">
              Enter
            </kbd>
            <span>{copy.searchSelectHint}</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-1">
          <kbd className="border border-[#DFDDD5] bg-white px-1.5 py-0.5 studio-mono text-[10px]">
            Esc
          </kbd>
          <span>{copy.searchCloseHint}</span>
        </span>
      </div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

export function StudioArticlesSearchTrigger({
  copy,
  countLabel,
  onOpen,
}: {
  copy: StudioBlogCopy
  countLabel: string
  onOpen: () => void
}) {
  return (
    <div className="mt-8 max-w-2xl">
      <button
        type="button"
        onClick={onOpen}
        className="flex h-12 w-full items-center gap-3 border border-[#DFDDD5] bg-white px-4 text-left transition-colors hover:border-[#121211]"
      >
        <Search className="h-4 w-4 shrink-0 text-[#7D7A72]" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-[14.5px] text-[#7D7A72]">
          {copy.searchPlaceholder}
        </span>
        <kbd className="hidden shrink-0 border border-[#DFDDD5] bg-[#F6F5F1] px-1.5 py-0.5 font-sans text-[11px] font-medium tracking-wide text-[#53514B] sm:inline-flex">
          ⌘K
        </kbd>
      </button>
      <p className="mt-2.5 studio-mono text-[11px] text-[#7D7A72]">{countLabel}</p>
    </div>
  )
}
