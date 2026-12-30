import {guidePreset,presetsFor} from "./guidePresets"
import {parts} from "./nativeGuide"
import {cardGroups,hasPanels,panelKind} from "./panelLayers"
import {OverlayInspector} from "./OverlayInspector"
import {NotificationAction} from "./NotificationFields"
import {ShadcnInspector} from "./ShadcnInspector"
import {hasItems,hasDescription,variants} from "./shadcnCatalog"
import { WorkspaceSelect } from "./WorkspaceSelect"
import {FontPicker} from "./FontPicker"
import {replacementFor} from "./replaceImage"
import { BuilderSelect } from "./BuilderSelect"
import {ImageStudioButton} from "@/article-editor/ImageStudioButton"
import { BucketButton,saveImageCopy } from "./MediaBucket"
import { articleTags, articleExcerpt } from "./blog"
import { safeURL } from "./model"
import { Amount } from "./StoreFields"
import React, { type ReactNode } from "react"
import { useConfirmation } from "./ActionMenu"
import {
  Download,
  ArrowUpRight,
  LayoutTemplate,
  MousePointer2,
  MousePointerClick,
  Upload,
  Trash2,
  Copy,
  Blocks,
  Unlink,
  Plus,
  Database,
  RotateCcw,
  Columns2,
  Rows2,
} from "lucide-react"
import {
  type Dict,
  type Block,
  type Doc,
  type Library,
  type Device,
  type Patch,
  walk,
  refs,
  effective,
  mergeNodes,
  uid,
  pathOf,
} from "./model"
import {ActiveLink,IconPicker,LayerOptions} from "./SiteLayerControls"
import {allowIndex} from "./siteSeo"
import {isBox} from "./siteLayers"
import StylePanel from "./StylePanel"
import { styleKeys } from "./view"
import { request } from "./useWorkspace"
export function Field({
  label,
  v,
  set,
  options,
  multi,
  placeholder,
  type = "text",
  extra,
}: {
  label: string
  v?: string
  set: (v: string) => void
  options?: string[] | Dict
  multi?: boolean
  placeholder?: string
  type?: string
  extra?: ReactNode
}) {
  return (
    <label className={"ms-field" + (multi ? " vertical" : "")}>
      <span>{label}</span>
      {options ? (
        <BuilderSelect aria-label={label} value={v || ""} onChange={(e) => set(e.target.value)}>
          {Array.isArray(options)
            ? options.map((s) => <option key={s}>{s}</option>)
            : Object.entries(options).map(([k, s]) => (
                <option key={k} value={k}>
                  {s}
                </option>
              ))}
        </BuilderSelect>
      ) : multi ? (
        <textarea
          rows={3}
          value={v || ""}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <input
          type={type}
          title={type === "text" ? v : undefined}
          value={v || ""}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
        />
      )}
      {extra}
    </label>
  )
}
export function choices(docs: Doc[], empty = "None"): Dict {
  return { "": empty, ...Object.fromEntries(docs.map((d) => [d.id, d.title])) }
}
export type Editor = {
  docs: Library
  d: Doc
  update: (fn: (doc: Doc) => void) => void
  open: (id: string) => void
  url: string
  warn: (error: string) => void
}
export function FileButton({
  url,
  choose,
  warn,
  privateFile = false,
}: {
  url: string
  choose: (id: string) => void
  warn: Editor["warn"]
  privateFile?: boolean
}) {
  if (url === "/api/team/try/studio") return null
  if (!privateFile) return <BucketButton url={url} kind="image" choose={([a]) => choose(a.src)} />
  return (
    <label className="ms-upload">
      <Upload />
      Upload private file
      <input
        hidden
        type="file"

        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          const data = new FormData()
          data.append("file", file)
          data.append("private", "yes")
          try {
            const r = await request(url, data)
            choose(r.id)
          } catch (err) {
            warn((err as Error).message)
          }
        }}
      />
    </label>
  )
}
export function Settings({
  docs,
  d,
  update,
  open,
  url,
  warn,
  owner = false,
  writer = false,
  articleStatus,
}: Editor & { owner?: boolean; writer?: boolean; articleStatus?: string }) {
  const { confirmation, confirmAction } = useConfirmation()
  const all = Object.values(docs)
  const set = (k: string, v: string) =>
    update((x) => {
      x.data[k] = v
    })
  const f = (k: string, label: string, options?: Dict | string[], multi = false, type = "text") => (
    <Field key={k} {...{ label, options, multi, type }} v={d.data[k]} set={(v) => set(k, v)} />
  )
  const slugField = pathOf(d, docs) && d.id !== "home" && (
        <Field
          label="Slug"
          v={d.slug}
          set={(v) =>
            update((x) => {
              x.slug = v
            })
          }
        />
      )
  const schema = docs[d.data.collection]
  return (
    <section className={"ms-section ins-settings" + (writer ? " writer-settings" : "")}>
      {confirmation}
      {!writer && (
        <>
          <strong>{d.kind[0].toUpperCase() + d.kind.slice(1)} settings</strong>
          <Field
            label="Title"
            v={d.title}
            set={(v) =>
              update((x) => {
                x.title = v
              })
            }
          />
        </>
      )}
      {!articleStatus && slugField}
      {d.kind === "widget" && (
        <>
          {f("variants", "Variants", { "": "All layers", yes: "One root per variant" })}
          {d.data.variants === "yes" && (
            <small>
              Each top-level layer is a variant. Double-click a layer name to rename it.
            </small>
          )}
        </>
      )}
      {d.kind === "template" &&
        f(
          "sample",
          "Sample",
          choices(all.filter((x) => ["article", "item", "product"].includes(x.kind))),
        )}
      {d.kind === "site" ? (
        <>
          <strong>Colors</strong>
          {Object.entries({ ink: "Text", paper: "Page", accent: "Accent" }).map(([k, label]) => (
            <div className="ms-palette" key={k}>
              {f(k, label)}
              <input
                aria-label={"Pick " + label + " color"}
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(d.data[k]) ? d.data[k] : "#ffffff"}
                onChange={(e) => set(k, e.target.value)}
              />
            </div>
          ))}
          <strong>Typography</strong>
          {Object.entries({ heading: "Headings", font: "Body font" }).map(([k, label]) => (
            <FontPicker key={k} label={label} value={d.data[k]} set={v=>set(k,v)}/>
          ))}
          <details className="ms-site-advanced">
            <summary>Advanced settings</summary>
            <div className="advanced-body">
              <label>
                Redirects
                <textarea
                  rows={3}
                  placeholder="/old-page /new-page"
                  spellCheck={false}
                  value={d.data.redirects || ""}
                  onChange={e => set("redirects", e.target.value)}
                />
                <small>Enter the old and new paths separated by a space, one pair per line.</small>
              </label>
              <div>
                Public API
                <WorkspaceSelect
                  label="Public API"
                  value={d.data.api === "legacy" ? "legacy" : "builder"}
                  options={{builder: "Builder releases", legacy: "Original CMS"}}
                  change={v => set("api", v === "legacy" ? v : "")}
                />
              </div>
              {owner && url !== "/api/team/try/studio" && (
                <a href={url + "?get=archive"} download>
                  <Download size={16} /> Download original site
                </a>
              )}
            </div>
          </details>
        </>
      ) : null}
      {["article", "item", "product"].includes(d.kind) && (
        <>
          {d.kind === "article" ? (
            <div className="post-fields">
              {safeURL(d.data.cover) && (
                <div className="post-cover">
                  <img src={d.data.cover} alt={d.data.coverAlt || ""} />
                  <button onClick={() => set("cover", "")} aria-label="Remove featured image">
                    <Trash2 />
                  </button>
                </div>
              )}
              {safeURL(d.data.cover) && <ImageStudioButton src={d.data.cover} replace={owner?replacementFor(url,d.data.cover):undefined} save={url==="/api/team/try/studio"?undefined:async file=>{
                const {src}=await saveImageCopy(url,file,d.data.coverAlt)
                set("cover",src)
              }}/>}
              {articleStatus && url !== "/api/team/try/studio" ? (
                <details className="cover-url">
                  <summary>Featured image URL</summary>
                  {f("cover", "Featured image")}
                </details>
              ) : f("cover", "Featured image")}
              <BucketButton
                url={url}
                kind="image"
                choose={([a]) =>
                  update((x) => {
                    x.data.cover = a.src
                    x.data.coverAlt = a.alt
                  })
                }
              >
                {articleStatus ? (d.data.cover ? "Replace featured image" : "Set featured image") : undefined}
              </BucketButton>
              {d.data.cover && f("coverAlt", "Alternative text")}
              <Field
                label="Excerpt"
                multi
                v={d.data.excerpt}
                set={(v) => set("excerpt", v)}
                placeholder={articleExcerpt(d) || "Automatically generated from the article"}
              />
              {articleStatus && <div className="post-status"><span>Status</span><strong>{articleStatus}</strong></div>}
              <details open>
                <summary>Post details</summary>
                {articleStatus && slugField}
                {f("author", articleStatus ? "Author" : "Byline")}
                <Field
                  type="date"
                  label="Display date"
                  v={d.data.date?.slice(0, 10)}
                  set={(v) => set("date", v ? v + "T00:00:00.000Z" : "")}
                />
                <label className="post-sticky">
                  <input
                    type="checkbox"
                    checked={d.data.featured === "yes"}
                    onChange={(e) => set("featured", e.target.checked ? "yes" : "")}
                  />
                  Pin to the top of the blog
                </label>
              </details>
              <details open={!articleStatus}>
                <summary>Categories &amp; tags</summary>
                <label className="ms-field">
                  <span>Category</span>
                  <input
                    value={d.data.category || ""}
                    list="existing-categories"
                    onChange={(e) => set("category", e.target.value)}
                  />
                </label>
                <datalist id="existing-categories">
                  {[
                    ...new Set(
                      all
                        .filter((r) => r.kind === "article")
                        .map((r) => r.data.category)
                        .filter(Boolean),
                    ),
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </datalist>
                <Field
                  label="Tags"
                  v={d.data.tags}
                  set={(v) => set("tags", v)}
                  placeholder="Travel, Culture, Food"
                />
                <div className="post-tags">
                  {articleTags(d.data.tags).map((tag) => (
                    <button
                      key={tag}
                      onClick={() =>
                        set(
                          "tags",
                          articleTags(d.data.tags)
                            .filter((t) => t !== tag)
                            .join(", "),
                        )
                      }
                      aria-label={"Remove tag " + tag}
                    >
                      {tag} ×
                    </button>
                  ))}
                </div>
              </details>
            </div>
          ) : (
            <>
              {f("cover", "Cover")}
              <FileButton {...{ url, warn }} choose={(v) => set("cover", v)} />
              {f("category", "Category")}
              {d.kind !== "product" && f("author", "Byline")}
              {f("excerpt", "Excerpt", undefined, true)}
            </>
          )}
          {f(
            "template",
            "Template",
            choices(
              all.filter((x) => x.kind === "template"),
              "Independent",
            ),
          )}
          {d.data.template && docs[d.data.template] && (
            <div className="ins-actions ins-linked">
              <button onClick={() => open(d.data.template)}>
                <LayoutTemplate />
                Edit shared template
                <ArrowUpRight />
              </button>
              <button
                disabled={!Object.keys(d.overrides).length}
                title={
                  Object.keys(d.overrides).length
                    ? "Restore the shared template"
                    : "No local overrides"
                }
                onClick={() =>
                  confirmAction({
                    title: "Reset overrides?",
                    description:
                      "This restores the shared layout and removes your local layout changes. The content stays in this " +
                      d.kind +
                      ".",
                    label: "Reset overrides",
                    onConfirm: () =>
                      update((x) => {
                        x.overrides = {}
                      }),
                  })
                }
              >
                <RotateCcw /> Reset overrides
              </button>
              <button
                onClick={() =>
                  confirmAction({
                    title: "Detach layout?",
                    description:
                      "Keep a local copy of this design. Future changes to the shared template will no longer apply here.",
                    label: "Detach layout",
                    onConfirm: () =>
                      update((x) => {
                        const body = x.nodes
                        function replace(nodes: Block[]): Block[] {
                          return nodes.flatMap((n) =>
                            n.type === "Body" ? body : [{ ...n, children: replace(n.children) }],
                          )
                        }
                        x.nodes = replace(mergeNodes(docs[x.data.template].nodes, x.overrides))
                        x.overrides = {}
                        delete x.data.template
                      }),
                  })
                }
              >
                <Unlink />
                Detach layout
              </button>
            </div>
          )}
        </>
      )}
      {schema?.fields.map((a) =>
        f(
          a.id,
          a.name,
          a.type === "relation"
            ? choices(all.filter((it) => it.data.collection === a.target))
            : a.type === "boolean"
              ? ["", "yes", "no"]
              : undefined,
          a.type === "richtext",
          ["number", "date"].includes(a.type) ? a.type : "text",
        ),
      )}
      {d.kind === "product" && (
        <>
          <Amount
            key={d.id}
            label={"Price · " + (docs.site.data.currency || "EUR")}
            cents={d.data.price}
            change={(v) => set("price", v)}
          />
          {f("variants", "Variants · one per line", undefined, true)}
          {f("digital", "Delivery", { no: "Physical product", yes: "Digital download" })}
          {d.data.digital === "yes" && (
            <>
              <small>{d.data.file ? "File attached" : "File required"}</small>
              <FileButton privateFile {...{ url, warn }} choose={(v) => set("file", v)} />
            </>
          )}
        </>
      )}
      {["collection", "page"].includes(d.kind) && d.id !== "home" && (
        <>
          {f("nav", "Show in menu", { "": "No", yes: "Yes", no: "No" })}
          {f("order", "Order", undefined, false, "number")}
          {f(
            "parent",
            "Parent",
            choices(
              all.filter(
                (x) => x.data.nav === "yes" && x.id !== d.id && x.id !== "home" && !x.data.parent,
              ),
            ),
          )}
        </>
      )}
      {d.kind === "collection" && (
        <>
          {f(
            "detail",
            "New records",
            choices(
              all.filter((x) => x.kind === "template"),
              "Independent",
            ),
          )}
          <strong>Fields</strong>
          {d.fields.map((a, i) => (
            <div key={a.id}>
              <Field label="Name" v={a.name} set={(v) => update((x) => (x.fields[i].name = v))} />
              <Field
                label="Type"
                v={a.type}
                options={["text", "number", "date", "boolean", "richtext", "image", "relation"]}
                set={(v) => update((x) => (x.fields[i].type = v))}
              />
              {a.type === "relation" && (
                <Field
                  label="Target"
                  v={a.target}
                  options={choices(all.filter((x) => x.kind === "collection"))}
                  set={(v) => update((x) => (x.fields[i].target = v))}
                />
              )}
              <label>
                <input
                  type="checkbox"
                  checked={!!a.required}
                  onChange={(e) => update((x) => (x.fields[i].required = e.target.checked))}
                />{" "}
                Required
              </label>
              <button
                className="ins-button ins-delete"
                onClick={() => {
                  const used = all.filter((x) =>
                    walk(x.nodes).some(
                      (n) =>
                        Object.values(n.bind).some((b) => b.split(".").includes(a.id)) ||
                        n.p.filter === a.id,
                    ),
                  )
                  if (used.length) return warn("Used in " + used.map((x) => x.title).join(", "))
                  confirmAction({
                    title: "Remove “" + a.name + "”?",
                    description: "This field will no longer appear in this collection’s forms.",
                    label: "Remove field",
                    onConfirm: () => update((x) => x.fields.splice(i, 1)),
                  })
                }}
              >
                <Trash2 /> Remove field
              </button>
            </div>
          ))}
          <button
            className="ins-button"
            onClick={() =>
              update((x) => x.fields.push({ id: uid(), name: "New field", type: "text" }))
            }
          >
            <Plus />
            Add field
          </button>
        </>
      )}
      {pathOf(d, docs) && (
        <details className="ins-seo">
          <summary>Search & social</summary>
          {f("seo", "Page title")}
          {f("description", "Description", undefined, true)}
          {f("canonical","Canonical page",Object.fromEntries([["","Self (automatic)"],...all.map(x=>pathOf(x,docs)).filter(Boolean).map(path=>[path,path])]))}
          {f("socialTitle","Share title")}
          {f("socialDescription","Share description",undefined,true)}
          {f("social", "Share image")}
          <label className="post-sticky"><input type="checkbox" checked={d.data.nofollow!=="yes"} onChange={e=>set("nofollow",e.target.checked?"":"yes")}/>Follow page links</label>
          <label className="post-sticky"><input type="checkbox" disabled={!allowIndex(d)||!!d.data.canonical&&d.data.canonical!==pathOf(d,docs)} checked={d.data.sitemap!=="no"&&allowIndex(d)&&(!d.data.canonical||d.data.canonical===pathOf(d,docs))} onChange={e=>set("sitemap",e.target.checked?"":"no")}/>Include in sitemap</label>
          <label className="post-sticky">
            <input
              type="checkbox"
              checked={allowIndex(d)}
              onChange={(e) => set("noindex", e.target.checked ? "no" : "yes")}
            />
            Allow search indexing
          </label>
        </details>
      )}
      {["widget", "template", "collection"].includes(d.kind) && (
        <>
          <strong>Used in</strong>
          {all
            .filter((x) => refs(x).includes(d.id))
            .map((x) => (
              <button className="ins-button" key={x.id} onClick={() => open(x.id)}>
                {x.title} <ArrowUpRight />
              </button>
            ))}
        </>
      )}
    </section>
  )
}
export type InspectorProps = Editor & {
  addPanel:(id:string)=>void
  upgradePanels:(id:string)=>void
  editPanel:(id:string)=>void
  contentTab?: boolean
  noticeVersion?: number
  n: Block
  device: Device
  patch: (p: Patch) => void
  actions: boolean
  widget: () => void
  detach: () => void
  remove: () => void
  duplicate: () => void
  editable: boolean
  selectionCount: number
}
const groups: Record<string, string[]> = {
  Layout: [
    "display",
    "position",
    "left",
    "top",
    "width",
    "height",
    "gridTemplateColumns",
    "flexDirection",
    "gap",
    "padding",
    "margin",
  ],
  Appearance: ["background", "color", "border", "borderRadius", "boxShadow", "opacity"],
  Typography: [
    "fontFamily",
    "fontSize",
    "fontWeight",
    "lineHeight",
    "letterSpacing",
    "textAlign",
    "textTransform",
    "textDecoration",
  ],
}
const options: Record<string, string[]> = {
  display: ["", "flex", "grid", "block", "inline-block", "none"],
  position: ["", "relative", "absolute", "sticky", "fixed"],
  flexDirection: ["", "column", "row", "column-reverse", "row-reverse"],
  textAlign: ["", "left", "center", "right", "justify"],
  objectFit: ["", "cover", "contain", "fill"],
  overflow: ["", "hidden", "auto", "visible"],
  visibility: ["", "visible", "hidden"],
}
import {TrackingField} from "./TrackingField"

export function Inspector({
  addPanel,upgradePanels,editPanel,update,
  n,
  d,
  docs,
  device,
  patch,
  actions,
  contentTab,
  noticeVersion,
  widget,
  detach,
  duplicate,
  editable: canEditLayer,
  selectionCount,
  remove,
  open,
  warn,
  url,
}: InspectorProps) {
  const all = Object.values(docs),
    p = n.p,
    style = effective(n, device)
  const fields = Object.fromEntries(
    all.flatMap((x) =>
      x.fields.flatMap((f) => [
        [f.id, x.title + " · " + f.name],
        ...(f.type === "relation"
          ? [
              [f.id + ".title", f.name + " title"],
              [f.id + ".url", f.name + " URL"],
            ]
          : []),
      ]),
    ),
  )
  const sources: Dict = {
    "": "Unbound",
    title: "Title",
    cover: "Image",
    url: "Link",
    formattedPrice: "Product price",
    category: "Category",
    excerpt: "Excerpt",
    author: "Author",
    postMeta: "Byline, date and reading time",
    tags: "Tags",
    coverAlt: "Cover alt text",
    date: "Date",
    ...fields,
  }
  const prop = (k: string, label: string, opts?: Dict | string[], multi = false) => (
    <Field
      key={k}
      label={label}
      v={p[k]}
      options={opts}
      multi={multi}
      set={(v) => patch({ p: { [k]: v } })}
    />
  )
  const compatible = (k: string, key: string) => {
    if (!key) return true
    const type = all.flatMap((x) => x.fields).find((f) => f.id === key)?.type
    if (k === "src") return key === "cover" || type === "image"
    if (k === "href") return key === "url" || key.endsWith(".url") || type === "text"
    return type !== "image"
  }
  const binding = (k: string, label: string) => (
    <label key={k} className="ms-field ms-bind">
      <span>
        <Database size={12} /> {label}
      </span>
      <BuilderSelect aria-label={label} value={n.bind[k] || ""} onChange={(e) => patch({ bind: { [k]: e.target.value } })}>
        {Object.entries(sources)
          .filter(([key]) => compatible(k, key))
          .map(([key, v]) => (
            <option value={key} key={key}>
              {v}
            </option>
          ))}
      </BuilderSelect>
    </label>
  )
  const widgetDoc = docs[p.widget]
  const editable = [
    ...Object.keys(p).filter((k) => ["text", "alt", "src", "href"].includes(k)),
    ...Object.keys(n.bind),
  ]
  if (isBox(n)||["Image", "Text", "Heading", "Button"].includes(n.type)) editable.push("href")
  const setStyle = (k: string, v: string) => patch({ styles: { [device]: { [k]: v } } })
  const display =
    style.display ||
    (n.type === "Grid" ? "grid" : ["Stack", "Section"].includes(n.type) ? "flex" : "block")
  const position = style.position || "relative"
  const visible = (k: string) => {
    if (k === "flexDirection") return display === "flex"
    if (k === "gridTemplateColumns") return display === "grid"
    if (k === "gap") return display === "grid" || display === "flex"
    if (k === "left" || k === "top") return position !== "relative" || !!style[k]
    return true
  }
  const defaults: Dict = {
    display,
    position,
    flexDirection: "column",
    objectFit: "cover",
    visibility: "visible",
    textAlign: "left",
    overflow: "visible",
  }
  const labels: Dict = {
    gridTemplateColumns: "Columns",
    flexDirection: "Direction",
    background: "Fill",
    borderRadius: "Radius",
    boxShadow: "Shadow",
  }
  const control = (k: string) => (
    <Field
      key={k}
      label={
        labels[k] ||
        k.replace(/[A-Z]/g, (s) => " " + s.toLowerCase()).replace(/^./, (s) => s.toUpperCase())
      }
      v={style[k] || defaults[k]}
      options={options[k]}
      placeholder={k === "width" ? "Fill container" : k === "height" ? "Fit content" : "Auto"}
      set={(v) => setStyle(k, v)}
      extra={
        <>
          {["color", "background"].includes(k) && (
            <input
              aria-label={k + " color"}
              type="color"
              value={/^#[0-9a-f]{6}$/i.test(style[k]) ? style[k] : "#ffffff"}
              onChange={(e) => setStyle(k, e.target.value)}
            />
          )}
          {n.styles[device]?.[k] !== undefined && (
            <button
              title={"Reset " + k}
              onClick={(e) => {
                e.preventDefault()
                setStyle(k, "")
              }}
            >
              <RotateCcw size={11} />
            </button>
          )}
        </>
      }
    />
  )
  const tracking = (n.type==="Button" || n.type==="Form") && (
    <TrackingField value={p.trackingId} form={n.type==="Form"} set={trackingId=>patch({p:{trackingId}})}/>
  )
  if (actions)
    return (
      <section className="ms-section">
        <strong>Interaction</strong>
        <div className="ms-field">
          <span>When</span>
          <div className="ms-trigger-switch" role="group" aria-label="Interaction trigger">
            {(["Click", "Hover"] as const).map((trigger) => {
              const selected = (p.trigger === "Hover" ? "Hover" : "Click") === trigger
              const Icon = trigger === "Click" ? MousePointerClick : MousePointer2
              return (
                <button
                  key={trigger}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (!selected) patch({ p: { trigger } })
                  }}
                >
                  <Icon size={13} aria-hidden="true" />
                  {trigger}
                </button>
              )
            })}
          </div>
        </div>
        {prop("action", "Action", { "": "None", Toggle: "Show or hide", Navigate: "Go to link", Next: "Next slide", Open: "Open popup" })}
        {p.action === "Navigate" && prop("href", "Target URL")}
        {tracking}
        {prop("when", "Show if", sources)}
        {control("transition")}
        <small>
          {p.action === "Toggle" ? "The first child stays visible. The others show or hide together."
            : p.action === "Next" ? "Moves to the next slide in a slider."
            : p.action === "Open" ? "Opens a popup. Test it in Preview."
            : p.action === "Navigate" ? "Use a path like /shop or a full https:// address."
            : "Choose what happens when someone clicks or hovers over this layer."}
        </small>
      </section>
    )
  return (
    <>
      {!contentTab && <>
        <div className="ins-context"><strong title={n.name}>{n.name}</strong><span>{device}</span></div>
        {tracking && <section className="ms-section"><strong>Analytics</strong>{tracking}</section>}
        <details key={n.id} open={["Text","Heading","Button"].includes(n.type)} className="ms-section ins-type">
          <summary>Typography</summary>
          <FontPicker value={style.fontFamily} set={v=>setStyle("fontFamily",v)}/>
          {groups.Typography.slice(1).map(control)}
        </details>
        <LayerOptions {...{n,patch,docs,d}}/>
        <StylePanel {...{ n, device, patch }} />
      </>}
      {contentTab && <>
      <section className="ms-section">
        <strong className="ins-layer-name">{n.name}</strong>
        {tracking}
        {n.type==="Button"&&<NotificationAction label="on click" message="Notification" tone="normal" raw={p.clickNotice} save={clickNotice=>patch({p:{clickNotice}})}/>}
        {n.type==="Form"&&<>
          <NotificationAction label="on success" message={p.success||"Message received."} tone="success" raw={p.successNotice} save={successNotice=>patch({p:{successNotice}})}/>
          <NotificationAction label="on error" message={p.failure||"Could not send. Please try again."} tone="error" raw={p.errorNotice} save={errorNotice=>patch({p:{errorNotice}})}/>
        </>}
        {n.type === "Component" && (p.component?.startsWith("shadcn/") ? (()=>{
          const key=p.component.slice(7)
          const details=["accordion","tabs","table","chart"].includes(key)
          return <>
            <small>shadcn/ui</small>
            <OverlayInspector key={n.id} block={n} page={d} docs={docs} save={triggerLayer=>patch({p:{triggerLayer}})}/>
            {!(key==="card"&&hasPanels(n))&&!["spinner","skeleton","separator","calendar"].includes(key) && prop("label","Label")}
            {key==="alert-dialog"&&<>{prop("cancelText","Cancel label")}{prop("confirmText","Confirm label")}</>}
            {key==="drawer"&&prop("closeText","Close label")}
            {panelKind(n)&&canEditLayer&&<div className="sc-options"><div className="sc-config">
              <strong>Canvas content</strong>
              {hasPanels(n)&&key==="card"?cardGroups(n).map(({slot,layers})=>{
                const section=layers.find(item=>item.type==="Stack")
                return section ? <button type="button" className="ins-button" key={slot} onClick={()=>editPanel(section.id)}>Edit {slot}</button>
                  : <small key={slot}>Restore {slot} on the canvas</small>
              }):hasPanels(n)?<>
                {n.children.map((item,i)=><div key={item.id} style={{display:"flex",gap:4}}>
                  <input aria-label={panelKind(n)+" "+(i+1)+" name"} value={item.name} onChange={e=>{
                    const name=e.target.value
                    update(page=>{
                      const layer=walk(page.nodes).find(b=>b.id===item.id)
                      if(layer)layer.name=name
                    })
                  }}/>
                  <button type="button" className="ins-button" onClick={()=>editPanel(item.id)}>Edit</button>
                </div>)}
                <button type="button" className="ins-button" onClick={()=>addPanel(n.id)}>+ {panelKind(n)}</button>
                <small>Reorder, duplicate or remove items in Layers.</small>
              </>:<button type="button" className="ins-button" onClick={()=>upgradePanels(n.id)}>Convert to editable layers</button>}
            </div></div>}
            {!hasPanels(n) && hasDescription(key) && prop("description","Description",undefined,true)}
            {!hasPanels(n) && hasItems(key) && <>
              {prop("items","Items",undefined,true)}
              <small>One per line{details ? " · Title | "+(key==="chart"?"Number":"Content") : ["navigation-menu","pagination","breadcrumb","dropdown-menu","context-menu","command","button-group","menubar","sidebar"].includes(key)?" · Label | URL":""}</small>
            </>}
            {["button","badge"].includes(key)&&prop("variant","Variant",variants)}
            {key==="button"&&<>{prop("size","Size",["sm","default","lg"])}{prop("link","Destination URL")}</>}
            {key==="avatar"&&prop("src","Image URL")}
            {["slider","progress"].includes(key)&&prop("amount","Value")}
            {["toggle","switch","checkbox"].includes(key)&&prop("checked","Initially checked",["yes","no"])}
            <ShadcnInspector key={n.id+key+noticeVersion} openNotice={!!noticeVersion} p={hasPanels(n)?{...p,items:n.children.map(item=>item.name).join("\n")}:p} save={uiConfig=>patch({p:{uiConfig}})}/>
          </>
        })() : Object.hasOwn(parts,p.component) ? (
          <>
            {!!presetsFor(p.component).length && <fieldset className="guide-presets">
              <legend>Template</legend>
              {presetsFor(p.component).map(name=><button type="button" key={name}
                data-preview={name} data-search={p.component==="GuideSearch"||undefined}
                aria-pressed={guidePreset(p.component,p.guidePreset)===name}
                onClick={()=>patch({p:{guidePreset:name}})}>
                <span aria-hidden="true"><i/><i/><i/></span>{name}
              </button>)}
            </fieldset>}
            {prop("label","Label")}
            {p.component==="GuideSearch" && <>{prop("emptyLabel","No results")}{prop("excerpts","Descriptions",["Show","Hide"])}{prop("shortcut","Shortcut",["Show","Hide"])}</>}
            {p.component==="GuideSearch" && prop("placeholder","Search prompt")}
            {p.component==="GuideNavigation" && <>{prop("badges","HTTP badges",["Show","Hide"])}{prop("reference","API group")}{prop("resources","Resources group")}</>}
            {["GuideContents","GuideNavigation"].includes(p.component) && prop("density","Spacing",["Default","Tight","Airy"])}
            {p.component==="GuideContents" && prop("limit","Section limit")}
            {p.component==="GuidePlayground" && <>{prop("versionApi","Default API",["v1","v2"])}<small>Read-only requests in preview and on the published site.</small></>}
          </>
        ) : p.component === "DocumentationCode" && p.version === "1" ? (
          <>
            {prop("label", "Code title")}
            {prop("code", "Code", undefined, true)}
            {prop("label2","Second tab")}
            {prop("code2","Second sample",undefined,true)}
            {prop("label3","Third tab")}
            {prop("code3","Third sample",undefined,true)}
            <small>API_ORIGIN and YOUR_SITE_ID follow the current project.</small>
          </>
        ) : (
          <>
            {prop("component", "React name")}
            {prop("version", "Version")}
            {prop("properties", "Props (JSON)", undefined, true)}
          </>
        ))}
        {d.data.template && walk(docs[d.data.template]?.nodes || []).some(a => a.id === n.id) && (
          <small>Override for this {d.kind}</small>
        )}
        {n.type === "Widget" && (
          <>
            {prop(
              "widget",
              "Source",
              choices(all.filter((x) => x.kind === "widget" && x.id !== d.id)),
            )}
            {widgetDoc && (
              <>
                {widgetDoc.data.variants === "yes" &&
                  prop("variant", "Variant", {
                    "": "Default",
                    ...Object.fromEntries(widgetDoc.nodes.map((x) => [x.id, x.name])),
                  })}
                <button className="ins-button" onClick={() => open(widgetDoc.id)}>
                  <Blocks />
                  Edit main widget <ArrowUpRight />
                </button>
                {walk(widgetDoc.nodes)
                  .filter((x) => x.p.expose)
                  .map((x) => (
                    <React.Fragment key={x.id}>
                      {prop(x.id, x.p.expose)}
                      {binding(x.id, "Bind")}
                    </React.Fragment>
                  ))}
                <button
                  className="ins-button"
                  onClick={() =>
                    patch({ p: Object.fromEntries(walk(widgetDoc.nodes).map((x) => [x.id, ""])) })
                  }
                >
                  <RotateCcw /> Reset values
                </button>
                <button className="ins-button" onClick={detach}>
                  <Unlink />
                  Detach widget
                </button>
              </>
            )}
          </>
        )}
        {[...new Set(editable)]
          .filter((k) => k !== "html" && k !== "href")
          .map((k) => prop(k, k === "text" ? "Content" : k, undefined, k === "text"))}
        {n.type==="Image"&&p.icon&&<IconPicker {...{n,patch}}/>}
        {!p.icon&&(["Image","Audio","Video"].includes(n.type)) && <div className="ins-media">
          {safeURL(p.src) && (n.type==="Image"?<img src={p.src} alt={p.alt||""}/>:n.type==="Audio"?<audio controls preload="none" src={p.src}/>:<video controls preload="metadata" src={p.src}/>)}
          <BucketButton url={url} kind={n.type==="Image"?"image":n.type==="Audio"?"audio":"video"} choose={([asset])=>patch({p:{src:asset.src}})}>Choose media</BucketButton>
          {n.type==="Image" && <details><summary>Photo library</summary><div>
            {["lake","camp","peak","face","runner","room","pizza","dinner","pool","headphones","cream","neon"].map(name=>{
              const src="/images/templates/"+name+".webp"
              return <button type="button" key={name} aria-pressed={p.src===src} onClick={()=>patch({p:{src}})}><img loading="lazy" src={src} alt={name}/></button>
            })}
          </div></details>}
        </div>}
        {n.type === "Heading" && prop("level", "Level", ["1", "2", "3", "4", "5", "6"])}
        {editable.includes("href") && (
          <>
            {prop("href", "URL")}
            {prop("link", "Page link", choices(all.filter((x) => pathOf(x, docs))))}
            {(p.link||p.href)&&<>{prop("label","Accessible label")}<ActiveLink {...{n,patch}}/></>}
          </>
        )}
        {n.type === "Buy" && (
          <>
            {prop(
              "record",
              "Product",
              choices(
                all.filter((x) => x.kind === "product"),
                "Current product",
              ),
            )}
            {prop("label", "Button label")}
            {prop("priceDisplay", "Show price", { "": "Yes", hide: "No" })}
          </>
        )}
        {n.type === "Collection" && (
          <>
            {prop("source", "Source", {
              article: "Articles",
              product: "Products",
              page: "Pages",
              ...Object.fromEntries(
                all.filter((x) => x.kind === "collection").map((x) => [x.id, x.title]),
              ),
            })}
            {prop("limit", "Per page")}
            {prop("sort", "Order", ["Title", "Newest"])}
            {prop("search", "Search", ["yes", "no"])}
            {prop("filter", "Filter", sources)}
            {prop("equals", "Equals")}
            {prop("empty", "Empty text")}
          </>
        )}
        {d.kind === "widget" && prop("expose", "Expose as")}
        {d.data.apiDocs==="yes"&&n.type==="Section"&&<>
          {prop("docGroup","Navigation group")}
          {prop("docMethod","Endpoint badge",["","GET","POST","PATCH","DELETE"])}
          <small>Use a unique anchor and a Heading for the searchable navigation.</small>
        </>}
        {prop("anchor", "Anchor ID")}
      </section>
      {!!editable.length && (
        <details key={n.id + "-bindings"} className="ms-section ins-bindings"
          open={!!p.record || Object.values(n.bind).some(Boolean)}>
          <summary>Connect to CMS</summary>
          <small>Choose a field to show its value from each record.</small>
          {prop(
            "record",
            "Record",
            choices(
              all.filter((x) => ["item", "article", "product"].includes(x.kind)),
              "Current item",
            ),
          )}
          {[...new Set(editable)].map(k => binding(k,
            ({ text: "Text", src: "Image", alt: "Alt text", href: "Link" } as Dict)[k] || k))}
        </details>
      )}
      </>}
      {!contentTab &&
        Object.entries({
          "Layout CSS":groups.Layout,
          "Appearance CSS":groups.Appearance,
          Advanced: styleKeys.filter((k) => !Object.values(groups).flat().includes(k)),
        }).map(([name, keys]) => (
          <details open={false} key={name} className="ms-section">
            <summary>{name}</summary>
            {name === "Layout CSS" && display === "grid" && (
              <div className="ms-switch">
                <button
                  className={style.gridTemplateColumns === "1fr 1fr" ? "active" : ""}
                  onClick={() => setStyle("gridTemplateColumns", "1fr 1fr")}
                >
                  <Columns2 />
                  Split
                </button>
                <button
                  className={style.gridTemplateColumns === "1fr" ? "active" : ""}
                  onClick={() => setStyle("gridTemplateColumns", "1fr")}
                >
                  <Rows2 />
                  Stacked
                </button>
              </div>
            )}
            {keys.filter(visible).map(control)}
          </details>
        ))}
      <section className="ms-section ins-layer">
        <strong>Layer actions</strong>
        <div className="ins-actions">
          {canEditLayer ? (
            <>
              <button onClick={widget} title="Shift-click sibling layers to group them">
                <Blocks />
                Create widget{selectionCount > 1 ? " (" + selectionCount + ")" : ""}
              </button>
              <button onClick={duplicate}>
                <Copy />
                {selectionCount > 1 ? "Duplicate " + selectionCount + " layers" : "Duplicate layer"}
              </button>
              <button className="ins-delete" onClick={remove}>
                <Trash2 />
                {selectionCount > 1 ? "Delete " + selectionCount + " layers" : "Delete layer"}
              </button>
            </>
          ) : (
            d.data.template && (
              <button onClick={() => open(d.data.template)}>
                <LayoutTemplate />
                Edit shared template
                <ArrowUpRight />
              </button>
            )
          )}
        </div>
      </section>
    </>
  )
}
