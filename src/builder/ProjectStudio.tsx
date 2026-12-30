import {FormDesigner,FormStage} from "./FormDesigner"

import {Ui,useText,usePreferences} from "@/builder/Preferences"
import { StudioNotice } from "./StudioNotice"
import { toast } from "sonner"
import { WorkspaceSelect } from "@/builder/WorkspaceSelect"
import React, { useState, useEffect } from "react"
import {
  ChevronRight,
  ArrowRight,
  Link2,
  Package,
  Blocks,
  LayoutTemplate,
  PenLine,
  FileText,
  LockKeyhole,
  Search,
  Plus,
  X,
  Settings2,
  Database,
  Files,
  Newspaper,
  ArrowUpRight,
  Download,
  Mail,
  MessagesSquare,
  ClipboardList,
  Copy,
  Trash2,
} from "lucide-react"
import {
  type Doc,
  type Library,
  type Workspace,
  type Kind,
  walk,
  find,
  layout,
  pathOf,
  slugify,
} from "./model"
import { studios, type StudioName, studioPath } from "./studios"
import {StudioGuide} from "./BuilderTour"
import {CircleHelp} from "lucide-react"
import { BucketButton } from "./MediaBucket"
import { articleIndex } from "./blog"
import { ensureBlog, storePages, newDoc, makeBlock } from "./starters"
import { Settings, Field, choices } from "./controls"
import { Merchant } from "./Merchant"
import { Sheet } from "./view"
import { useSearchParams } from "next/navigation"
import { changeView } from "./navigation"
import { WorkspaceFrame, type WorkspaceAccount } from "./WorkspaceFrame"
import { request } from "./useWorkspace"
import { ActionMenu } from "./ActionMenu"
import { ContentTable } from "./ContentTable"
import { useDocumentActions } from "./useDocumentActions"
import { duplicateDocument } from "./documentActions"
import "./project-studio.css"
import { StudioDialog } from "./StudioDialog"

