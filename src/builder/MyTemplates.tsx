"use client"
import { useEffect, useState } from "react"
import { Eye, Download, ArrowLeft, RefreshCw } from "lucide-react"
import {
  marketCover,
  marketSchema,
  templateImages,
  type Listing,
  type MarketTemplate,
} from "./marketTemplate"
import { BuilderSelect } from "./BuilderSelect"
import { LiveSite } from "./TemplateStore"
import "./my-templates.css"

type Owned = Listing & {
  hasDraft?: boolean
  views: number
  installs: number
  unpublished: boolean
  revision: number
}
const url = "/api/studio/market-templates"
const style = {}
export function MyTemplates({ back }: { back: () => void }) {
  const [rows, set] = useState<Owned[]>([])
  const [revision, reload] = useState(0)
  const [busy, wait] = useState(true)
  const [error, warn] = useState("")
  const [edit, select] = useState<Owned>()
  const [preview, show] = useState<MarketTemplate>()
  const [pending, confirm] = useState("")
  useEffect(() => {
    const controller = new AbortController()
    wait(true)
    fetch(url + "?mine=1", { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw Error()
        const items: Owned[] = await res.json()
        if (!controller.signal.aborted) set(items)
      })
      .catch(() => {
        if (!controller.signal.aborted) warn("Could not load your templates. Try refreshing.")
      })
      .finally(() => {
        if (!controller.signal.aborted) wait(false)
      })
    return () => controller.abort()
  }, [revision])
  async function change(row: Owned, action: "unpublish" | "republish" | "update") {
    if (busy) return
    wait(true)
    warn("")
    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row.id,
          revision: row.revision,
          action,
          template: action === "update" ? row.template : undefined,
        }),
      })
      if (!res.ok)
        throw Error(
          res.status === 409
            ? "This listing changed elsewhere. Cancel and refresh before editing again."
            : "Could not save your changes. Try again.",
        )
      set((list) =>
        list.map((r) =>
          r.id === row.id
            ? {
                ...row,
                revision: r.revision + 1,
                unpublished: action === "update" ? r.unpublished : action === "unpublish",
              }
            : r,
        ),
      )
      select(undefined)
      confirm("")
      window.dispatchEvent(new Event("market-update"))
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait(false)
    }
  }
  return (
    <section className="my-templates">
      {preview && (
        <div className="setup">
          <LiveSite
            template={preview}
            name={preview.name}
            brand={preview.brand}
            style={style}
            close={() => show(undefined)}
            action="Done"
            useTemplate={() => show(undefined)}
          />
        </div>
      )}
      {edit ? (
        <TemplateEditor
          row={edit}
          busy={busy}
          preview={show}
          cancel={() => {
            select(undefined)
            warn("")
          }}
          save={(template) => change({ ...edit, template }, "update")}
        />
      ) : (
        <>
          <div className="mt-bar">
            <button onClick={back} aria-label="Back to Marketplace">
              <ArrowLeft />
            </button>
            <h2>My templates</h2>
            <button
              disabled={busy}
              aria-label="Refresh statistics"
              onClick={() => {
                warn("")
                reload((n) => n + 1)
              }}
            >
              <RefreshCw />
            </button>
          </div>
          <p>Views count preview opens by other accounts. Installs count active installations.</p>
          {busy && !rows.length ? (
            <p>Loading templates…</p>
          ) : !rows.length && !error ? (
            <p>
              No templates yet. Create a website template with the Agent and approve it for
              Marketplace.
            </p>
          ) : null}
          {rows.map((r) => {
            const t = r.template
            const { image } = marketCover(t)
            return (
              <article className="mt-row" key={r.id}>
                <div className="mt-info">
                  <div
                    aria-hidden
                    className="mt-thumb"
                    style={{ background: t.paper, color: t.ink }}
                  >
                    {image ? <img alt="" src={image} /> : t.brand.slice(0, 2)}
                  </div>
                  <div>
                    <strong>{t.name}</strong>
                    <p>{t.description}</p>
                    <small data-live={!r.unpublished}>
                      {r.unpublished ? "Unpublished" : "Published"} ·{" "}
                      {t.canvas
                        ? Object.values(t.canvas).filter((d) => d.kind === "page").length
                        : t.pages.length}{" "}
                      pages{r.hasDraft && " · Visual draft"}
                    </small>
                  </div>
                </div>
                <div className="mt-stats">
                  <span>
                    <Eye />
                    {r.views.toLocaleString()} views
                  </span>
                  <span>
                    <Download />
                    {r.installs.toLocaleString()} installs
                  </span>
                </div>
                <div className="mt-actions">
                  <button onClick={() => show(t)}>Preview</button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      select(r)
                      confirm("")
                      warn("")
                    }}
                  >
                    Edit
                  </button>
                  <a href={"/prototype/market-" + r.id.slice(10) + "/builder"}>Visual Builder</a>
                  <a href={"/prototype/market-" + r.id.slice(10) + "/builder?agent=1"}>Agent</a>
                  <button disabled={busy} onClick={() => confirm(r.id)}>
                    {r.unpublished ? "Republish" : "Unpublish"}
                  </button>
                </div>
                {pending === r.id && (
                  <div className="mt-confirm">
                    <p>
                      {r.unpublished
                        ? "Publish this version to Marketplace?"
                        : "Remove from Marketplace? Existing installations keep the last published version."}
                    </p>
                    <button disabled={busy} onClick={() => confirm("")}>
                      Cancel
                    </button>
                    <button
                      className="mt-primary"
                      disabled={busy}
                      onClick={() => change(r, r.unpublished ? "republish" : "unpublish")}
                    >
                      {r.unpublished ? "Confirm publication" : "Confirm unpublish"}
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

function TemplateEditor({
  row,
  busy,
  preview,
  cancel,
  save,
}: {
  row: Owned
  busy: boolean
  preview: (t: MarketTemplate) => void
  cancel: () => void
  save: (t: MarketTemplate) => void
}) {
  const [draft, set] = useState(row.template)
  const [error, warn] = useState("")
  function update(change: (t: MarketTemplate) => void) {
    const next = structuredClone(draft)
    change(next)
    set(next)
    warn("")
  }
  function valid(run: (t: MarketTemplate) => void) {
    const result = marketSchema.safeParse(draft)
    if (result.success) run(result.data)
    else {
      const issue = result.error.issues[0]
      warn([issue.path.join(" / "), issue.message].filter(Boolean).join(" · "))
    }
  }
  function field(label: string, value: string, setValue: (v: string) => void, max: number) {
    const Control = max > 150 ? "textarea" : "input"
    return (
      <label>
        {label}
        <Control value={value} maxLength={max} onChange={(e) => setValue(e.target.value)} />
      </label>
    )
  }
  function choice(
    label: string,
    value: string,
    values: readonly string[],
    change: (v: string) => void,
  ) {
    return (
      <label>
        {label}
        <BuilderSelect aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
          {values.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </BuilderSelect>
      </label>
    )
  }
  return (
    <div className="mt-edit">
      <h2>Edit template</h2>
      <p>
        {row.unpublished
          ? "Changes stay private until you republish."
          : "Updating changes the Marketplace listing and installed template. Existing websites stay unchanged."}
      </p>
      <fieldset disabled={busy}>
        {field("Listing name", draft.name, (v) => update((t) => (t.name = v)), 70)}
        {field("Description", draft.description, (v) => update((t) => (t.description = v)), 500)}
        {draft.canvas || row.hasDraft ? (
          <p>Edit the design in Visual Builder or Agent.</p>
        ) : (
          <>
            <div className="mt-pair">
              {field("Brand", draft.brand, (v) => update((t) => (t.brand = v)), 60)}
              {choice("Typography", draft.font, ["modern", "editorial", "mono"], (v) =>
                update((t) => (t.font = v as MarketTemplate["font"])),
              )}
            </div>
            <div className="mt-actions">
              {(["ink", "paper", "accent"] as const).map((key) => (
                <label key={key}>
                  {key}
                  <input
                    type="color"
                    value={draft[key]}
                    onChange={(e) => update((t) => (t[key] = e.target.value))}
                  />
                </label>
              ))}
            </div>
            {draft.pages.map((page, i) => (
              <details key={page.slug}>
                <summary>
                  {page.title} · {page.sections.length} sections
                </summary>
                {field("Page title", page.title, (v) => update((t) => (t.pages[i].title = v)), 48)}
                {page.sections.map((s, j) => {
                  const change = (fn: (section: typeof s) => void) =>
                    update((t) => fn(t.pages[i].sections[j]))
                  return (
                    <div key={j} className="mt-section">
                      <strong>
                        {j + 1} · {s.layout}
                      </strong>
                      {field(
                        "Eyebrow",
                        s.eyebrow || "",
                        (v) => change((a) => (a.eyebrow = v || undefined)),
                        60,
                      )}
                      {field("Heading", s.title, (v) => change((a) => (a.title = v)), 140)}
                      {field("Body", s.body, (v) => change((a) => (a.body = v)), 1200)}
                      <div className="mt-pair">
                        {choice("Background", s.tone, ["paper", "ink", "accent"], (v) =>
                          change((a) => (a.tone = v as typeof s.tone)),
                        )}
                        {choice("Image", s.image || "None", ["None", ...templateImages], (v) =>
                          change(
                            (a) => (a.image = v === "None" ? undefined : (v as typeof s.image)),
                          ),
                        )}
                      </div>
                      {s.items?.map((item, k) => (
                        <div key={k}>
                          {field(
                            "Card title",
                            item.title,
                            (v) => change((a) => (a.items![k].title = v)),
                            70,
                          )}
                          {field(
                            "Card body",
                            item.body,
                            (v) => change((a) => (a.items![k].body = v)),
                            400,
                          )}
                        </div>
                      ))}
                      {s.button && (
                        <div className="mt-pair">
                          {field(
                            "Button text",
                            s.button.label,
                            (v) => change((a) => (a.button!.label = v)),
                            40,
                          )}
                          {choice(
                            "Destination",
                            s.button.to,
                            draft.pages.map((p) => p.slug),
                            (v) => change((a) => (a.button!.to = v)),
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </details>
            ))}
          </>
        )}
      </fieldset>
      <div className="mt-actions mt-save">
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} onClick={cancel}>
          Cancel
        </button>
        <button disabled={busy} onClick={() => valid(preview)}>
          Preview
        </button>
        <button disabled={busy} className="mt-primary" onClick={() => valid(save)}>
          {row.unpublished ? "Save draft" : "Update template"}
        </button>
      </div>
    </div>
  )
}
