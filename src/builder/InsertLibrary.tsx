import { overlayEvents } from "./overlayLinks"
import { useInstallations } from "./useInstallations"
import { useMemo, type CSSProperties, useState, type ReactNode, type DragEvent } from "react"
import { LayoutGrid, Search, X, Plus, ShoppingBag, Blocks } from "lucide-react"
import type { Block } from "./model"
import type { library } from "./BlockLibrary"
import "./insert-library.css"

type Entry = ReturnType<typeof library>[number]

export function MiniSection({ entry }: { entry: Pick<Entry, "key" | "make"> }) {
  const block = useMemo(entry.make, [entry.key])
  function render(b: Block): ReactNode {
    const style = b.styles.desktop as CSSProperties
    if (b.type === "Image")
      return <img key={b.id} alt="" src={b.p.src} loading="lazy" style={style} />
    return (
      <span style={style} key={b.id}>
        {b.p.text}
        {b.type === "Accordion"
          ? b.children.map((ch) => (
              <span key={ch.id} style={{ padding: "14px 0", borderBottom: "1px solid" }}>
                {ch.name} ＋
              </span>
            ))
          : b.children.map(render)}
      </span>
    )
  }
  return (
    <span className="ib-mini" style={{ background: block.styles.desktop?.background }}>
      {render(block)}
    </span>
  )
}

export function Sample({ entry }: { entry: Entry }) {
  const { key, icon: Icon } = entry
  const lines = (
    <>
      <i />
      <i />
      <i />
    </>
  )
  switch (key) {
    case "Section":
      return (
        <span className="ib-section">
          <i />
          <i />
        </span>
      )
    case "Archives":
    case "Accordion":
    case "Stack":
      return <span className="ib-stack">{lines}</span>
    case "Collection":
    case "Grid":
    case "products":
      return (
        <span className="ib-grid">
          {lines}
          <i />
        </span>
      )
    case "Tabs":
    case "mobileNavigation":
    case "Navigation":
      return (
        <span className="ib-nav">
          {lines}
          <i />
        </span>
      )
    case "Divider":
      return (
        <span className="ib-line">
          <i />
        </span>
      )
    case "Image":
    case "Gallery":
    case "Slider":
    case "Video":
      return (
        <span className={"ib-media-demo ib-" + key}>
          <i>
            <Icon size={15} />
          </i>
          {key === "Gallery" && (
            <>
              <i />
              <i />
            </>
          )}
        </span>
      )
    case "Audio":
      return (
        <span className="ib-audio-demo">
          <Icon size={13} />
          <i />
        </span>
      )
    case "Cart":
      return (
        <span className="ib-copy">
          <Icon size={13} />
          <i />
          <i />
        </span>
      )
    case "Component":
    case "Shortcode":
      return (
        <code style={{ fontSize: 16 }}>
          {key === "Component" ? "<Component />" : "[shortcode]"}
        </code>
      )
    case "Popup":
    case "Form":
      return <span className="ib-form-demo">{lines}</span>
    case "Heading":
      return <span className="ib-heading" />
    case "Text":
    case "Body":
    case "List":
      return <span className={"ib-copy ib-" + key}>{lines}</span>
    case "Quote":
      return <span className="ib-quote" />
    case "Table":
      return <span className="ib-table" />
    case "Button":
    case "Buy":
      return (
        <span className="ib-button">
          <Icon />
        </span>
      )
    case "cover":
      return (
        <span className="ib-cover">
          <span className="ib-copy">{lines}</span>
          <i />
        </span>
      )
    default:
      return <Icon />
  }
}

