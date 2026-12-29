import {Ui} from "./Preferences"
import { Fragment, useState, type ReactNode } from "react"
import {
  Sparkles,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Blocks,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  FileText,
  Newspaper,
  Package,
  Trash2,
  LayoutTemplate,
} from "lucide-react"
import { currency, pathOf, type Doc, type Kind, type Library, type Workspace } from "./model"
import { ActionMenu } from "./ActionMenu"
import { changeView } from "./navigation"
import { useSearchParams } from "next/navigation"

type Column = "title" | "detail" | "status"
const limit = 15
type Props = {
  kind: Kind
  matches: Doc[]
  docs: Library
  w: Workspace
  chosen: string
  owner: boolean
  isLive: (d: Doc) => boolean
  select: (id: string) => void
  open: (id: string) => void
  openAgent?: (id: string) => void
  duplicate: (doc: Doc) => void
  remove: (doc: Doc) => void
  children?: ReactNode
  details?: (item: Doc) => ReactNode
}

export function ContentTable({
  kind,
  matches,
  docs,
  w,
  chosen,
  owner,
  isLive,
  select,
  open,
  openAgent,
  duplicate,
  remove,
  children,
  details,
}: Props) {
  const query = useSearchParams()
  const [sort, setSort] = useState<{ key: Column; direction: 1 | -1 }>()
  const status = (d: Doc) => (isLive(d) ? "Published" : w.live[d.id] ? "Changes" : "Draft")
  const detail = (d: Doc) =>
    kind === "product"
      ? currency(Number(d.data.price), docs.site.data.currency)
      : pathOf(d, docs) || d.kind
  const value = (d: Doc, k: Column) =>
    k === "title"
      ? d.title
      : k === "status"
        ? status(d)
        : kind === "product"
          ? Number(d.data.price)
          : detail(d)
  const rows = sort
    ? [...matches].sort((a, b) => {
        const x = value(a, sort.key),
          y = value(b, sort.key)
        return (
          (typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y), undefined, {
                numeric: true,
                sensitivity: "base",
              })) * sort.direction
        )
      })
    : matches
  const pageCount = Math.max(1, Math.ceil(rows.length / limit))
  const page = Math.min(pageCount, Math.max(1, parseInt(query.get("page") || "1", 10) || 1))
  const offset = (page - 1) * limit
  function header(key: Column, label: string) {
    const active = sort?.key === key
    const Icon = active ? (sort.direction === 1 ? ArrowUp : ArrowDown) : ArrowUpDown
    return (
      <th
        scope="col"
        aria-sort={active ? (sort.direction === 1 ? "ascending" : "descending") : "none"}
      >
        <button
          onClick={() => {
            setSort({ key, direction: active && sort.direction === 1 ? -1 : 1 })
            changeView({ page: "" }, true)
          }}
        >
          <Ui text={label}/>
          <Icon />
        </button>
      </th>
    )
  }
  const counts = new Map<string, number>()
  if (kind === "collection") {
    for (const d of Object.values(docs))
      if (d.kind === "item") counts.set(d.data.collection, (counts.get(d.data.collection) || 0) + 1)
  }
  const Icon = kind === "collection" ? Database :
    kind === "article"
      ? Newspaper
      : kind === "product"
        ? Package
        : kind === "widget"
          ? Blocks
          : kind === "template"
            ? LayoutTemplate
            : FileText
  return (
    <>
      <table className="ps-table" aria-label={kind + "s"}>
        <thead>
          <tr>
            {header("title", "Title")}
            {header(
              "detail",
              kind === "product"
                ? "Price"
                : kind === "template" || kind === "widget"
                  ? "Type"
                  : "Path",
            )}
            {header("status", "Status")}
            <th scope="col"><Ui text="Actions"/></th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(offset, offset + limit).map((x) => {
            const label = status(x)
            const title = x.title || "Untitled"
            return (
              <Fragment key={x.id}>
                <tr
                  className={
                    (kind === "product" ? "ps-product " : "") + (chosen === x.id ? "selected" : "")
                  }
                >
                  <th scope="row">
                    <button
                      onClick={() => select(chosen === x.id ? "" : x.id)}
                      aria-pressed={x.id === chosen}
                      title={"Edit details · " + title}
                    >
                      {kind === "product" && x.data.cover ? (
                        <img src={x.data.cover} loading="lazy" alt="" />
                      ) : (
                        <Icon />
                      )}
                      <span>
                        {title}
                        {kind === "collection" && <small>{counts.get(x.id) || 0} <Ui text="entries" /> · {x.fields.length} <Ui text="fields" /></small>}
                        {kind === "product" && (
                          <small>
                            {x.data.digital === "yes" ? "Digital" : "Physical"}
                            <span className="ps-inline-price"> · {detail(x)}</span>
                          </small>
                        )}
                      </span>
                    </button>
                  </th>
                  <td title={detail(x)}>{detail(x)}</td>
                  <td>
                    <span className="ws-status" data-status={label}>
                      <Ui text={label}/>
                    </span>
                  </td>
                  <td>
                    <div className="ps-row-actions">
                      <button className="ps-open" onClick={() => open(x.id)}>
                        <Ui text={kind === "collection" ? "Entries" : kind === "article" ? "Write" : "Design"}/> <ChevronRight />
                      </button>
                      <ActionMenu label={"Actions for " + title}>
                        {kind === "widget" && owner && openAgent && (
                          <button onClick={() => openAgent(x.id)}><Sparkles />Edit with Agent</button>
                        )}
                        {kind === "collection" ? (
                          <button onClick={() => select(x.id)}>
                            <Database /><Ui text="Collection fields" />
                          </button>
                        ) : (
                          <button onClick={() => duplicate(x)}>
                            <Copy />
                            <Ui text="Duplicate"/> <Ui text={kind}/>
                          </button>
                        )}
                        {owner && (
                          <>
                            <hr />
                            <button className="destructive" onClick={() => remove(x)}>
                              <Trash2 />
                              <Ui text="Delete"/> <Ui text={kind}/>
                            </button>
                          </>
                        )}
                      </ActionMenu>
                    </div>
                  </td>
                </tr>
                {details && (
                  <tr className="ps-stock-row">
                    <td colSpan={4}>{details(x)}</td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
      {children}
      {rows.length > 0 && (
        <div className="ps-pagination">
          <span aria-live="polite">
            {pageCount > 1 ? offset + 1 + "–" + Math.min(rows.length, offset + limit) + " of " : ""}
            {rows.length} <Ui text={kind+(rows.length===1?"":"s")}/>
          </span>
          {pageCount > 1 && (
            <>
              <button
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => changeView({ page: String(page - 1) })}
              >
                <ChevronLeft />
              </button>
              <span>
                {page} / {pageCount}
              </span>
              <button
                aria-label="Next page"
                disabled={page === pageCount}
                onClick={() => changeView({ page: String(page + 1) })}
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}
