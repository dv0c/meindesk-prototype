"use client"
import { inviteMember } from "@/lib/actions/team-actions"
import { importAgentFile, saveAgentPresets } from "./agentFiles"
import { marketSchema } from "./marketTemplate"
import { existingNavTargets, wantsMobileNav } from "./agentNavigation"
import { ReviewSummary } from "./ReviewSummary"
import { useText } from "./Preferences"
import { checkPreview } from "./AgentPreviewCheck"
import { previewPages, repairLayout } from "./agentLayout"
import { compactAgent, useAgentViewport } from "./useAgentViewport"
import { useAgentBudget } from "./useAgentBudget"
import { recent, allowance, estimate } from "../lib/agent-budget"
import { BuilderSelect } from "./BuilderSelect"
import { useAgentConnection } from "./useAgentConnection"
import { AgentMascot, AgentProgress } from "./AgentMascot"
import {
  ChatWelcome,
  UserMessage,
  AgentReply,
  AgentThread,
  useChatReply,
} from "./AgentChat"
import { useEffect, useRef, useState, Component, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  ArrowLeft,
  MessageSquarePlus,
  X,
  ArrowUp,
  Monitor,
  Tablet,
  Smartphone,
  Paperclip,
  Undo2,
  Redo2,
  Square,
  Plus,
  Check,
} from "lucide-react"
import { Sheet } from "./view"
import { PreviewCart } from "./Shop"
import { context, editFeedback, editIssue, plan, response, type LiveSettings } from "./agentPlan"
import { find, type Library } from "./model"
import { request, type useWorkspace } from "./useWorkspace"
import { persistAppearance } from "@/components/Settings/appearanceSync"
import "./agent-studio.css"

type Pin = { index: number; page: string; doc: string; layer: string; label: string; width: number }
type Message = { pin?: Pin; role: "assistant" | "user"; text: string; step?: boolean }
type Proposal = ReturnType<typeof plan> & { marketKey?: string; base: Library; previous: string }
type Props = {
  siteId: string
  workspace: ReturnType<typeof useWorkspace>
  current: string
  selected: string
  release: (id: string) => void
  rename: (title: string) => void
}
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p>Preview unavailable. Undo the change or select another page.</p>
    ) : (
      this.props.children
    )
  }
}
export function AgentStudio(props: Props) {
  return <EditorSession key={JSON.stringify([props.siteId, props.current])} {...props} />
}