const formTemplates = [
  {
    name: "Contact",
    icon: Mail,
    description: "Collect messages and reply by email.",
    fields: {
      text: "Send message",
      messageLabel: "Message",
      extra: "",
      success: "Message received.",
    },
  },
  {
    name: "Quote request",
    icon: ClipboardList,
    description: "Ask about a project, its scope and budget.",
    fields: {
      text: "Request a quote",
      messageLabel: "Tell us about your project",
      extra: "Estimated budget",
      success: "Your quote request has been sent.",
    },
  },
  {
    name: "Support request",
    icon: MessagesSquare,
    description: "Collect issue details and a reference number.",
    fields: {
      text: "Send request",
      messageLabel: "How can we help?",
      extra: "Order or booking reference",
      success: "Your request has been received.",
    },
  },
]
type Props = {
  account: WorkspaceAccount
  title: string
  beforeLeave: () => Promise<boolean>
  studio: StudioName
  initialPanel?: string
  importContent: () => void
  busy: boolean
  siteId: string
  w: Workspace
  docs: Library
  change: (fn: (docs: Library) => void) => void
  warn: (s: string) => void
  open: (id: string, created?: Doc) => void
  openAgent?: (id: string) => void
  release: (id: string) => void
  status: string
  owner: boolean
  save: () => Promise<void>
}
export default function ProjectStudio({
  account,
  title: siteTitle,
  beforeLeave,
  studio,
  initialPanel,
  importContent,
  busy,
  siteId,
  w,
  docs,
  change,
  warn,
  open,
  openAgent,
  release,
  status,
  owner,
  save,
}: Props) {
  const { confirmation, deleteDocument } = useDocumentActions(docs, w, change)
  const t=useText()
  const {dark}=usePreferences()
  const rows = Object.values(docs)
  const collections = rows.filter((x) => x.kind === "collection")
  const query = useSearchParams()
  const blog = articleIndex(docs)
  const cms = studio === "cms" || studio === "articles"
  const collection = collections.find(c => c.id === initialPanel)
  const collectionIndex = cms && initialPanel === "Collections"
  const source = initialPanel === "Pages" ? "$pages" : collection?.id || "$articles"
  const q = query.get("q") || ""
  const state = query.get("status") || "all"
  const chosen = query.get("edit") || ""
  const form = query.get("form") || ""
  const select = (edit: string) => changeView({ edit }, true)
  const tab = (panel: string) => {
    add(undefined)
    changeView({ panel, edit: "", q: "", status: "", page: "" })
  }
  function duplicate(d: Doc) {
    const next = duplicateDocument(d, docs)
    change((library) => {
      library[next.id] = next
    })
    toast.success("Duplicated", { description: next.title })
    changeView({ edit: next.id, status: "", q: "", page: "" }, true)
  }
  function remove(d: Doc) {
    deleteDocument(d, () => {
      setRemoved(d)
      if (d.kind === "collection") tab("Collections")
      else if (chosen === d.id) select("")
    })
  }
  const [removed, setRemoved] = useState<Doc>()
  const [key, previewKey] = useState("")
  const [price, setPrice] = useState("")
  const [preset, setPreset] = useState(0)
  const [delivery, setDelivery] = useState("no")
  const [customSlug, setCustomSlug] = useState<string>()
  const defaultTemplate = docs.articleTemplate ? "articleTemplate" : ""
  const [template, setTemplate] = useState(defaultTemplate)
  const [name, title] = useState(""),
    [formKind, add] = useState<Kind>()
  const createKind = query.get("create")
  useEffect(() => {
    if (!cms || !createKind) return
    if (createKind === "page" || createKind === "article" || createKind === "collection")
      add(createKind)
    changeView({ create: "" }, true)
  }, [cms, createKind])
  useEffect(() => {
    if (formKind) document.querySelector<HTMLInputElement>(".ps .ms-dialog input")?.focus()
    else {
      setCustomSlug(undefined)
      setTemplate(defaultTemplate)
      title("")
      setPrice("")
      setDelivery("no")
    }
  }, [formKind, defaultTemplate])
  const kind: Kind = collectionIndex ? "collection" :
    studio === "forms" || studio === "widgets"
      ? "widget"
      : studio === "store"
        ? "product"
        : studio === "theme"
          ? "template"
          : cms && source !== "$articles"
            ? source === "$pages"
              ? "page"
              : "item"
            : "article"
  const group = kind === "item" ? docs[source] : undefined
  const url = "/api/team/" + siteId + "/studio"
  const editor = (d: Doc) => ({
    d,
    docs,
    url,
    open,
    warn,
    update: (fn: (doc: Doc) => void) => change((next) => fn(next[d.id])),
  })
  const forms = rows.flatMap((d) =>
    walk(d.nodes)
      .filter((b) => b.type === "Form")
      .map((b) => ({ d, b })),
  )
  const activeForm = forms.find((f) => f.b.id === form) || forms[0]
  const item = rows.find(
    (x) =>
      x.id === chosen &&
      ((x.kind === kind && (kind !== "item" || x.data.collection === source)) || x === group),
  )
  const selected = studio === "design" ? docs.site : studio === "forms" ? activeForm?.d : item
  const inspector = !!selected && studio !== "developers"
  const settingsLabel = studio === "forms" ? "Form settings" : studio === "design" ? "Design settings" : ""
  const showSheet = inspector && (!settingsLabel || chosen === selected?.id)
  const sheetRef = React.useRef<HTMLDialogElement>(null)
  React.useLayoutEffect(() => {
    const sheet = sheetRef.current
    if (!showSheet || !sheet) return
    sheet.showModal()
    return () => sheet.close()
  }, [showSheet, selected?.id])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (
        e.key !== "Escape" ||
        document.querySelector(
          "dialog[open],.ms-dialog[role=dialog],.ws-pop[open],.act-menu:popover-open",
        )
      )
        return
      if (formKind) add(undefined)
      else if (chosen) select("")
    }
    window.addEventListener("keydown", escape)
    return () => window.removeEventListener("keydown", escape)
  }, [formKind, chosen])
  const entity = studio === "forms" ? "form" : formKind
  const isArticle = entity === "article"
  const icons: Record<string, typeof FileText> = {
    form: ClipboardList,
    article: PenLine,
    collection: Database,
    product: Package,
    template: LayoutTemplate,
    widget: Blocks,
  }
  const slug = slugify(customSlug ?? name)
  const taken = isArticle && rows.some((d) => pathOf(d, docs) === "/article/" + slug)
  const invalid = !name.trim() || (isArticle && (!slug || taken))
  function create(k: Kind) {
    if (invalid) return
    const d = newDoc(k, name.trim(), k === "item" ? source : "")
    if (k === "article") {
      d.slug = slug
      d.data.template = template
    }
    if (k === "product") {
      if (!(Number(price) > 0)) return
      d.data.price = String(Math.round(Number(price) * 100))
      d.data.digital = delivery
      setPrice("")
      setDelivery("no")
    }
    if (k === "item" && group?.data.detail) {
      d.data.template = group.data.detail
      d.nodes = []
    }
    if (studio === "forms") {
      d.nodes = [makeBlock("Form")]
      d.nodes[0].name = d.title
      d.nodes[0].p = { ...d.nodes[0].p, ...formTemplates[preset].fields }
    }
    change((next) => {
      next[d.id] = d
      if (k === "product") storePages(next)
      if (k === "article") ensureBlog(next)
    })
    title("")
    add(undefined)
    if (k === "collection") changeView({ panel: d.id, edit: d.id, q: "", status: "", page: "" })
    else if (studio === "forms") changeView({ form: d.nodes[0].id })
    else if (studio === "articles" || studio === "widgets" || studio === "theme" || k === "article")
      open(d.id, d)
    else changeView({ edit: d.id, q: "", status: "" }, true)
  }
  const isLive = (x: Doc) =>
    !!w.live[x.id] &&
    w.live[x.id] === w.draft[x.id] &&
    (w.docs[x.id] === x || JSON.stringify(w.docs[x.id]) === JSON.stringify(x))
  const matches = rows.filter(
    (x) =>
      x.kind === kind &&
      (kind !== "item" || x.data.collection === source) &&
      [x.title, x.slug, ...Object.values(x.data)]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (state === "all" || (state === "live") === isLive(x)),
  )
  const widget = activeForm?.b
  const updateForm = (k: string, v: string) => {
    if (activeForm)
      change((next) => {
        find(next[activeForm.d.id].nodes, activeForm.b.id)!.p[k] = v
      })
  }
  const [tourReplay,replayTour]=useState(0)
  const titleText = cms ? "CMS Studio" : studios[studio]
  const tabs = [
    { name: "Pages", icon: Files, type: "page" },
    { name: "Articles", icon: Newspaper, type: "article" },
    { name: "Collections", icon: Database, type: "collection" },
  ]
  return (
    <div className="ps">
      {confirmation}
      <WorkspaceFrame
        managed
        account={account}
        onLeave={beforeLeave}
        site={{ id: siteId, title: siteTitle, owner }}
        section={studio}
        documents={rows}
        actions={
          <>
            <span
              className="ps-status studio-save"
              data-saving={status.startsWith("Saving")}
              key={status}
              role="status"
            >
              <Ui text={status || "Saved"}/>
            </span>
            <button onClick={() => void save().catch(() => {})}><Ui text="Save" /></button>
            {owner && (
              <button
                className="ms-blue"
                disabled={busy}
                onClick={() =>
                  release(
                    studio === "store" && query.get("tab") === "Settings"
                      ? "site"
                      : selected?.id || "",
                  )
                }
              >
                <Ui text="Publish" />
              </button>
            )}
          </>
        }
      >
        {removed && !docs[removed.id] && (
          <StudioNotice
            title="Removed from draft"
            message={w.live[removed.id] ? "“" + removed.title + "” is still published." : removed.title}
            dismiss={() => setRemoved(undefined)}
            busy={busy}
            undo={() => {
              change((next) => { next[removed.id] = removed })
              setRemoved(undefined)
            }}
            review={w.live[removed.id] && owner ? () => release(removed.id) : undefined}
          />
        )}
        <div className="ps-heading">
          <h1><Ui text={titleText}/></h1>
          {(cms || (studio==="store" && owner)) && <>
            <StudioGuide key={studio} area={cms?"cms":"store"} owner={owner} paused={!!formKind||busy} replay={tourReplay}/>
            <button type="button" className="ps-tour-help" title={t("Guided tour")} aria-label={t("Guided tour")} onClick={()=>replayTour(n=>n+1)}><CircleHelp size={18}/></button>
          </>}
          {cms && <BucketButton url={url} />}
          {cms && (
            <ActionMenu label="CMS tools">
              {kind === "article" && (
                <button
                  onClick={() => {
                    if (blog) return open(blog.id)
                    const page = ensureBlog({ ...docs })
                    change((next) => {
                      next[page.id] = page
                    })
                    open(page.id, page)
                  }}
                >
                  {blog ? <ArrowUpRight /> : <Plus />}
                  {blog ? "Edit " + blog.title : "Create blog page"}
                </button>
              )}
              {owner && (
                <button
                  disabled={busy}
                  title="Add entries from the original CMS without overwriting existing drafts"
                  onClick={importContent}
                >
                  <Download /> <Ui text="Import content" />
                </button>
              )}
            </ActionMenu>
          )}
          {settingsLabel && selected && (
            <button type="button" aria-haspopup="dialog" aria-expanded={showSheet}
              onClick={() => select(selected.id)}>
              <Settings2 />
              <Ui text={settingsLabel} />
            </button>
          )}
          {studio === "forms" && forms.length > 0 && (
            <button
              className="ms-blue"
              onClick={() => {
                setPreset(0)
                add("widget")
              }}
            >
              <Plus />
              <Ui text="New form" />
            </button>
          )}
          {studio === "developers" && (
            <a href="/api/prototype/guide" target="_blank" rel="noreferrer">
              <Ui text="Integration guide" /> <ArrowUpRight />
            </a>
          )}
        </div>
        {cms && (
          <nav className="ps-tabs" aria-label="Content">
            {tabs.map(({ name, icon: Icon, type }) => {
              const active = kind === type || (kind === "item" && type === "collection")
              return (
                <button
                  key={type} data-guide={name}
                  onClick={() => tab(name)}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon />
                  <Ui text={name}/>
                  <small>
                    {rows.filter(x => x.kind === type).length}
                  </small>
                </button>
              )
            })}
            {!collectionIndex && (
              <button className="ps-new-collection" data-guide="New collection" onClick={() => add("collection")}>
                <Plus /><Ui text="New collection" />
              </button>
            )}
          </nav>
        )}
        {studio === "forms" && !!forms.length && (
          <nav className="ps-tabs" aria-label="Forms">
            {forms.map(({ d, b }) => (
              <button
                key={b.id}
                aria-current={b === widget ? "page" : undefined}
                onClick={() => changeView({ form: b.id })}
              >
                {d.title === b.name ? d.title : d.title + " · " + b.name}
              </button>
            ))}
          </nav>
        )}
        <div className="ps-layout">
          <section key={source} className="ps-main ws-enter">
            {studio === "store" ? (
              owner ? (
                <Merchant
                  {...editor(docs.site)}
                  siteId={siteId}
                  change={change}
                  open={select}
                  design={(id) => open(id)}
                  catalog={{ w, owner, isLive, duplicate, remove, chosen }}
                  create={() => add("product")}
                />
              ) : (
                <p><Ui text="The site owner manages the store." /></p>
              )
            ) : studio === "developers" ? (
              <div className="ps-dev">
                <h2>Sites API v2</h2>
                <pre>{"/api/v2/" + siteId + "/site"}</pre>
                <a href="/prototype/docs" target="_blank" rel="noopener noreferrer">API docs ↗</a>
                <a href={"/api/v2/"+siteId+"/openapi.json"} download="meindesk.json">OpenAPI 3.1 ↓</a>
                <h2><Ui text="Next.js integration" /></h2>
                <p><Ui text="Project ID" /></p>
                <pre>{siteId}</pre>
                <p><Ui text="Published website data" /></p>
                <pre>{"/api/v1/" + siteId + "/render"}</pre>
                <p><Ui text="Server component" /></p>
                <pre>
                  {
                    "const site = await getWebsite()\nconst home = site.docs.home\nreturn <Website site={site} pageId={home.id} />"
                  }
                </pre>
                <h2><Ui text="Pages and sections" /></h2>
                {rows
                  .filter((d) => pathOf(d, docs))
                  .map((d) => (
                    <details key={d.id}>
                      <summary>
                        {pathOf(d, docs)}　·　{d.id}
                      </summary>
                      {layout(d, docs).map((b) => (
                        <div key={b.id} className="ms-line">
                          <span>{b.name}</span>
                          <code>{b.id}</code>
                          <button onClick={() => navigator.clipboard.writeText(b.id)}>
                            <Ui text="Copy ID" />
                          </button>
                        </div>
                      ))}
                    </details>
                  ))}
                <h2><Ui text="Custom React components" /></h2>
                {owner && (
                  <Field
                    label="Preview URL"
                    v={docs.site.data.componentPreview}
                    placeholder="https://frontend.example/preview"
                    set={(v) =>
                      change((next) => {
                        next.site.data.componentPreview = v
                      })
                    }
                  />
                )}
                <p>
                  <Ui text="The editor sends the component name, version and public props to this sandboxed frame." />
                </p>
                <h2><Ui text="Preview access" /></h2>
                <button
                  className="ms-outline"
                  onClick={async () => {
                    try {
                      previewKey((await request(url, { op: "preview" })).token)
                    } catch (e) {
                      warn((e as Error).message)
                    }
                  }}
                >
                  <Ui text="Create 10-minute preview token" />
                </button>
                {key && <pre>{key}</pre>}
                <p><Ui text="Keep this token on your server. It grants access to the project draft." /></p>
              </div>
            ) : studio === "design" ? (
              <Sheet docs={docs} siteId={siteId} page={docs.home} preview />
            ) : studio === "forms" ? (
              activeForm ? (
                <FormStage title={activeForm.d.title}>
                <Sheet
                  docs={docs}
                  siteId={siteId}
                  page={{ ...activeForm.d, kind: "widget", nodes: [activeForm.b], data: {} }}
                  preview
                />
                </FormStage>
              ) : (
                <section className="ps-form-intro">
                  <h2><Ui text="Start with a form" /></h2>
                  <p>
                    <Ui text="Customize a template, then add it to any page from Assets → Reusable blocks." />
                  </p>
                  <div>
                    {formTemplates.map(({ name, icon: Icon, description }, i) => (
                      <button
                        key={name}
                        onClick={() => {
                          title(name)
                          setPreset(i)
                          add("widget")
                        }}
                      >
                        <Icon />
                        <strong>{name}</strong>
                        <span>{description}</span>
                        <b>
                          <Ui text="Use template" /> <ChevronRight />
                        </b>
                      </button>
                    ))}
                  </div>
                </section>
              )
            ) : (
              <>
                <div className="ps-collection">
                  {group && (
                    <div className="ps-group ps-collection-head">
                      <WorkspaceSelect label="Collections" value={source} change={tab}
                        options={Object.fromEntries(collections.map(c => [c.id, c.title]))} />
                      <button onClick={() => select(group.id)}>
                        <Settings2 /><Ui text="Collection fields" />
                      </button>
                      <button onClick={() => open(group.id)}>
                        <Ui text="Design collection page" /> <ChevronRight />
                      </button>
                    </div>
                  )}
                  <div className="ps-toolbar">
                    <label className="ps-search">
                      <Search />
                      <input
                        aria-label="Filter content"
                        placeholder={t("Search")+" "+(group?.title||t(kind+"s"))}
                        value={q}
                        onChange={(e) => changeView({ q: e.target.value, page: "" }, true)}
                      />
                    </label>
                    <WorkspaceSelect
                      label="Status"
                      value={state}
                      change={(status) => changeView({ status, page: "" }, true)}
                      options={{ all: "All statuses", live: "Published", draft: "Draft changes" }}
                    />
                    <button className="ms-blue" data-guide={collectionIndex ? "New collection" : undefined} onClick={() => add(kind)}>
                      <Plus />
                      <Ui text={"New "+kind}/>
                    </button>
                  </div>
                  <ContentTable
                    key={kind + source}
                    {...{
                      kind,
                      matches,
                      docs,
                      w,
                      chosen,
                      owner,
                      isLive,
                      select,
                      open: collectionIndex ? tab : open,
                      openAgent,
                      duplicate,
                      remove,
                    }}
                  >
                    {!matches.length && (
                      <section className="ps-empty">
                        <Files />
                        <h2>{q || state !== "all" ? "No matches" : collectionIndex ? t("No collections yet") : "No " + kind + "s yet"}</h2>
                        {q || state !== "all" ? (
                          <button
                            className="ms-outline"
                            onClick={() => changeView({ q: "", status: "" }, true)}
                          >
                            <Ui text="Clear filters" />
                          </button>
                        ) : collectionIndex ? (
                          <p><Ui text="Create a collection for content like projects or team members. Define the fields once, then add entries." /></p>
                        ) : (
                          <p>
                            <Ui text="Use “New" /> {kind}<Ui text="” above to add your first" /> {kind}.
                          </p>
                        )}
                      </section>
                    )}
                  </ContentTable>
                </div>
              </>
            )}
          </section>
          {selected && showSheet && (
            <dialog
              key={"settings-" + selected.id}
              ref={sheetRef}
              className="ps-details ps-sheet"
              aria-label={t(settingsLabel || "Settings") + " · " + selected.title}
              onCancel={(event) => {
                event.preventDefault()
                select("")
              }}
              onClick={(event) => {
                if (event.target === event.currentTarget &&
                    event.clientX < event.currentTarget.getBoundingClientRect().left) select("")
              }}
            >
              <button type="button" className="ps-close" aria-label={t("Close settings")} onClick={() => select("")}>
                <X />
              </button>
              {studio === "forms" && widget ? (
                <FormDesigner key={widget.id} config={widget.p} update={updateForm}>
                  <button onClick={() => open(selected.id)}>
                    <Ui text="Open layout" /> <ChevronRight />
                  </button>
                  {owner && (
                    <a href={studioPath(siteId, "store") + "?tab=Inbox"}>
                      <Ui text="Submissions" /> <ChevronRight />
                    </a>
                  )}
                </FormDesigner>
              ) : (
                <>
                  <Settings {...editor(selected)} owner={owner} />
                  {selected.kind !== "site" && (
                    <div className="ins-actions ps-document-actions">
                      <button className="ins-primary" onClick={() => open(selected.id)}>
                        <Ui text="Open editor" />
                        <ChevronRight />
                      </button>
                      {selected.kind !== "collection" && (
                        <button onClick={() => duplicate(selected)}>
                          <Copy />
                          <Ui text="Duplicate" /> {selected.kind}
                        </button>
                      )}
                      {owner && (
                        <button className="ins-delete" onClick={() => remove(selected)}>
                          <Trash2 />
                          <Ui text="Delete" /> {selected.kind}
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </dialog>
          )}
        </div>
      </WorkspaceFrame>
      {formKind && (
        <StudioDialog
          name={t("New " + entity)}
          title={
            isArticle
              ? "Start a draft for " + (blog?.title || "your blog") + "."
              : "Save to " + docs.site.title + "."
          }
          icon={icons[entity!] ?? FileText}
          dark={dark}
          busy={false}
          close={() => add(undefined)}
        >
          <form
            className="ps-create"
            onSubmit={(e) => {
              e.preventDefault()
              create(formKind)
            }}
          >
            <label className="ms-field">
              <span>{isArticle ? "Article title" : "Name"}</span>
              <input
                value={name}
                onChange={(e) => title(e.target.value)}
                placeholder={t(isArticle ? "Give your article a title" : "Enter a name")}
                required
              />
            </label>
            {isArticle && (
              <>
                <div className="ps-permalink">
                  <label htmlFor="ps-slug"><Ui text="URL slug" /></label>
                  {customSlug !== undefined && (
                    <button type="button" onClick={() => setCustomSlug(undefined)}>
                      <Ui text="Use title" />
                    </button>
                  )}
                  <div>
                    <span>
                      <Link2 size={15} /> <Ui text="/article/" />
                    </span>
                    <input
                      id="ps-slug"
                      placeholder="article-title"
                      value={customSlug ?? slug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      onBlur={() => {
                        if (customSlug !== undefined) setCustomSlug(slug)
                      }}
                      aria-invalid={taken || (!!name.trim() && !slug)}
                    />
                  </div>
                  {(taken || (!!name.trim() && !slug)) && (
                    <small role="alert">
                      {taken
                        ? "This address is already in use. Choose another slug."
                        : "Use letters or numbers in the slug."}
                    </small>
                  )}
                </div>
                <Field
                  label="Article template"
                  v={template}
                  set={setTemplate}
                  options={choices(
                    rows.filter((d) => d.kind === "template" && d.id !== "productTemplate"),
                    "Independent layout",
                  )}
                />
              </>
            )}
            {studio === "forms" && (
              <Field
                label="Template"
                v={String(preset)}
                set={(v) => {
                  const idx = Number(v)
                  if (!name || name === formTemplates[preset].name) title(formTemplates[idx].name)
                  setPreset(idx)
                }}
                options={Object.fromEntries(formTemplates.map((t, i) => [String(i), t.name]))}
              />
            )}
            {formKind === "product" && (
              <>
                <Field
                  label="Delivery"
                  v={delivery}
                  set={setDelivery}
                  options={{ no: "Physical product", yes: "Digital download" }}
                />
                <label className="ms-field">
                  <span><Ui text="Price ·" /> {docs.site.data.currency || "EUR"}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </label>
                <p>
                  {delivery === "yes"
                    ? "Attach a private file before publishing."
                    : "Set stock for each variant before accepting orders."}
                </p>
              </>
            )}
            <footer>
              {isArticle && (
                <span>
                  <LockKeyhole size={14} /> <Ui text="Draft" />
                </span>
              )}
              <button type="button" onClick={() => add(undefined)}>
                <Ui text="Cancel" />
              </button>
              <button className="ms-blue" disabled={invalid}>
                {isArticle ? "Create draft" : "Create " + entity} <ArrowRight size={16} />
              </button>
            </footer>
          </form>
        </StudioDialog>
      )}
    </div>
  )
}
