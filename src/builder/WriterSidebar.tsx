import { useState, type DragEvent } from "react"
import {
  X,
  Search,
  ArrowUp,
  ArrowDown,
  LockKeyhole,
  Blocks,
  ChevronRight,
  Images,
} from "lucide-react"
import { articleStats, articleText } from "./blog"
import { node, walk, type Block, type Doc, type Library, type Type } from "./model"
import { commands, icon, writingBlock } from "./WriterTools"
import { BucketButton, mediaBlock } from "./MediaBucket"

const groups: [string, Type[]][] = [
  ["Text", ["Text", "Heading", "List", "Quote", "Table"]],
  ["Media", ["Image", "Gallery", "Audio", "Video"]],
  ["Design", ["Button", "Divider", "Section"]],
  ["Widgets", ["Widget", "Archives", "Shortcode"]],
]
const patterns = [
  {
    title: "Section introduction",
    description: "Heading and paragraph",
    types: ["Heading", "Text"],
  },
  {
    title: "Pull quote",
    description: "A quote between two separators",
    types: ["Divider", "Quote", "Divider"],
  },
  {
    title: "Photo story",
    description: "Image, heading and paragraph",
    types: ["Image", "Heading", "Text"],
  },
  {
    title: "Reading list",
    description: "Heading, list and button",
    types: ["Heading", "List", "Button"],
  },
  {
    title: "More articles",
    description: "Heading and blog archive",
    types: ["Heading", "Archives"],
  },
] as const
type Props = {
  mode: "insert" | "list"
  close: () => void
  docs: Library
  d: Doc
  selected: string
  url: string
  assets: { id: string; name: string; url?: string; alt?: string }[]
  canMove: (b: Block) => boolean
  insert: (blocks: Block[]) => void
  select: (id: string) => void
  shift: (id: string, by: number) => void
  drag: (e: DragEvent, id: string) => void
  drop: (e: DragEvent, id: string) => void
}
export function WriterSidebar({
  mode,
  close,
  docs,
  d,
  selected,
  assets,
  insert,
  select,
  shift,
  canMove,
  drag,
  drop,
  url,
}: Props) {
  const adding = mode === "insert"
  const tabs = adding ? ["Blocks", "Patterns", "Media"] : ["List view", "Outline"]
  const [tab, view] = useState(tabs[0])
  const [query, search] = useState("")
  const matches = (value: string) => value.toLowerCase().includes(query.toLowerCase().trim())
  const widgets = Object.values(docs).filter((x) => x.kind === "widget")
  const stats = articleStats(d)
  const hierarchy = walk(d.nodes)
  function navigate(id: string) {
    select(id)
    const target = document.querySelector<HTMLElement>('[data-write="' + id + '"]')
    target?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }
  function add(type: Type) {
    if (type === "Widget") {
      view("Patterns")
      search("")
      return
    }
    insert([writingBlock(type)])
  }
  return (
    <aside
      className="ms-left writer-side"
      aria-label={adding ? "Block inserter" : "Document overview"}
    >
      <header>
        {tabs.map((t) => (
          <button
            key={t}
            aria-pressed={t === tab}
            onClick={() => {
              view(t)
              search("")
            }}
          >
            {t}
          </button>
        ))}
        <button aria-label="Close panel" onClick={close}>
          <X />
        </button>
      </header>
      {adding && (
        <label className="writer-search">
          <input
            type="search"
            aria-label={"Search " + tab}
            placeholder="Search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <Search />
        </label>
      )}
      <div className="writer-scroll">
        {tab === "Blocks" && (
          <div className="writer-catalog">
            {groups.map(([group, types]) => {
              const entries = types
                .map((type) => commands.find((c) => c[2] === type)!)
                .filter(([label]) => matches(label))
              if (!entries.length) return null
              return (
                <section key={group}>
                  <h3>{group}</h3>
                  <div>
                    {entries.map(([label, Icon, type]) => (
                      <button key={type} onClick={() => add(type)}>
                        <Icon />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}
        {tab === "Patterns" && (
          <>
            <h3>Reusable blocks</h3>
            <div className="writer-patterns">
              {widgets
                .filter((w) => matches(w.title))
                .map((w) => (
                  <button
                    key={w.id}
                    onClick={() => insert([node("Widget", { widget: w.id }, {}, [], w.title)])}
                  >
                    <Blocks />
                    <span>
                      {w.title}
                      <small>Linked to Widget Studio</small>
                    </span>
                    <ChevronRight />
                  </button>
                ))}
            </div>
            {!widgets.length && (
              <p>Create a reusable block from the block toolbar to use it here.</p>
            )}
            <h3>Article patterns</h3>
            <div className="writer-patterns">
              {patterns
                .filter((p) => matches(p.title + " " + p.description))
                .map((pattern) => (
                  <button
                    key={pattern.title}
                    onClick={() => insert(pattern.types.map(writingBlock))}
                  >
                    <span className="writer-mini" aria-hidden>
                      {pattern.types.map((t, i) => (
                        <i key={i} data-type={t} />
                      ))}
                    </span>
                    <span>
                      {pattern.title}
                      <small>{pattern.description}</small>
                    </span>
                    <ChevronRight />
                  </button>
                ))}
            </div>
          </>
        )}
        {tab === "Media" && (
          <>
            <BucketButton
              url={url}
              multiple
              choose={(list) => insert(list.map(mediaBlock))}
              onGallery={(b) => insert([b])}
            />
            <div className="writer-media">
              {assets
                .filter((a) => matches(a.name + " " + (a.alt || "")))
                .map((a) => {
                  const src =
                    a.url ||
                    url.replace("/api/team/", "/api/studio/").replace(/\/studio$/, "") +
                      "/images/" +
                      a.id
                  return (
                    <button
                      key={a.id}
                      onClick={() => insert([node("Image", { src, alt: a.alt || "" })])}
                      title={a.name}
                    >
                      <img loading="lazy" src={src} alt={a.alt || a.name} />
                    </button>
                  )
                })}
            </div>
            {!assets.length && <p>No images in this project yet.</p>}
          </>
        )}
        {tab === "List view" && (
          <div className="writer-list">
            {d.nodes.map((b, i) => {
              const Icon = icon(b.type)
              const locked = !canMove(b)
              const label = b.type === "Text" ? "Paragraph" : b.name
              return (
                <div
                  key={b.id}
                  draggable={!locked}
                  onDragStart={(e) => drag(e, b.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => drop(e, b.id)}
                  data-active={selected === b.id}
                >
                  <button onClick={() => navigate(b.id)}>
                    <Icon />
                    <span>
                      {label}
                      <small>{articleText([b]).slice(0, 90) || b.p.alt}</small>
                    </span>
                  </button>
                  {locked ? (
                    <LockKeyhole />
                  ) : (
                    <>
                      <button title="Move up" disabled={!i} onClick={() => shift(b.id, -1)}>
                        <ArrowUp />
                      </button>
                      <button
                        title="Move down"
                        disabled={i === d.nodes.length - 1}
                        onClick={() => shift(b.id, 1)}
                      >
                        <ArrowDown />
                      </button>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
        {tab === "Outline" && (
          <>
            <dl>
              {Object.entries({
                Characters: stats.characters,
                Words: stats.words,
                "Time to read": stats.minutes + " min",
                Paragraphs: hierarchy.filter((b) => b.type === "Text").length,
                Headings: hierarchy.filter((b) => b.type === "Heading").length,
                Blocks: hierarchy.length,
              }).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <h3>Document outline</h3>
            <div className="writer-headings">
              <button
                onClick={() =>
                  document.querySelector<HTMLTextAreaElement>(".ms-writing .ms-title")?.focus()
                }
              >
                <b>H1</b>
                {d.title}
              </button>
              {d.nodes.flatMap((root) =>
                walk([root])
                  .filter((b) => b.type === "Heading")
                  .map((b) => (
                    <button
                      key={b.id}
                      style={{
                        paddingLeft: 8 + Math.max(1, Math.min(5, Number(b.p.level || 2) - 1)) * 10,
                      }}
                      onClick={() => navigate(root.id)}
                    >
                      <b>H{b.p.level || 2}</b>
                      {b.p.text || "Heading"}
                    </button>
                  )),
              )}
            </div>
          </>
        )}
      </div>
      {adding && (
        <footer>
          <Images />
          Insert after the selected block
        </footer>
      )}
    </aside>
  )
}