function EditorSession({ siteId, workspace, current, selected, release, rename }: Props) {
  const t = useText()
  const { docs, change, save, status, undo, redo, travel, issue } = workspace
  const [preview, setPreview] = useState(true)
  const [embedded, embed] = useState(false)
  useEffect(() => embed(window !== window.top), [])
  const templateMode = siteId.startsWith("market-")
  const editorName = docs[current]?.kind === "widget" ? "Widget Editor" : "Page Builder"
  const [visible, show] = useState(false)
  useEffect(() => {
    if ((templateMode || editorName === "Widget Editor") && new URLSearchParams(location.search).get("agent") === "1") {
      setPreview(!compactAgent())
      show(true)
      const url = new URL(location.href)
      url.searchParams.delete("agent")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
  }, [templateMode, editorName])
  const ai = useAgentConnection(visible)
  const {
    config,
    configure,
    connection: { provider, model },
  } = ai
  const [auto, automatic] = useState(true)
  const [text, type] = useState("")
  const reply = useChatReply(type)
  const [messages, chat] = useState<Message[]>([])
  const [busy, work] = useState("")
  const [error, warn] = useState("")
  const [proposal, review] = useState<Proposal>()
  useEffect(() => {
    if (proposal) setPreview(true)
  }, [proposal])
  const [focus, view] = useState(current)
  const [width, size] = useState(0)
  const [picking, pick] = useState(false)
  const [pin, attach] = useState<Pin>()
  const surface = useRef<HTMLDivElement>(null)
  const [target, publish] = useState("")
  const file = useRef<HTMLInputElement>(null)
  const modal = useRef<HTMLDivElement>(null)
  const compact = useAgentViewport(modal, visible)
  const tail = useRef<HTMLDivElement>(null)
  const controller = useRef<AbortController | null>(null)
  const latest = useRef(docs)
  latest.current = docs
  const draft = proposal?.docs || docs
  const page = draft[focus] || draft.home || draft[current]
  const activePin = pin?.page === page.id ? pin : undefined
  const scrollToPin = useRef(false)
  const layerNodes = (id: string) =>
    surface.current?.querySelectorAll<HTMLElement>(
      '[data-layer="' + CSS.escape(id) + '"],[data-source-layer="' + CSS.escape(id) + '"]',
    )
  useEffect(() => {
    attach(undefined)
    pick(false)
  }, [visible])
  useEffect(() => {
    attach((previous) => (previous?.page === page.id ? previous : undefined))
    pick(false)
  }, [page.id])
  useEffect(() => {
    if (!activePin) return
    const node = layerNodes(activePin.layer)?.[activePin.index]
    if (!node) return
    if (scrollToPin.current) {
      node.scrollIntoView({ block: "center", inline: "nearest" })
      scrollToPin.current = false
    }
    node.dataset.agentPinned = "true"
    return () => {
      delete node.dataset.agentPinned
    }
  }, [activePin, draft, width])
  function chooseLayer(el: HTMLElement) {
    const layer = el.dataset.sourceLayer || el.dataset.layer
    if (!layer) return
    const doc = [page, docs[el.dataset.layer || ""], ...Object.values(docs)].find(
      (d) => d && find(d.nodes, layer),
    )
    const block = doc && find(doc.nodes, layer)
    if (!block || !doc) {
      warn("This layer is unavailable. Try its parent section.")
      return
    }
    warn("")
    attach({
      index: Array.from(layerNodes(layer) || []).indexOf(el),
      page: page.id,
      doc: doc.id,
      layer,
      label: block.name || block.type,
      width,
    })
    pick(false)
    if (compact) setPreview(false)
    modal.current?.querySelector<HTMLTextAreaElement>(".agent-compose textarea")?.focus()
  }
  function revisit(p: Pin) {
    if (!docs[p.page] || !docs[p.doc] || !find(docs[p.doc].nodes, p.layer)) {
      warn("This layer no longer exists.")
      return
    }
    scrollToPin.current = true
    setPreview(true)
    view(p.page)
    size(p.width)
    attach({ ...p })
    pick(false)
  }
  const step = (text: string) => chat((list) => [...list, { role: "assistant", text, step: true }])
  const note = (text: string) => chat((list) => [...list, { role: "assistant", text }])
  useEffect(() => {
    if (!visible) return
    const editor = document.querySelector<HTMLElement>(".ms.fr")
    const previous = document.activeElement
    const wasInert = editor?.inert
    if (editor) editor.inert = true
    if (!compactAgent()) modal.current?.querySelector("textarea")?.focus()
    return () => {
      controller.current?.abort()
      if (editor) editor.inert = !!wasInert
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [visible])
  useEffect(() => {
    tail.current?.scrollIntoView({ block: "nearest" })
  }, [visible, messages, busy, proposal, error])
  function close() {
    if (busy && (!controller.current || busy === "Saving changes…")) return
    controller.current?.abort()
    setPreview(true)
    show(false)
  }
  async function live(s: LiveSettings) {
    if (s.title !== undefined || s.description !== undefined) {
      const res = await fetch("/api/team/" + siteId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: s.title, description: s.description }),
      })
      if (!res.ok) throw Error("Website details could not be saved.")
      if (s.title) rename(s.title)
    }
    if (s.indexable !== undefined || s.favicon !== undefined || s.apple !== undefined || s.titleFormat !== undefined || s.social !== undefined) {
      if (
        !(await persistAppearance(siteId, {
          indexable: s.indexable,
          favicon: s.favicon,
          ...(s.apple!==undefined?{apple:s.apple}:{}),
          ...(s.titleFormat!==undefined?{titleFormat:s.titleFormat}:{}),
          social: s.social,
        }))
      )
        throw Error("Check your favicon and social image URLs.")
    }
  }
  async function upload(image: File) {
    work("Uploading image…")
    warn("")
    try {
      if (/\.json$/i.test(image.name)) {
        work("Checking template or motion pack…")
        if (image.size > 4000000) throw Error("Maximum JSON file size is 4 MB.")
        const imported = importAgentFile(await image.text(), docs, page.id)
        if (imported.changed.length) {
          const issues = await checkPreview(
            imported.docs,
            imported.changed,
            siteId,
            new AbortController().signal,
          )
          if (issues.length)
            note("Review template layout · " + issues[0].device + " · " + issues[0].problem)
        }
        review({ ...imported, base: docs, previous: page.id })
        view(imported.focus)
        return
      }
      const data = new FormData()
      data.set("file", image)
      const item = await request(workspace.url, data)
      window.dispatchEvent(new Event("bucket-changed"))
      type((v) => v + " " + item.src + " ")
    } catch (e) {
      warn((e as Error).message)
    } finally {
      work("")
    }
  }
  async function commit(p: Proposal) {
    if (latest.current !== p.base) {
      review(undefined)
      throw Error("This draft changed during the request. Ask again using the latest version.")
    }
    if (p.market) throw Error("Use the Marketplace review button.")
    work("Saving changes…")
    if (p.changed.length) {
      change((next) => {
        for (const id of p.changed) {
          if (p.docs[id]) next[id] = p.docs[id]
          else delete next[id]
        }
      })
      review(undefined)
      view(p.focus)
      for (const action of p.logs) step(action)
      await save("Agent edit")
      note("Draft saved · " + p.changed.length + " documents")
    }
    if (p.invite) {
      work("Sending invitation…")
      const result = await inviteMember(siteId, p.invite, p.inviteRole)
      if (!result.success) throw Error(result.error || "Could not invite member.")
      note("Invitation sent · " + p.invite + " · " + p.inviteRole)
    }
    if (p.presets.length) {
      work("Saving motion presets…")
      await saveAgentPresets(p.presets, siteId === "try")
      note("Saved to Motion Library · " + p.presets.length)
      if (p.community) {
        review(undefined)
        const posted = await fetch("/api/studio/motion-community", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "publish", id: p.presets[0].customId }),
        })
        if (!posted.ok) throw Error("Preset saved privately. Community publication failed.")
        note("Published to Community · " + p.presets[0].name)
      }
    }
    if (p.domain) {
      work("Applying domain change…")
      const { host, action, pair } = p.domain
      const url = "/api/site/" + siteId + "/domains"
      let token: string | undefined
      if (action !== "connect") {
        const current = await request(url)
        token = current.domains.find((row: { host: string }) => row.host === host)?.token
        if (!token) throw Error("Domain not found on this website.")
      }
      const result = await fetch(url, {
        method: action === "connect" ? "POST" : action === "disconnect" ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "connect" ? { domain: host, pair: pair === true } : { action, token },
        ),
      })
      if (!result.ok)
        throw Error(result.status >= 500 ? "Domain service unavailable." : await result.text())
      note(
        host +
          " · " +
          action +
          " accepted." +
          (action === "connect" ? " Copy the DNS records from Website settings → Domains." : ""),
      )
    }
    if (p.settings) {
      work("Updating website settings…")
      await live(p.settings)
      note("Website settings updated. These live changes are separate from draft undo.")
    }
    review(undefined)
    view(p.focus)
    if (p.publish) publish(p.publish)
  }
  const budget = useAgentBudget(reply.format(text), !!busy)
  async function send() {
    const prompt = reply.format(text)
    if (!prompt || busy || proposal) return
    const device = /^(?:show|preview|open) (desktop|tablet|mobile|phone)(?: preview)?[.!]?$/i.exec(prompt.trim())
    if (device) {
      const label = device[1].toLowerCase()
      size(label === "desktop" ? 0 : label === "tablet" ? 768 : 390)
      setPreview(true)
      chat((list) => [...list, { role: "user", text: prompt }, { role: "assistant", text: "Showing " + label + " preview." }])
      type("")
      reply.clear()
      return
    }
    if (ai.loading) return
    if (config || !ai.ready) {
      configure(true)
      return
    }
    if (activePin && (!docs[activePin.doc] || !find(docs[activePin.doc].nodes, activePin.layer))) {
      warn("Reselect this layer before sending.")
      return
    }
    pick(false)
    const history: Message[] = [
      ...messages,
      { role: "user", text: prompt, pin: activePin ? { ...activePin, width } : undefined },
    ]
    chat(history)
    type("")
    reply.clear()
    warn("")
    publish("")
    const task = new AbortController()
    controller.current = task
    work("Reading the project…")
    try {
      const needsMedia =
        /image|photo|gallery|picture|asset|media|logo|banner|cover|εικ[οό]ν|φωτο|λογ[οό]τυπ|eikon|foto/i.test(
          prompt,
        )
      const assets = needsMedia && !templateMode ? await request(workspace.url + "?get=assets").catch(() => []) : []
      const media = assets.slice(0, 20).map((a: { id: string; name: string; alt: string }) => ({
        name: a.name?.slice(0, 80),
        alt: a.alt?.slice(0, 80),
        src: "/api/studio/" + siteId + "/images/" + a.id,
      }))
      let reads: string[] = []
      const needsNav = wantsMobileNav(prompt)
      const priorLinks = needsNav ? existingNavTargets(docs) : []
      const navHint = "Use mobileNav alone with links containing 2-5 distinct page IDs from the index. It installs one fixed SVG bar across every page. Include home by default. Preserve current links unless told otherwise: " + JSON.stringify(priorLinks)
      let feedback = needsNav ? navHint : ""
      let corrections = 0
      step(
        "Read " +
          Object.keys(docs).length +
          " documents in the index · " +
          media.length +
          " images",
      )
      for (let turn = 0; turn < 4; turn++) {
        task.signal.throwIfAborted()
        work(turn ? "Checking the next step…" : "Working on your request…")
        const turns = history
          .filter((m) => !m.step)
          .slice(-10)
          .map((m) => ({
            role: m.role,
            text: (
              (m.pin
                ? "Canvas comment " +
                  JSON.stringify({
                    doc: m.pin.doc,
                    layer: m.pin.layer,
                    device:
                      m.pin.width === 390 ? "phone" : m.pin.width === 768 ? "tablet" : "desktop",
                  }) +
                  "\n"
                : "") + m.text
            ).slice(0, 12000),
          }))
        const conversation = recent(turns.slice(0, -1), turns[turns.length - 1], budget.limit)
        const space = allowance(budget.limit, conversation) - estimate(feedback)
        if (space < 400)
          throw Error(
            "Not enough space for the project. Increase the context window or shorten the message.",
          )
        if (feedback) conversation.push({ role: "user", text: feedback })
        const result = await fetch(workspace.url + "/agent", {
          method: "POST",
          signal: task.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            window: budget.limit,
            model: model.trim(),
            conversation,
            context: context(
              docs,
              page.id,
              reads,
              activePin?.layer || (page.id === current ? selected : ""),
              media,
              space,
              prompt,
              activePin?.doc,
            ),
          }),
        })
        budget.record(result)
        const json = await result.json()
        task.signal.throwIfAborted()
        if (!result.ok && /^Invalid JSON response/.test(json.error) && turn < 3 && ++corrections <= 2) {
          feedback = needsNav ? navHint : "Invalid JSON. Return a concise, complete JSON object with message and actions."
          step("Retrying incomplete JSON…")
          continue
        }
        if (!result.ok) throw Error(json.error || "The agent could not complete this request.")
        if (templateMode && Array.isArray(json?.actions) && json.actions.some((a:{op:string}) =>
          ["dashboard","settings","domain","invite","preset","marketTemplate","customWidget"].includes(a?.op)))
          throw Error("Only native template edits are available here.")
        if (json?.actions?.length === 1 && json.actions[0]?.op === "dashboard") {
          note("Open the dashboard agent for this task.")
          return
        }
        const parsed = response.safeParse(json)
        if (!parsed.success) {
          const issue = editIssue(parsed.error)
          feedback = editFeedback(issue.message + " at " + issue.path.join("."))
          if (turn === 3 || ++corrections > 2)
            throw Error("No changes made. " + issue.message.slice(0, 160))
          step("Correcting an invalid edit…")
          continue
        }
        const { actions, message } = parsed.data
        if (actions.some((a) => a.op === "read")) {
          const nextReads = actions
            .flatMap((a) => (a.op === "read" && a.doc && docs[a.doc] ? [a.doc] : []))
            .slice(0, 4)
          if (!nextReads.length || nextReads.every((id) => reads.includes(id)))
            throw Error(
              "No new documents to inspect. Select a layer or increase the context window.",
            )
          reads = nextReads
          step("Inspecting " + reads.map((id) => docs[id].title).join(", "))
          feedback = "Requested documents included. Complete the original request now."
          continue
        }
        const usingNav = actions.some(a => a.op === "mobileNav")
        if (usingNav && !needsNav)
          throw Error("The mobileNav action requires an explicit all-page request.")
        if (needsNav && (!usingNav || actions.length !== 1)) {
          if (turn === 3) throw Error("Incomplete navigation plan. No changes were made.")
          feedback = navHint
          step("Requesting coverage for every page…")
          continue
        }
        let p: Proposal
        try {
          p = { ...plan(docs, page.id, actions), base: docs, previous: page.id }
        } catch (error) {
          if (!(error instanceof Error) ||
            !/^(Use distinct existing page IDs|Select a widget for |Invalid link:|Unsupported (field|binding):|Unknown document:|Layer not found|Invalid parent layer|Use plain CSS|Use unique layer references)/.test(error.message))
            throw error
          if (turn === 3 || ++corrections > 2) throw error
          feedback = needsNav ? navHint + " " + error.message : editFeedback(error.message)
          step("Correcting an invalid edit…")
          continue
        }
        if (p.market) {
          if (siteId === "try") throw Error("Open a saved website to submit templates.")
          work("Checking template · Desktop · Tablet · Mobile…")
          const pages = Object.values(p.docs)
            .filter((d) => d.kind === "page")
            .map((d) => d.id)
          const issues = await checkPreview(p.docs, pages, siteId, task.signal)
          task.signal.throwIfAborted()
          if (issues.length) {
            if (turn === 3) throw Error("Template layout needs revision. Nothing was published.")
            feedback =
              "Regenerate the complete marketTemplate with shorter content to fix: " +
              JSON.stringify(issues.slice(0, 3))
            continue
          }
          step("Checked " + pages.length + " pages · Desktop · Tablet · Mobile")
          note(
            "Private preview. Review the pages, name and description before publishing to Marketplace.",
          )
          view("home")
          review({ ...p, marketKey: crypto.randomUUID() })
          return
        }
        if (p.community && siteId === "try") throw Error("Sign in to publish animations.")
        let warning = ""
        if (p.navigation) {
          const { pages } = p.navigation
          work("Checking mobile navigation on " + pages.length + " pages…")
          const issues = await checkPreview(p.docs, pages, siteId, task.signal, p.sources, p.navigation)
          if (issues.some(i => i.id === p.navigation?.id)) throw Error("Navigation layout failed. No changes were made.")
          step("Verified fixed SVG navigation and links · " + pages.length + "/" + pages.length + " pages · 390, 768, 1440 px")
        } else if (p.changed.length) {
          const pages = previewPages(p.docs, p.changed, page.id)
          try {
            for (let attempt = 0; attempt <= 2; attempt++) {
              work("Checking desktop · tablet · mobile…")
              const issues = await checkPreview(p.docs, pages, siteId, task.signal, p.sources)
              task.signal.throwIfAborted()
              if (!issues.length) {
                warning = ""
                step("Layout checked · Desktop 1440 · Tablet 768 · Mobile 390")
                break
              }
              warning =
                "Layout needs review · " +
                issues
                  .slice(0, 4)
                  .map((i) => p.docs[i.page].title + " / " + i.device + " · " + i.problem)
                  .join(" • ")
              const targets = issues.filter((i) => p.changed.includes(i.doc) && i.id).slice(0, 6)
              if (attempt === 2 || !targets.length) break
              work("Repairing layout… " + (attempt + 1) + "/2")
              const conversation = [
                {
                  role: "user" as const,
                  text:
                    "Fix these measured preview problems. Only return layer actions with explicit doc, id and styles for the reported device. Preserve content, visibility and design. Use CSS sizing, wrapping and spacing. " +
                    JSON.stringify(targets),
                },
              ]
              const first = targets[0]
              const res = await fetch(workspace.url + "/agent", {
                method: "POST",
                signal: task.signal,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  provider,
                  model: model.trim(),
                  window: budget.limit,
                  conversation,
                  context: context(
                    p.docs,
                    first.doc,
                    [],
                    first.id,
                    [],
                    allowance(budget.limit, conversation),
                    "",
                    first.doc,
                  ),
                }),
              })
              budget.record(res)
              if (!res.ok) break
              const fix = repairLayout(p.docs, p.focus, targets, await res.json())
              task.signal.throwIfAborted()
              if (!fix.changed.length) break
              p.docs = fix.docs
              p.logs.push(...fix.logs)
              step("Adjusted responsive styles · rechecking all sizes")
            }
          } catch {
            task.signal.throwIfAborted()
            warning ||= "Preview check incomplete. Review the draft before applying."
          }
        }
        task.signal.throwIfAborted()
        if (latest.current !== docs) throw Error("Draft changed. Run the request again.")
        note(
          warning ||
            (p.invite
              ? "Review the invitation before sending."
              : p.community
                ? "Review public Community publication."
                : p.navigation ? "Mobile navigation checked on every page." : message || "Ready."),
        )
        view(p.focus)
        if (warning || p.settings || p.review || (!auto && p.changed.length)) review(p)
        else await commit(p)
        return
      }
      throw Error("Inspection limit reached. Try selecting a specific page.")
    } catch (e) {
      if (task.signal.aborted) note("Stopped.")
      else {
        warn((e as Error).message)
        type(prompt)
      }
    } finally {
      work("")
      controller.current = null
    }
  }
  if (embedded) return null
  return (
    <>
      <button
        type="button"
        className="agent-launch"
        aria-label={editorName + " agent"}
        title={editorName + " agent"}
        aria-expanded={visible}
        onClick={() => {
          if (visible) return close()
          setPreview(!compactAgent())
          view(proposal?.focus || current)
          show(true)
        }}
      >
        <AgentMascot />
      </button>
      {visible &&
        createPortal(
          <div
            ref={modal}
            className="agent-studio agent-dock agent-editor"
            data-preview={preview}
            role="region"
            aria-label={editorName + " workspace"}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key !== "Escape" || e.defaultPrevented) return
              if (picking) pick(false)
              else if (compact && preview) setPreview(false)
              else close()
            }}
          >
            <div className="agent-layout">
              <aside className="agent-side">
                <header>
                  <button title="Back to editor" onClick={close}>
                    <ArrowLeft />
                  </button>

                  {messages.length > 0 && (
                    <AgentMascot busy={!!busy} review={!!proposal} done={!error && !issue} />
                  )}
                  <strong>{templateMode ? "Template agent" : editorName}</strong>
                  <button title="Toggle preview" aria-pressed={preview} onClick={() => setPreview(!preview)}>
                    <Monitor />
                  </button>
                  {budget.button}
                  <button
                    title="New chat"
                    disabled={!!busy || !!proposal}
                    onClick={() => {
                      attach(undefined)
                      pick(false)
                      budget.reset()
                      chat([])
                      type("")
                      reply.clear()
                      warn("")
                      publish("")
                    }}
                  >
                    <Plus />
                  </button>
                </header>

                {budget.panel}
                {ai.form}
                <AgentThread onReply={reply.reply}>
                  {!messages.length && !config && <ChatWelcome greeting={"Build " + page.title} type={type} />}
                  {messages.map((m, i) => (
                    <div key={i} className={m.step ? "agent-step" : "agent-msg " + m.role}>
                      {m.step && <Check />}
                      {!m.step && m.role === "assistant" ? (
                        <AgentReply text={m.text} />
                      ) : m.role === "user" ? (
                        <>
                          {m.pin && (
                            <button
                              className="agent-pin-link"
                              disabled={!!busy || !!proposal}
                              onClick={() => revisit(m.pin!)}
                            >
                              <MessageSquarePlus />
                              {m.pin.label}
                            </button>
                          )}
                          <UserMessage text={m.text} />
                        </>
                      ) : (
                        m.text
                      )}
                    </div>
                  ))}
                  {busy && <AgentProgress status={busy} />}
                  {proposal && (
                    <div className="agent-review agent-edit-review">
                      <ReviewSummary proposal={proposal} />
                      {proposal.market && (
                        <div className="agent-market-review">
                          <small>
                            {proposal.market.pages.length} pages · Your current site stays
                            unchanged
                          </small>
                          {(["name", "description"] as const).map((field) => {
                            const Field = field === "name" ? "input" : "textarea"
                            return (
                              <label key={field}>
                                {field === "name" ? "Listing name" : "Description"}
                                <Field
                                  disabled={!!busy}
                                  value={proposal.market![field]}
                                  maxLength={field === "name" ? 70 : 500}
                                  onChange={(e) =>
                                    review({
                                      ...proposal,
                                      market: { ...proposal.market!, [field]: e.target.value },
                                    })
                                  }
                                />
                              </label>
                            )
                          })}
                        </div>
                      )}
                      {!proposal.navigation && proposal.logs.map((l, i) => (
                        <p key={i}>{l}</p>
                      ))}
                      {proposal.invite && <p>Invite as {proposal.inviteRole} · {proposal.invite}</p>}
                      {proposal.presets.length > 0 && (
                        <p>
                          {proposal.community
                            ? "Save and publish publicly to Community"
                            : "Save to Motion Library"}{" "}
                          · {proposal.presets.map((p) => p.name).join(", ")}
                        </p>
                      )}
                      {proposal.sources.map((code, i) => (
                        <details key={i}>
                          <summary>Review widget code · scripts run after Apply</summary>
                          <pre
                            style={{
                              maxHeight: 220,
                              overflow: "auto",
                              whiteSpace: "pre-wrap",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {code}
                          </pre>
                        </details>
                      ))}
                      {proposal.domain && (
                        <p>
                          Live domain · {proposal.domain.action} {proposal.domain.host}
                          {proposal.domain.pair ? " (root and www)" : ""}
                        </p>
                      )}
                      {proposal.settings && (
                        <>
                          <strong>Live website settings</strong>
                          {Object.entries(proposal.settings)
                            .filter(([k]) => k !== "op")
                            .map(([k, v]) => (
                              <p key={k}>
                                {k} → {String(v)}
                              </p>
                            ))}
                        </>
                      )}
                      <div className="agent-review-actions">
                        <button
                          disabled={!!busy}
                          onClick={() => {
                            review(undefined)
                            view(proposal.previous)
                            note("Changes discarded.")
                          }}
                        >
                          {t("Discard")}
                        </button>
                        <button
                          disabled={!!busy}
                          className="agent-primary"
                          onClick={async () => {
                            warn("")
                            try {
                              if (proposal.market) {
                                const template = marketSchema.safeParse(proposal.market)
                                if (!template.success) throw Error("Enter a name and description.")
                                work("Publishing template…")
                                const res = await fetch("/api/studio/market-templates", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    siteId,
                                    key: proposal.marketKey,
                                    template: template.data,
                                    approved: true,
                                  }),
                                })
                                if (!res.ok)
                                  throw Error(
                                    "Marketplace upload failed. Review the template and retry.",
                                  )
                                note("Published to Marketplace · " + template.data.name)
                                view(proposal.previous)
                                review(undefined)
                              } else await commit(proposal)
                            } catch (e) {
                              warn((e as Error).message)
                            } finally {
                              work("")
                            }
                          }}
                        >
                          <Check aria-hidden />
                          {proposal.market
                            ? "Approve & publish to Marketplace"
                            : proposal.invite
                              ? "Send invitation"
                              : proposal.community
                                ? "Publish to Community"
                                : t("Apply")}
                        </button>
                      </div>
                    </div>
                  )}
                  {(error || issue) && <p role="alert">{error || issue}</p>}
                  <div ref={tail} />
                </AgentThread>
                <div className="agent-compose" onKeyDownCapture={reply.keys}>
                  {activePin && (
                    <div className="agent-quote">
                      <button
                        title="Locate layer"
                        onClick={() => revisit({ ...activePin, width })}
                      >
                        <MessageSquarePlus />
                        <span>
                          {activePin.label} ·{" "}
                          {width === 390 ? "Phone" : width === 768 ? "Tablet" : "Desktop"}
                        </span>
                      </button>
                      <button
                        title="Remove layer"
                        disabled={!!busy}
                        onClick={() => attach(undefined)}
                      >
                        <X />
                      </button>
                    </div>
                  )}
                  {reply.bar}
                  <textarea
                    rows={2}
                    maxLength={reply.bar ? 8500 : 12000}
                    aria-label="Message agent"
                    placeholder={activePin ? "Comment on this layer…" : "Describe a section or a change to this page…"}
                    disabled={!!proposal || !!busy}
                    value={text}
                    onChange={(e) => type(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault()
                        void send()
                      }
                    }}
                  />
                  <input
                    hidden
                    ref={file}
                    type="file"
                    accept="image/png,image/webp,image/jpeg,image/gif,image/avif,.json"
                    onChange={(e) => {
                      const image = e.target.files?.[0]
                      e.target.value = ""
                      if (image) void upload(image)
                    }}
                  />
                  <div>
                    <button
                      title="Attach canvas layer"
                      aria-label="Attach canvas layer"
                      aria-pressed={picking}
                      disabled={!!busy || !!proposal}
                      onClick={() => { setPreview(true); pick(!picking) }}
                    >
                      <MessageSquarePlus />
                    </button>
                    {!templateMode && <button
                      title="Upload an image, template JSON or motion pack"
                      disabled={!!busy || !!proposal}
                      onClick={() => file.current?.click()}
                    >
                      <Paperclip />
                    </button>}
                    <button
                      disabled={!!busy}
                      title="Switch between automatic draft edits and review"
                      onClick={() => automatic(!auto)}
                    >
                      {auto ? "Auto edit" : "Review edits"}
                    </button>
                    {ai.button(!!busy)}
                    {busy ? (
                      <button
                        disabled={!controller.current || busy === "Saving changes…"}
                        title="Stop"
                        onClick={() => controller.current?.abort()}
                      >
                        <Square />
                      </button>
                    ) : (
                      <button
                        title="Send"
                        className="agent-primary"
                        disabled={ai.loading || !text.trim() || !!proposal}
                        onClick={() => void send()}
                      >
                        <ArrowUp />
                      </button>
                    )}
                  </div>
                </div>
              </aside>
              <section className="agent-stage">
                <header>
                  {compact && <button title="Back to chat" onClick={()=>{pick(false);setPreview(false)}}><ArrowLeft /> Chat</button>}
                  <BuilderSelect
                    aria-label="Preview document"
                    value={page.id}
                    onChange={(e) => view(e.target.value)}
                  >
                    {Object.values(draft)
                      .filter((d) => (proposal?.market ? d.kind === "page" : d.kind !== "site"))
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title} · {d.kind}
                        </option>
                      ))}
                  </BuilderSelect>
                  <div>
                    {[Monitor, Tablet, Smartphone].map((Icon, i) => (
                      <button
                        key={i}
                        title={["Desktop", "Tablet", "Phone"][i]}
                        aria-pressed={width === [0, 768, 390][i]}
                        onClick={() => size([0, 768, 390][i])}
                      >
                        <Icon />
                      </button>
                    ))}
                  </div>
                  <button
                    title="Comment on canvas"
                    aria-label="Comment on canvas"
                    aria-pressed={picking}
                    disabled={!!busy || !!proposal}
                    onClick={() => { setPreview(true); pick(!picking) }}
                  >
                    <MessageSquarePlus />
                  </button>
                  <small>{proposal ? "Proposed" : status || "Draft"}</small>
                  <button
                    title="Undo"
                    disabled={!undo.length || !!busy || !!proposal}
                    onClick={() => {
                      travel(true)
                      note("Draft edit undone.")
                    }}
                  >
                    <Undo2 />
                  </button>
                  <button
                    title="Redo"
                    disabled={!redo.length || !!busy || !!proposal}
                    onClick={() => {
                      travel(false)
                      note("Draft edit restored.")
                    }}
                  >
                    <Redo2 />
                  </button>
                  <button
                    disabled={!!busy || !!proposal}
                    className="agent-primary"
                    onClick={() => {
                      close()
                      release(target && docs[target] ? target : page.id)
                    }}
                  >
                    {templateMode ? "Review update" : target ? "Review publish" : "Publish"}
                  </button>
                </header>
                <div className="agent-surface">
                  {picking && (
                    <button className="agent-pin-hint" onClick={() => pick(false)}>
                      Select a layer to comment <X size={14} />
                    </button>
                  )}
                  <div
                    className="agent-page pv-frame"
                    data-picking={picking}
                    onPointerDownCapture={(e) => {
                      if (picking) {
                        e.preventDefault()
                        e.stopPropagation()
                      }
                    }}
                    onClickCapture={(e) => {
                      if (!picking) return
                      e.preventDefault()
                      e.stopPropagation()
                      const el = (e.target as Element).closest<HTMLElement>("[data-layer]")
                      if (el) chooseLayer(el)
                    }}
                    style={{ width: width || "100%" }}
                    key={page.id}
                  >
                    <div className="pv-scroll" ref={surface}>
                      <PreviewBoundary>
                        <PreviewCart>
                          <Sheet
                            preview
                            siteId={siteId}
                            pendingWidgetSources={proposal?.sources}
                            docs={draft}
                            page={page}
                            open={(id) => {
                              if (draft[id]) view(id)
                            }}
                          />
                        </PreviewCart>
                      </PreviewBoundary>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