export function InsertLibrary({
  triggerLabel,
  notification,
  items,
  add,
  drag,
  children,
}: {
  triggerLabel?:string
  notification?: { label: string; event: string; exists: boolean; apply: () => void }
  items: Entry[]
  add: (entry: Entry) => void
  drag?: (e: DragEvent, id: string) => void
  children?: ReactNode
}) {
  const { ids } = useInstallations()
  const [catalog, browse] = useState(false)
  const [selected, choose] = useState("shadcn:button")
  const [dark, theme] = useState(false)
  const [templates, switchMode] = useState(false)
  const isTemplate = (item: Entry) => item.key.startsWith("ui:")
  const available = items.filter((item) =>
    catalog
      ? item.key.startsWith("shadcn:")
      : !item.key.startsWith("shadcn:") && isTemplate(item) === templates,
  )
  const [category, pick] = useState("All blocks")
  const [query, search] = useState("")
  const groups = new Map<string, Entry[]>()
  if (templates)
    groups.set(
      "Installed",
      available.filter((item) => ids.includes(item.key)),
    )
  for (const item of available) {
    if (!groups.has(item.group)) groups.set(item.group, [])
    groups.get(item.group)!.push(item)
  }
  const term = query.trim().toLowerCase()
  const matching = available.filter((item) =>
    term
      ? (item.group + " " + item.label).toLowerCase().includes(term)
      : category === "All blocks" ||
        item.group === category ||
        (category === "Installed" && ids.includes(item.key)),
  )
  const showAction = catalog && "sonner toast notification".includes(term)
  const isAction = showAction && (selected === "notice" || !matching.length)
  const current = matching.find((item) => item.key === selected) || matching[0]
  const slug = current?.key.slice(7)
  const active = term ? "Search results" : category
  return (
    <div className="ib" data-templates={templates}>
      <div className="ib-search">
        {items.some(isTemplate) && (
          <div className="ib-modes">
            {[false, true].map((mode) => (
              <button
                key={String(mode)}
                aria-pressed={!catalog && templates === mode}
                onClick={() => {
                  browse(false)
                  switchMode(mode)
                  pick("All blocks")
                  search("")
                }}
              >
                {mode ? "UI templates" : "Blocks"}
              </button>
            ))}
            <button
              aria-pressed={catalog}
              onClick={() => {
                browse(true)
                switchMode(false)
                search("")
                pick("All blocks")
              }}
            >
              UI Libraries
            </button>
          </div>
        )}
        <Search />
        <input
          autoFocus
          aria-label="Search blocks"
          placeholder={
            catalog ? "Search shadcn/ui" : templates ? "Search UI templates" : "Search blocks"
          }
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && !isAction && matching.length)
              add(catalog ? current : matching[0])
          }}
        />
        {query && (
          <button aria-label="Clear search" onClick={() => search("")}>
            <X />
          </button>
        )}
      </div>
      {catalog ? (
        <>
          <div className="sc-list" role="navigation" aria-label="shadcn/ui">
            <strong>◩　shadcn/ui</strong>
            {[...groups].map(([group, entries]) => {
              const visible = entries.filter((item) => matching.includes(item))
              return (
                visible.length > 0 && (
                  <div key={group}>
                    <small>{group}</small>
                    {visible.map((item) => (
                      <button
                        key={item.key}
                        draggable={!!drag}
                        onDragStart={(e) => drag?.(e, "new:" + item.key)}
                        aria-pressed={!isAction && item === current}
                        onClick={() => choose(item.key)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )
              )
            })}
            {showAction && (
              <div>
                <small>Notifications</small>
                <button aria-pressed={isAction} onClick={() => choose("notice")}>
                  Sonner
                </button>
              </div>
            )}
          </div>
          {isAction ? (
            <section className="sc-preview sc-notice">
              <div>
                <h3>Sonner</h3>
                <small>Event action</small>
              </div>
              <article>
                <strong>Show a notification</strong>
                <p>
                  Attach a message to an existing control. It appears over the page when its event
                  runs and disappears automatically.
                </p>
                <p>
                  Select a button, form or interactive component. In Content, choose the trigger,
                  set the message and test the notification.
                </p>
                {notification && (
                  <p>
                    {notification.label} · {notification.event}
                  </p>
                )}
              </article>
              <div>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://ui.shadcn.com/docs/components/sonner"
                >
                  Documentation ↗
                </a>
                {notification && (
                  <button className="sc-add" onClick={notification.apply}>
                    {notification.exists ? "Edit notification" : "Attach notification"}
                  </button>
                )}
              </div>
            </section>
          ) : current ? (
            <section className="sc-preview">
              <div>
                <h3>{current.label}</h3>
                <button onClick={() => theme(!dark)} aria-pressed={dark}>
                  Dark mode
                </button>
              </div>
              <iframe
                title={current.label + " preview"}
                src={"/prototype/ui-preview?item=" + slug + "&mode=" + (dark ? "dark" : "light")}
              />
              <div>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={"https://ui.shadcn.com/docs/components/" + slug}
                >
                  Documentation ↗
                </a>
                <button
                  className="sc-add"
                  draggable={!!drag}
                  onDragStart={(e) => drag?.(e, "new:" + current.key)}
                  onClick={() => add(current)}
                >
                  {overlayEvents[slug] ? triggerLabel ? "Attach to "+triggerLabel : "Set up "+current.label : "Insert "+current.label}
                </button>
              </div>
            </section>
          ) : (
            <div className="ib-empty">No matching components</div>
          )}
          <footer>
            {isAction ? "Notification action" : matching.length + " components"} · shadcn/ui
          </footer>
        </>
      ) : (
        <>
          <nav aria-label="Block categories">
            {["All blocks", ...groups.keys()].map((group) => {
              const entries = groups.get(group)
              const Icon =
                group === "Store"
                  ? ShoppingBag
                  : group === "Reusable blocks"
                    ? Blocks
                    : (entries?.[0]?.icon ?? LayoutGrid)
              return (
                <button
                  key={group}
                  aria-pressed={active === group}
                  onClick={() => {
                    pick(group)
                    search("")
                  }}
                >
                  <Icon />
                  {templates && group === "All blocks" ? "All templates" : group}
                  <small>{entries?.length ?? available.length}</small>
                </button>
              )
            })}
          </nav>
          <div className="ib-results" key={String(templates) + category + term}>
            <div className="ms-grid">
              {matching.map((item, index) => (
                <div className="ib-item" key={item.key}>
                  {matching[index - 1]?.group !== item.group && <strong>{item.group}</strong>}
                  <button
                    draggable={!!drag}
                    onDragStart={(e) => drag?.(e, "new:" + item.key)}
                    onClick={() => add(item)}
                  >
                    <span className="ib-sample" aria-hidden>
                      {templates ? <MiniSection entry={item} /> : <Sample entry={item} />}
                    </span>
                    <span className="ib-name">
                      {item.label}
                      <Plus />
                    </span>
                  </button>
                </div>
              ))}
            </div>
            {!matching.length && (
              <div className="ib-empty">
                <Search />
                No matching blocks
                <button
                  onClick={() => {
                    search("")
                    pick("All blocks")
                  }}
                >
                  Show all
                </button>
              </div>
            )}
          </div>
          <footer>
            <span aria-live="polite">
              {matching.length} {templates ? "template" : "block"}
              {matching.length === 1 ? "" : "s"}
            </span>
            {templates ? (
              <span>Editable layers · Replace sample links before publishing</span>
            ) : (
              children || <span>Enter to insert first result</span>
            )}
          </footer>
        </>
      )}
    </div>
  )
}
