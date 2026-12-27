"use client"
import {formFields,choices,fieldLimit,minimum,validateAnswers} from "./formFields"
import { BuilderSelect } from "./BuilderSelect"
import { connectScroll, readScenes } from "./scrollSequence"
import {SplitText,parseSplit} from "./SplitText"
import { timelineCSS } from "./timeline"
import { entrances, curves, motionDefaults, pageMotion, layerMotion, transitions } from "./motion"
import React, { createContext, useContext, useId, useRef, useState, type ReactNode } from "react"
import {
  containers,
  widgetLayers,
  byOrder,
  layout,
  pathOf,
  props,
  safeURL,
  walk,
  type Block,
  type Dict,
  type Doc,
  type Library,
} from "./model"
import { articleTags, queryArticles } from "./blog"
import { Registered, type ComponentRegistry } from "./Registry"
import { Inline } from "./Inline"
import { Shop } from "./Shop"
import "./site.css"
import "./editions.css"
import "./interiors.css"

export function dropZone(e: React.DragEvent, n: Block) {
  const t = e.currentTarget as HTMLElement,
    rect = t.getBoundingClientRect()
  const style = getComputedStyle(t.parentElement!)
  const horizontal =
    style.display === "grid" || (style.display === "flex" && style.flexDirection.startsWith("row"))
  const f = horizontal ? (e.clientX - rect.left) / rect.width : (e.clientY - rect.top) / rect.height
  if (containers.includes(n.type) && f > 0.2 && f < 0.8) return "inside"
  return horizontal ? (f > 0.5 ? "right" : "left") : f > 0.5 ? "after" : "before"
}
type View = {
  siteId: string
  docs: Library
  page: Doc
  registry?: ComponentRegistry
  preview?: boolean
  sequencing?: boolean
  inline?: (id: string, key: string, value: string) => void
  design?: boolean
  selected?: string
  open?: (id: string) => void
  select?: (id: string) => void
  labelLink?: (id: string, pageId: string, label: string) => void
  edit?: (id: string, record: Doc, value?: string) => void
  drag?: (e: React.DragEvent, id: string) => void
  drop?: (e: React.DragEvent, id: string) => void
}
const Context = createContext<View & { defaults?: Map<string, Dict>; play?: boolean; scene?: Dict }>(null!)
export const styleKeys = [
  "display",
  "position",
  "left",
  "top",
  "right",
  "bottom",
  "zIndex",
  "width",
  "minWidth",
  "maxWidth",
  "height",
  "minHeight",
  "maxHeight",
  "aspectRatio",
  "objectFit",
  "flexDirection",
  "flexWrap",
  "flex",
  "order",
  "gridTemplateColumns",
  "gridColumn",
  "alignItems",
  "alignSelf",
  "justifyContent",
  "gap",
  "padding",
  "margin",
  "overflow",
  "background",
  "color",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
  "textAlign",
  "textTransform",
  "textDecoration",
  "border",
  "borderRadius",
  "borderTop",
  "boxShadow",
  "opacity",
  "transform",
  "transition",
  "filter",
  "visibility",
]
export function css(values: Dict = {}) {
  return Object.entries(values)
    .filter(
      ([k, v]) =>
        styleKeys.includes(k) &&
        v &&
        /^[\p{L}\d\s#.,'"()%+\-/*]+$/u.test(v) &&
        !/(url|image|expression|\/\*|\*\/)/i.test(v),
    )
    .map(([k, v]) => {
      const unit =
        /^(left|right|top|bottom|width|minWidth|maxWidth|height|minHeight|maxHeight|gap|margin|padding|borderRadius|letterSpacing|fontSize)$/.test(
          k,
        ) && /^-?\d+(\.\d+)?$/.test(v)
          ? "px"
          : ""
      return k.replace(/[A-Z]/g, (l) => "-" + l.toLowerCase()) + ":" + v + unit
    })
    .join(";")
}
export function Sheet({ siteId, docs, page, ...opts }: View) {
  const s = docs.site.data
  const play = !opts.sequencing && !opts.design && !opts.inline && (!opts.preview || !!opts.open)
  const siteRoot = useRef<HTMLDivElement>(null)
  const scroll = (play || opts.sequencing) && page.data.timelineDriver === "scroll"
  const scenes = scroll ? readScenes(page.data) : undefined
  const pin = scroll && !scenes?.size ? page.data.scrollPin : ""
  React.useLayoutEffect(() => {
    if (!play || !scroll || !siteRoot.current) return
    return connectScroll(siteRoot.current, page.data).destroy
  }, [play, scroll, page, docs])
  const cut = pageMotion(s, page.data)
  const animate = play && cut.name !== "None"
  const navigation =
    play &&
    !opts.preview &&
    (animate || !!s.edition || !!s.pageCut || Object.values(docs).some((d) => d.data.pageCut))
  const defaults =
    play && s.edition ? motionDefaults(layout(page, docs), page.id !== "home") : undefined
  const root = useId().replace(/[^a-z0-9]/gi, "")
  const scope = opts.preview
    ? ":is(.setup-page,.catalog-scroll,.pv-frame,.fx-screen):has(.md-" + root + ")"
    : ":root"
  const cutStyle = animate
    ? scope +
      "{--md-cut:" +
      transitions[cut.name] +
      ";--md-time:" +
      cut.duration +
      "ms;--md-curve:" +
      (cut.curve === "Custom" ? "cubic-bezier(.22,.75,.2,1)" : cut.curve) +
      "}"
    : ""
  const vars = Object.entries({
    ink: s.ink,
    paper: s.paper,
    accent: s.accent,
    heading: s.heading,
    font: s.font,
  })
    .filter(([, v]) => /^[\p{L}\d\s#.,'"-]+$/u.test(v))
    .map(([k, v]) => "--" + k + ":" + v)
    .join(";")
  const nodes = page.kind === "widget" ? [page] : [docs.header, page, docs.footer].filter(Boolean)
  return (
    <Context.Provider value={{ siteId, docs, page, ...opts, defaults, play }}>
      <div
        onClickCapture={(e) => {
          if ((opts.preview || opts.design) && (e.target as Element).closest("a"))
            e.preventDefault()
        }}
        ref={siteRoot}
        data-seq-scroll={scroll || undefined}
        data-edition={s.edition || undefined}
        data-play={play ? (opts.preview ? "preview" : "site") : undefined}
        data-cut={animate ? cut.name : undefined}
        data-home={page.id === "home" || undefined}
        className={"md-site md-" + root + (opts.design ? " md-edit" : "")}
      >
        <style>{".md-" + root + "{" + vars + "}" + cutStyle}</style>
        {navigation && <style>{"@view-transition{navigation:auto}"}</style>}
        {nodes.map((d) => (
          <div
            key={d.id}
            data-doc={d.id}
            data-interior={(d === page && page.id !== "home" && !!s.edition) || undefined}
            onDoubleClick={(e) => {
              if (opts.design && d !== page) {
                e.stopPropagation()
                opts.open?.(d.id)
              }
            }}
          >
            <Blocks
              pin={d === page ? pin : undefined} scenes={d === page ? scenes : undefined}
              nodes={layout(d, docs)}
              record={
                page.kind === "template" && docs[page.data.sample] ? docs[page.data.sample] : page
              }
              stack={[d.id]}
              locked={d !== page ? d.id : undefined}
            />
          </div>
        ))}
      </div>
    </Context.Provider>
  )
}
type Render = { record: Doc; stack: string[]; locked?: string }
function Blocks({ nodes, pin, scenes, ...render }: Render & { nodes: Block[]; pin?: string; scenes?: Map<string,Dict> }) {
  const context = useContext(Context)
  return nodes.map((n) => n.id === pin || scenes?.has(n.id) ? (
    <div key={n.id} data-seq-range={n.id}>
      <Context.Provider value={{ ...context, scene: scenes?.get(n.id) }}>
        <div className="md-seq-fixed"><Layer n={n} {...render} /></div>
      </Context.Provider>
    </div>
  ) : <Layer key={n.id} n={n} {...render} />)
}
// React updates the other representations of a field while the browser keeps its caret.
function InlineField({ value, commit }: { value: string; commit: (text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const composing = useRef(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (el && !composing.current && el.innerText !== value) el.textContent = value
  }, [value])
  return (
    <div
      ref={ref}
      contentEditable="plaintext-only"
      role="textbox"
      style={{ whiteSpace: "pre-wrap" }}
      onCompositionStart={() => {
        composing.current = true
      }}
      onCompositionEnd={(e) => {
        composing.current = false
        commit(e.currentTarget.innerText)
      }}
      onInput={(e) => {
        if (!composing.current) commit(e.currentTarget.innerText)
      }}
    />
  )
}
function CanvasText({ initial, finish }: { initial: string; finish: (value?: string) => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  const closed = useRef(false)
  React.useLayoutEffect(() => {
    const el = ref.current!
    el.textContent = initial
    el.focus({ preventScroll: true })
    window.getSelection()?.selectAllChildren(el)
  }, [initial])
  return (
    <span
      ref={ref}
      contentEditable="plaintext-only"
      role="textbox"
      aria-label="Edit layer text"
      style={{
        display: "inline-block",
        whiteSpace: "pre-wrap",
        minWidth: "1ch",
        outline: "none",
        cursor: "text",
        userSelect: "text",
      }}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onBlur={(e) => {
        if (!closed.current) {
          closed.current = true
          finish(e.currentTarget.innerText)
        }
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.nativeEvent.isComposing) return
        if (e.key === "Escape") {
          e.preventDefault()
          closed.current = true
          finish()
        }
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
    />
  )
}
function Layer({ n, record, stack, locked }: Render & { n: Block }) {
  const c = useContext(Context)
  const { docs, design } = c
  const p = props(n, record, docs),
    id = locked || n.id
  const code = "md" + useId().replace(/[^a-z0-9]/gi, "")
  const [changed, toggle] = useState(false)
  const [editing, write] = useState(false)
  const selector = ".md-site ." + code
  const sheet =
    selector +
    "{" +
    css(n.styles.desktop) +
    "}@container site (width < 1200px){" +
    selector +
    "{" +
    css(n.styles.tablet) +
    "}}@container site (width < 810px){" +
    selector +
    "{" +
    css(n.styles.phone) +
    "}}"
  const element = useRef<HTMLDivElement>(null)
  const [entered, enter] = useState(false)
  React.useEffect(() => {
    if (design || c.sequencing || !p.entrance || p.start !== "In view" || !element.current) return
    if (!window.IntersectionObserver) {
      enter(true)
      return
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        enter(true)
        observer.disconnect()
      }
    })
    observer.observe(element.current)
    return () => observer.disconnect()
  }, [p.start, p.entrance, design, c.sequencing])
  const duration = Math.min(30000, Math.max(0, Number(p.duration || 400) || 0)) + "ms"
  const curve = curves.includes(p.ease) ? p.ease : "ease-out"
  const motion: React.CSSProperties = {}
  if (!design && !c.sequencing && entrances.includes(p.entrance)) {
    motion.animation =
      "pt-" +
      p.entrance +
      " " +
      duration +
      " " +
      curve +
      " " +
      Math.max(0, Math.min(30000, Number(p.delay) || 0)) +
      "ms backwards"
    motion.animationPlayState = p.start === "In view" && !entered ? "paused" : "running"
  }
  if (!design && p.hover && p.hover !== "None")
    motion.transition = ["scale", "translate", "filter", "rotate"]
      .map((k) => k + " " + duration + " " + curve)
      .join(",")
  const ref = useRef<HTMLDialogElement>(null)
  const [panel, show] = useState(0)
  const child = (nodes = n.children) => <Blocks {...{ nodes, record, stack, locked }} />
  const href = p.link && docs[p.link] ? pathOf(docs[p.link], docs) : safeURL(p.href)
  function act() {
    if (design) return
    if (p.action === "Navigate" && href) {
      const d = Object.values(docs).find((d) => pathOf(d, docs) === href)
      if (c.preview || (c.siteId==="export" && d)) {
        if (d) c.open?.(d.id)
      } else location.assign(href)
    }
    if (p.action === "Next") show((i) => (i + 1) % Math.max(n.children.length, 1))
    if (p.action === "Open") ref.current?.showModal()
    if (p.action === "Toggle") toggle((x) => !x)
  }
  const edit = design
    ? {
        draggable: !locked && !editing,
        onDragStart: (e: React.DragEvent) => {
          e.stopPropagation()
          c.drag?.(e, id)
        },
        onDragOver: (e: React.DragEvent) => {
          e.preventDefault()
          e.stopPropagation()
          const target = e.currentTarget as HTMLElement
          const zone = dropZone(e, n)
          if (target.dataset.drop !== zone) {
            target
              .closest(".ms")
              ?.querySelectorAll("[data-drop]")
              .forEach((el) => el.removeAttribute("data-drop"))
            target.dataset.drop = zone
          }
        },
        onDragLeave: (e: React.DragEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            e.currentTarget.removeAttribute("data-drop")
        },
        onDrop: (e: React.DragEvent) => {
          e.stopPropagation()
          e.currentTarget.removeAttribute("data-drop")
          c.drop?.(e, id)
        },
        onClick: (e: React.MouseEvent) => {
          e.preventDefault()
          e.stopPropagation()
          c.select?.(id)
        },
        onDoubleClick: (e: React.MouseEvent) => {
          e.stopPropagation()
          if (!locked && n.type === "Navigation") return
          if (
            !locked &&
            ["Heading", "Text", "Quote", "Button"].includes(n.type) &&
            p.text !== undefined
          ) {
            c.select?.(id)
            write(true)
            return
          }
          locked
            ? c.open?.(
                docs[locked]
                  ? locked
                  : walk(c.page.nodes).find((b) => b.id === locked)?.p.widget || locked,
              )
            : c.edit?.(id, docs[p.record] || record)
        },
      }
    : p.action
      ? {
          role: "button",
          tabIndex: 0,
          onClick: p.trigger !== "Hover" ? act : undefined,
          onMouseEnter: p.trigger === "Hover" ? act : undefined,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              act()
            }
          },
        }
      : {}
  const link = (content: ReactNode) =>
    href ? (
      <a
        href={href}
        onClick={(e) => {
          if (c.preview || design) {
            e.preventDefault()
            if (c.preview && !design && href.length > 1 && href.startsWith("#")) {
              const site = e.currentTarget.closest(".md-site")
              site
                ?.querySelector("#" + CSS.escape(href.slice(1)))
                ?.scrollIntoView({ block: "start" })
              return
            }
            const dest = Object.values(docs).find((d) => pathOf(d, docs) === href)
            if (!design && dest) c.open?.(dest.id)
          }
        }}
      >
        {content}
      </a>
    ) : (
      content
    )
  function renderText(links:boolean){
    const config=(c.play||c.sequencing)&&parseSplit(p.splitText)
    return config?<SplitText key={p.text+String(links)} text={p.text} links={links} config={config} p={p} data={c.scene||(docs[stack[0]]||c.page).data} editing={!!c.sequencing}/>:<Inline text={p.text} links={links}/>
  }
  const content = () => {
    switch (n.type) {
      case "Heading":
        return React.createElement(
          "h" + (Number(p.level) >= 1 && Number(p.level) <= 6 ? Math.floor(Number(p.level)) : 2),
          {},
          link(renderText(!href)),
        )
      case "Text":
        return <p>{link(renderText(!href))}</p>
      case "Quote":
        return (
          <blockquote>
            {renderText(true)}
          </blockquote>
        )
      case "Table":
        return (
          <table>
            <tbody>
              {p.text?.split("\n").map((r, i) => (
                <tr key={i}>
                  {r.split("|").map((v, j) => (i ? <td key={j}>{v}</td> : <th key={j}>{v}</th>))}
                </tr>
              ))}
            </tbody>
          </table>
        )
      case "List":
        return (
          <ul>
            {p.text?.split("\n").map((r, i) => (
              <li key={i}>
                <Inline text={r} />
              </li>
            ))}
          </ul>
        )
      case "Image":
        return link(
          safeURL(p.src) ? (
            <img
              src={safeURL(p.src)}
              alt={p.alt || ""}
              key={p.src}
              onError={(e) => {
                e.currentTarget.alt = p.alt || "Image unavailable"
              }}
            />
          ) : (docs[p.record] || record).kind === "product" && n.bind.src === "cover" ? (
            <span
              className="md-product-placeholder"
              role="img"
              aria-label="Product image unavailable"
            >
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4" />
              </svg>
              {design && "Add a product image"}
            </span>
          ) : (
            <span>{p.alt || "Choose an image"}</span>
          ),
        )
      case "Component":
        return (
          <Registered
            name={p.component}
            version={p.version}
            raw={p.properties}
            registry={c.registry}
            preview={docs.site.data.componentPreview}
            editor={design || c.preview}
          />
        )
      case "Audio":
        return <audio controls src={safeURL(p.src) || undefined} />
      case "Archives":
        return (
          <ul>
            {Object.values(docs)
              .filter((x) => x.kind === "article")
              .sort((a, b) => (b.data.date || "").localeCompare(a.data.date || ""))
              .map((x) => (
                <li key={x.id}>
                  <a href={pathOf(x, docs)} onClick={() => c.preview && c.open?.(x.id)}>
                    {x.title}
                  </a>
                </li>
              ))}
          </ul>
        )
      case "Shortcode":
        return (
          <span>
            {p.text?.replace(/\[(title|author|date|year|site)\]/g, (_, k) =>
              k === "title"
                ? record.title
                : k === "year"
                  ? String(new Date().getFullYear())
                  : k === "site"
                    ? docs.site.title
                    : record.data[k] || "",
            )}
          </span>
        )
      case "Video":
        return /^https:\/\/(www\.)?(youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/)/.test(
          p.src,
        ) ? (
          <iframe
            title={p.alt || "Video"}
            src={safeURL(p.src)}
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        ) : (
          <video src={safeURL(p.src) || undefined} controls />
        )
      case "HTML":
        return (
          <div
            className={n.p.gutenberg ? "article-blocks" : undefined}
            dangerouslySetInnerHTML={{ __html: n.p.html || "" }}
          />
        )
      case "Button":
        return link(<span>{p.text}</span>)
      case "Navigation":
        return (
          <Navigation
            labels={p}
            editable={!!design && !locked}
            commit={(pageId, text) => {
              if (pageId === docs.home.id) c.edit?.(id, docs[p.record] || record, text)
              else c.labelLink?.(id, pageId, text)
            }}
          />
        )
      case "Collection":
        return <Results {...{ n, p, record, stack, locked }} />
      case "Widget": {
        const w = docs[p.widget]
        if (!w || w.kind !== "widget" || stack.includes(w.id) || stack.length > 12)
          return design ? "Choose a widget" : null
        const layers = widgetLayers(w, n, p)
        return <Blocks nodes={layers} record={record} stack={[...stack, w.id]} locked={id} />
      }
      case "Body":
        return design ? "Story content · managed in Write" : null
      case "Buy":
      case "Cart":
        return (
          <Shop
            siteId={c.siteId}
            docs={docs}
            key={p.record || record.id}
            product={n.type === "Buy" ? docs[p.record] || record : undefined}
            label={p.label}
            hidePrice={p.priceDisplay === "hide"}
            openCart={c.open}
            preview={!!(design || c.preview || c.siteId==="export")}
          />
        )
      case "Form":
        return <Inquiry id={n.id} text={p.text} config={p} />
      case "Accordion":
        return n.children.map((ch, i) => (
          <details key={ch.id} open={design || undefined}>
            <summary>{ch.name}</summary>
            {child([ch])}
          </details>
        ))
      case "Tabs":
      case "Slider":
        return (
          <>
            <div className="md-tabs">
              {n.children.map((ch, i) => (
                <button
                  type="button"
                  key={ch.id}
                  aria-pressed={i === panel}
                  onClick={() => show(i)}
                >
                  {ch.name}
                </button>
              ))}
            </div>
            {child(n.children.slice(panel, panel + 1))}
            {n.type === "Slider" && (
              <button
                className="md-button"
                onClick={() => show((panel + 1) % Math.max(1, n.children.length))}
              >
                Next →
              </button>
            )}
          </>
        )
      case "Popup":
        return (
          <>
            <button className="md-button" onClick={() => !design && ref.current?.showModal()}>
              {p.text}
            </button>
            {design ? (
              child()
            ) : (
              <dialog ref={ref}>
                <button aria-label="Close" onClick={() => ref.current?.close()}>
                  ✕
                </button>
                {child()}
              </dialog>
            )}
          </>
        )
      case "Divider":
        return <hr />
      default:
        return child()
    }
  }
  const hidden = p.when && !props({ ...n, p: {}, bind: { test: p.when } }, record, docs).test
  if (hidden && !design) return null
  if (!design && n.type === "Image" && record.kind === "article" && !safeURL(p.src)) return null
  return (
    <>
      <style>
        {sheet +
          (c.play
            ? layerMotion(
                selector,
                { ...c.defaults?.get(n.id), ...p },
                n.type === "Image",
                String(motion.animation || ""),
                motion.animationPlayState === "paused",
              )
            : "") +
          (c.play || c.sequencing
            ? timelineCSS(code, p, c.scene || (docs[stack[0]] || c.page).data, !!c.sequencing)
            : "")}
      </style>
      <div
        className={[
          "md-layer",
          record.kind === "article" &&
          n.type === "Grid" &&
          !record.data.cover &&
          n.children.some((child) => child.p.when === "cover") &&
          !design
            ? "md-text-cover"
            : "",
          record.kind === "article" && record.nodes.includes(n) ? "md-story-block" : "",
          "md-" + n.type,
          code,
          design && c.selected === id ? "md-picked" : "",
          changed ? "md-changed" : "",
        ].join(" ")}
        ref={element}
        style={motion}
        data-pin={c.play ? p.pin || undefined : undefined}
        data-composition={p.composition || undefined}
        data-hover={!design && !c.sequencing ? p.hover : undefined}
        id={p.anchor || undefined}
        data-record={record.id}
        data-layer={id}
        {...edit}
      >
        {design && editing ? (
          <CanvasText
            initial={p.text}
            finish={(text) => {
              write(false)
              if (text !== undefined && text !== p.text)
                c.edit?.(id, docs[p.record] || record, text)
            }}
          />
        ) : c.inline &&
          p.text !== undefined &&
          !n.bind.text &&
          (!locked || p.expose) &&
          ["Text", "Quote", "Heading", "Button"].includes(n.type) ? (
          <InlineField
            value={p.text}
            commit={(text) => c.inline!(locked || id, locked ? n.id : "text", text)}
          />
        ) : (
          content()
        )}
        {p.caption && ["Image", "Audio", "Video"].includes(n.type) && (
          <span className="md-caption">{p.caption}</span>
        )}
      </div>
    </>
  )
}
function Navigation({
  labels,
  editable,
  commit,
}: {
  labels: Dict
  editable: boolean
  commit: (pageId: string, text: string) => void
}) {
  const { docs, design, preview, open } = useContext(Context)
  const [active, editLabel] = useState("")
  const [expanded, set] = useState(false)
  const items = Object.values(docs)
    .filter((d) => d.data.nav === "yes")
    .sort(byOrder)
  function a(d: Doc, label = labels["nav_" + d.id] || d.title) {
    return (
      <a
        key={d.id}
        href={pathOf(d, docs)}
        draggable={editable ? false : undefined}
        title={editable ? "Double-click to edit label" : undefined}
        onDoubleClick={
          editable
            ? (e) => {
                e.preventDefault()
                e.stopPropagation()
                editLabel(d.id)
              }
            : undefined
        }
        onClick={(e) => {
          if (design || preview) {
            e.preventDefault()
            if (!design) open?.(d.id)
          }
        }}
      >
        {editable && active === d.id ? (
          <CanvasText
            initial={label}
            finish={(value) => {
              editLabel("")
              const text = value?.replace(/\s+/g, " ").trim()
              if (text && text !== label) commit(d.id, text)
            }}
          />
        ) : (
          label
        )}
      </a>
    )
  }
  return (
    <nav>
      {a(docs.home, labels.text)}
      <button aria-expanded={expanded} aria-label="Menu" onClick={() => set((v) => !v)}>
        ☰
      </button>
      <div className={expanded ? "expanded" : ""}>
        {items
          .filter((d) => d.id !== "home" && !d.data.parent)
          .map((d) => (
            <React.Fragment key={d.id}>
              {a(d)}
              {items.some((i) => i.data.parent === d.id) && (
                <details>
                  <summary>More</summary>
                  {items.filter((i) => i.data.parent === d.id).map((i) => a(i))}
                </details>
              )}
            </React.Fragment>
          ))}
      </div>
    </nav>
  )
}
function Results({ n, p, record, stack, locked }: Render & { n: Block; p: Dict }) {
  const { docs, design, preview } = useContext(Context)
  const StoreChoice = design || preview ? BuilderSelect : "select"
  const [q, set] = useState(""),
    [page, go] = useState(0)
  const size = Math.max(1, Number(p.limit) || 9)
  const [facets, filter] = useState<Dict>({})
  const articles = p.source === "article"
  const records = Object.values(docs).filter(
    (d) =>
      (d.kind === p.source || d.data.collection === p.source) &&
      d.id !== record.id &&
      (!p.filter || d.data[p.filter] === p.equals),
  )
  const items = articles
    ? queryArticles(records, q, facets, p.sort)
    : records
        .filter((d) =>
          [d.title, ...Object.values(d.data)].join(" ").toLowerCase().includes(q.toLowerCase()),
        )
        .sort((a, b) =>
          p.sort === "Title"
            ? a.title.localeCompare(b.title)
            : (b.data.date || "").localeCompare(a.data.date || ""),
        )
  const last = Math.max(0, Math.ceil(items.length / size) - 1)
  const current = Math.min(page, last)
  const filtered = !!q || Object.values(facets).some(Boolean)
  return (
    <>
      {articles && p.search === "yes" && (
        <div className="md-post-search">
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles…"
            value={q}
            onChange={(e) => {
              set(e.target.value)
              go(0)
            }}
          />
          {["category", "tags", "author"].map((key, i) => {
            const options = [
              ...new Set(
                records
                  .flatMap((d) =>
                    key === "tags" || key === "category" ? articleTags(d.data[key]) : [d.data[key]],
                  )
                  .filter(Boolean),
              ),
            ].sort()
            const label = ["All categories", "All tags", "All authors"][i]
            return (
              options.length > 0 && (
                <StoreChoice
                  key={key}
                  aria-label={label}
                  value={facets[key] || ""}
                  onChange={(e) => {
                    filter({ ...facets, [key]: e.target.value })
                    go(0)
                  }}
                >
                  <option value="">{label}</option>
                  {options.map((val) => (
                    <option key={val}>{val}</option>
                  ))}
                </StoreChoice>
              )
            )
          })}
          {filtered && (
            <button
              type="button"
              onClick={() => {
                set("")
                filter({})
                go(0)
              }}
            >
              Clear filters
            </button>
          )}
          <small role="status">
            {items.length} {items.length === 1 ? "article" : "articles"}
          </small>
        </div>
      )}
      {!articles && p.search === "yes" && (
        <input
          type="search"
          placeholder="Search…"
          aria-label="Search"
          value={q}
          onChange={(e) => {
            set(e.target.value)
            go(0)
          }}
        />
      )}
      {!articles && p.search === "yes" && (
        <div className="md-tabs">
          {[
            ...new Set(
              Object.values(docs)
                .filter((d) => d.kind === p.source || d.data.collection === p.source)
                .flatMap((d) => [d.data.category, d.data.author])
                .filter(Boolean),
            ),
          ]
            .slice(0, 20)
            .map((label) => (
              <button
                key={label}
                aria-pressed={q === label}
                onClick={() => {
                  set(q === label ? "" : label)
                  go(0)
                }}
              >
                {label}
              </button>
            ))}
        </div>
      )}
      <div className="md-results">
        {items.slice(current * size, (current + 1) * size).map((d) => (
          <div key={d.id}>
            {stack.includes(n.id) ? null : (
              <Blocks nodes={n.children} record={d} stack={[...stack, n.id]} locked={locked} />
            )}
          </div>
        ))}
      </div>
      {!items.length &&
        (design ? (
          <Blocks nodes={n.children} record={record} stack={stack} locked={locked} />
        ) : (
          p.empty || "No results"
        ))}
      {items.length > size && (
        <div className="md-tabs">
          <button disabled={!current} onClick={() => go(current - 1)}>
            Previous
          </button>
          <span aria-live="polite">
            {current + 1} / {last + 1}
          </span>
          <button disabled={current >= last} onClick={() => go(current + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  )
}
function Inquiry({ id, text, config }: { id: string; text: string; config: Dict }) {
  const { siteId, preview, design } = useContext(Context)
  const [state, set] = useState("")
  return (
    <form
      id="contact" className="md-inquiry"
      style={{"--form-radius":(config.formRadius||"8")+"px","--form-accent":config.formAccent||"var(--accent)","--form-font":config.formFont||"inherit"} as React.CSSProperties}
      onSubmit={async (e) => {
        e.preventDefault()
        const form = e.currentTarget
        const values=Object.fromEntries(new FormData(form))
        try{validateAnswers(config,values)}catch(e){return set((e as Error).message)}
        if (preview || design || siteId==="export") return set("Preview only · "+(config.success||"Message received."))
        set("Sending…")
        try {
          const res = await fetch("/api/studio/" + siteId, {
            method: "POST",
            body: JSON.stringify({ op: "form", id, ...values }),
          })
          if (!res.ok) throw Error()
          form.reset()
          set(config.success || "Message received.")
        } catch {
          set(config.failure || "Could not send. Please try again.")
        }
      }}
    >
      {formFields(config).map(f=>{
        const common={name:f.id,required:f.required,placeholder:f.placeholder,maxLength:fieldLimit(f)}
        const label=<span>{f.label||f.kind}{f.required&&<b aria-hidden="true"> *</b>}</span>
        return <label key={f.id} className={f.half?"md-half":""} data-kind={f.kind}>
          {f.kind!=="checkbox"&&label}
          {f.kind==="select"?<select name={f.id} required={f.required} defaultValue=""><option value="">{f.placeholder||"Choose…"}</option>{choices(f).map((v,i)=><option key={i}>{v}</option>)}</select>:
          f.kind==="textarea"?<textarea {...common} rows={4} minLength={f.id==="message"?minimum(config):undefined}/>:
          f.kind==="checkbox"?<><input name={f.id} type="checkbox" required={f.required} value="yes"/>{label}</>:
          <input {...common} type={f.kind} step={f.kind==="number"?"any":undefined}/>}
        </label>
      })}
      <input hidden name="company_url" autoComplete="off" />
      <button className="md-button" disabled={state === "Sending…"}>
        {text||"Send message"}
      </button>
      {state&&<output role="status">{state}</output>}
    </form>
  )
}
