"use client"
import { marketCover } from "./marketTemplate"
import { useMarketTemplates } from "./useMarketTemplates"
import { MyTemplates } from "./MyTemplates"
import { useEffect, useState } from "react"
import { Check, Download, Search, Maximize2, ArrowUpRight, PackageOpen } from "lucide-react"
import { catalog, type MarketItem } from "./marketplaceCatalog"
import { useInstallations } from "./useInstallations"
import { LiveSite } from "./TemplateStore"
import { Card, SplitCard } from "./MotionStore"
import { MiniSection } from "./InsertLibrary"
import "./marketplace.css"

const style = {}
const destination = (name: string) =>
  "/dashboard?new=1&templates=1&template=" + encodeURIComponent(name)
export default function Marketplace() {
  const { ids, busy, error, toggle, load } = useInstallations()
  const [type, choose] = useState("All")
  const [installed, only] = useState(false)
  const [query, search] = useState("")
  const [preview, show] = useState<MarketItem>()
  const [message, tell] = useState("")
  const [remove, confirm] = useState("")
  const [mine, manage] = useState(false)
  useEffect(() => {
    if (new URLSearchParams(location.search).get("mine") === "1") manage(true)
  }, [])
  const community = useMarketTemplates(!mine, "", installed)
  const items: MarketItem[] = [
    ...community.rows.map(({ id, template }) => ({
      id,
      template,
      name: template.name,
      type: "Templates" as const,
      category:
        "Community · " +
        (template.canvas
          ? Object.values(template.canvas).filter((d) => d.kind === "page").length
          : template.pages.length) +
        " pages",
    })),
    ...catalog,
  ]
  const filtered = items.filter(
    (p) =>
      (!installed || ids.includes(p.id)) &&
      (type === "All" || type === p.type) &&
      [p.name, p.category, p.type, p.template?.description]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  async function update(item: MarketItem) {
    const added = !ids.includes(item.id)
    if (added || remove === item.id) {
      if (await toggle(item.id)) {
        tell(
          added
            ? item.name +
                " installed · " +
                (item.type === "Templates"
                  ? "Pages → Installed templates"
                  : item.type === "Animations"
                    ? "Motion Store → Installed"
                    : "Insert → UI templates → Installed")
            : item.name + " removed from your library.",
        )
        confirm("")
      }
    } else confirm(item.id)
  }
  return (
    <div className="market">
      <header>
        <div>
          <h1>Marketplace</h1>
          <p>Install once. Use across all your websites.</p>
        </div>
        <button
          style={{ marginLeft: "auto" }}
          aria-pressed={mine}
          onClick={() => {
            manage(!mine)
            only(false)
            tell("")
            confirm("")
          }}
        >
          My templates
        </button>
        <button
          aria-pressed={installed}
          onClick={() => {
            manage(false)
            only(!installed)
            choose("All")
            search("")
            confirm("")
          }}
        >
          <PackageOpen /> Installed · {ids.length}
        </button>
      </header>
      {mine ? (
        <MyTemplates back={() => manage(false)} />
      ) : (
        <>
          <nav>
            {["All", "Templates", "Animations", "Sections"].map((t) => (
              <button
                key={t}
                aria-pressed={type === t}
                onClick={() => {
                  tell("")
                  choose(t)
                  confirm("")
                }}
              >
                {t}
              </button>
            ))}
            <label>
              <Search />
              <input
                aria-label="Search marketplace"
                placeholder="Search marketplace"
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </nav>
          {error ? (
            <p role="alert">
              {error} <button onClick={load}>Retry</button>
            </p>
          ) : (
            <p role="status">
              {message ||
                (busy === "loading"
                  ? "Loading library…"
                  : filtered.length +
                    " items · " +
                    (type === "Animations"
                      ? "Hover or focus to preview motion."
                      : type === "Sections"
                        ? "Find installed sections in Insert → UI templates."
                        : "Choose a template for a live preview."))}
            </p>
          )}
          {community.error && <p role="alert">{community.error}</p>}
          <div className="market-grid">
            {filtered.map((p) => {
              const cover = p.template && marketCover(p.template)
              const has = ids.includes(p.id)
              return (
                <article key={p.id} data-kind={p.type}>
                  <div className="market-art">
                    {p.type === "Templates" ? (
                      <button
                        aria-label={"Preview " + p.name}
                        onClick={() => {
                          show(p)
                          if (p.template)
                            void fetch("/api/studio/market-templates", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: p.id, action: "view" }),
                            }).catch(() => {})
                        }}
                      >
                        {p.template ? (
                          <div
                            className="market-cover"
                            style={{
                              background: p.template[p.template.pages[0].sections[0].tone],
                              color:
                                p.template.pages[0].sections[0].tone === "paper"
                                  ? p.template.ink
                                  : p.template.paper,
                              fontFamily:
                                p.template.font === "editorial"
                                  ? "Georgia"
                                  : p.template.font === "mono"
                                    ? "monospace"
                                    : "Arial",
                            }}
                          >
                            <b>{p.template.brand}</b>
                            <strong>{cover?.title}</strong>
                            {cover?.image && <img alt="" loading="lazy" src={cover.image} />}
                          </div>
                        ) : (
                          <img
                            loading="lazy"
                            src={"/images/templates/previews/" + p.name + ".webp"}
                            alt=""
                          />
                        )}
                        <span>
                          <Maximize2 /> Live preview
                        </span>
                      </button>
                    ) : "effect" in p ? (
                      <Card effect={p.effect} drag={() => {}} />
                    ) : "split" in p ? (
                      <SplitCard p={p.split} drag={() => {}} />
                    ) : (
                      <MiniSection entry={p.section} />
                    )}
                  </div>
                  <footer>
                    <div>
                      <strong>{p.name}</strong>
                      <small>{p.category}</small>
                    </div>
                    <button
                      className="market-install"
                      disabled={!!busy}
                      aria-label={(has ? "Manage " : "Install ") + p.name}
                      data-added={has}
                      onClick={() => update(p)}
                    >
                      {busy === p.id ? (
                        "Saving…"
                      ) : has ? (
                        <>
                          <Check />
                          Installed
                        </>
                      ) : (
                        <>
                          <Download />
                          Install
                        </>
                      )}
                    </button>
                  </footer>
                  {p.template && <p className="market-description">{p.template.description}</p>}
                  {has && p.type === "Templates" && (
                    <a href={destination(p.template ? p.id : p.name)}>
                      Create website <ArrowUpRight />
                    </a>
                  )}
                  {remove === p.id && (
                    <aside>
                      Remove from all sites’ libraries? Existing content stays in place.
                      <div>
                        <button disabled={!!busy} onClick={() => update(p)}>
                          Remove
                        </button>
                        <button onClick={() => confirm("")}>Cancel</button>
                      </div>
                    </aside>
                  )}
                </article>
              )
            })}
          </div>
          {!filtered.length && !busy && (
            <p>
              No items here yet.{" "}
              <button
                onClick={() => {
                  choose("All")
                  only(false)
                  search("")
                }}
              >
                Browse all
              </button>
            </p>
          )}
          {preview && (
            <div className="setup">
              <LiveSite
                template={preview.template}
                name={preview.name}
                brand={preview.name}
                style={style}
                close={() => show(undefined)}
                action={ids.includes(preview.id) ? "Create website" : "Install"}
                useTemplate={() => {
                  if (ids.includes(preview.id))
                    window.location.assign(
                      destination(preview.template ? preview.id : preview.name),
                    )
                  else {
                    update(preview)
                    show(undefined)
                  }
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
