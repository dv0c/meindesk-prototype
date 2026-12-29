"use client"
import { useAgentViewport } from "./useAgentViewport"
import { useAgentBudget } from "./useAgentBudget"
import { recent, allowance, estimate } from "../lib/agent-budget"
import { useAgentConnection } from "./useAgentConnection"
import { AgentMascot, AgentProgress } from "./AgentMascot"
import { Plus, Search, History, Trash2, ArrowRight, SquarePen, PanelRight, Maximize2, Minimize2, Mic } from "lucide-react"
import { ChatWelcome, UserMessage, AgentReply, AgentThread, useChatReply } from "./AgentChat"
import { createContext, memo, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { X, ArrowUp, Check, Square } from "lucide-react"
import { dashboardCommand, dashboardSuggestions, inspectDashboard, localPath, nextStep, prepare, routes } from "./dashboardActions"
import "./agent-studio.css"
import "./dashboard-agent.css"

import { readChats, saveChat, type Conversation, type Entry } from "./dashboardHistory"

type Approval = { message: string; manual: boolean; accept: () => void }
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type AgentPage = {
  siteId?: string
  name?: string
  beforeLeave?: () => Promise<boolean>
}
type Mount = AgentPage & { shell: HTMLElement; trigger: HTMLButtonElement }
const AgentContext = createContext<{
  register: (mount: Mount | null) => void
  toggle: () => void
  active: boolean
} | null>(null)

export function DashboardAgent({ name, siteId, beforeLeave }: AgentPage) {
  const agent = useContext(AgentContext)
  const register = agent?.register
  const trigger = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button = trigger.current
    const shell = button?.closest(".ws")?.querySelector<HTMLElement>(".ws-body")
    if (!register || !button || !shell || window !== window.top) return
    register({ shell, trigger: button, name, siteId, beforeLeave })
    return () => register(null)
  }, [register, name, siteId, beforeLeave])
  if (!agent) return null
  return (
    <button ref={trigger} aria-expanded={agent.active} className="agent-launch"
      aria-label="Dashboard agent" title="Dashboard agent" data-agent-ignore
      type="button" onClick={agent.toggle}>
      <AgentMascot />
    </button>
  )
}

// Keep the conversation mounted above the route segments that own WorkspaceFrame.
export function DashboardAgentProvider({ children, accountId }: { children: ReactNode; accountId?: string }) {
  const historyKey = accountId ? "meindesk:dashboard-chats:v1:" + accountId : undefined
  const [chats, setChats] = useState<Conversation[]>(() => readChats(historyKey))
  useEffect(() => {
    if (!historyKey) return
    try { localStorage.setItem(historyKey, JSON.stringify(chats)) } catch { /* Memory only when storage is unavailable. */ }
  }, [chats, historyKey])
  const [mount, register] = useState<Mount | null>(null)
  const { shell, siteId, name, beforeLeave } = mount || {}
  const panel = useRef<HTMLDivElement>(null)
  const activeRun = useRef<AbortController | null>(null)
  const router = useRouter()
  const page = useRef(mount)
  const navigation = useRef(router)
  const route = usePathname() + "?" + useSearchParams().toString()
  const [agentName, setAgentName] = useState<string>()
  const [mode, setMode] = useState<"closed" | "quick" | "side" | "wide">("closed")
  const [closing, setClosing] = useState(false)
  const sidebar = shell?.querySelector<HTMLElement>(".dash-agent-slot")
  const [draft, setDraft] = useState("")
  const [submit, setSubmit] = useState(false)
  const host = mode === "side" || mode === "wide"
  const compact = useAgentViewport(panel, host)
  useLayoutEffect(() => {
    page.current = mount
    navigation.current = router
  }, [mount, router])
  useLayoutEffect(() => {
    activeRun.current?.abort()
    setMode((current) => current === "wide" ? "side" : current)
  }, [route])
  useLayoutEffect(() => {
    const dock = panel.current
    if (!shell || !host || !dock) return
    const main = shell.querySelector(":scope > .ws-main")
    const nav = shell.querySelector(":scope > .ws-nav")
    const workspace = shell.closest(".ws")
    const theme = () => { dock.dataset.mode = workspace?.getAttribute("data-mode") || "light" }
    theme()
    const themes = new MutationObserver(theme)
    if (workspace) themes.observe(workspace, { attributes: true, attributeFilter: ["data-mode"] })
    shell.dataset.agentPanel = closing ? "closing" : mode
    function align() {
      if (!shell || !dock) return
      const box = shell.getBoundingClientRect()
      if (!box.width) return
      // Compact navigation expands over the main column on hover or keyboard focus.
      const left = Math.max(box.left, main?.getBoundingClientRect().left ?? 0, nav?.getBoundingClientRect().right ?? 0)
      dock.style.top = box.top + "px"
      dock.style.right = innerWidth - box.right + "px"
      dock.style.height = box.height + "px"
      dock.style.setProperty("--available", box.right - left + "px")
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(shell)
    if (main) observer.observe(main)
    if (nav) observer.observe(nav, { box: "border-box" })
    return () => {
      themes.disconnect()
      observer.disconnect()
      delete shell.dataset.agentPanel
    }
  }, [host, shell, mode, closing])
  const navigate = useCallback(async (url: string) => {
    if (!localPath(url, location.origin)) return
    const destination = new URL(url, location.origin)
    const current = page.current
    if (current?.beforeLeave && !(await current.beforeLeave())) return
    if (current !== page.current) return
    setMode("side")
    if (destination.href !== location.href)
      navigation.current.push(destination.pathname + destination.search + destination.hash)
  }, [])
  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => {
      setMode("closed")
      setClosing(false)
      setDraft("")
      setSubmit(false)
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 210)
    return () => clearTimeout(timer)
  }, [closing])
  async function open(send = false, target: "wide" | "side" = "side") {
    if (!host && beforeLeave && !(await beforeLeave())) return
    setClosing(false)
    if (!host) {
      setAgentName(name)
      setSubmit(send)
    }
    setMode(target)
  }
  const exit = useCallback(() => {
    setClosing(true)
    page.current?.trigger.focus()
  }, [])
  const resize = useCallback(() => setMode((m) => m === "wide" ? "side" : "wide"), [])
  return (
    <AgentContext.Provider value={{ register, active: host, toggle: () => host ? exit() : void open() }}>
      {children}
      {sidebar && createPortal(
        <div className="dash-nav-agent" data-active={!!host && !closing}>
          <button type="button" aria-label="Ask Agent" title="Ask Agent"
            onClick={() => mode === "wide" ? exit() : void open(false, "wide")}>
            <AgentMascot /><span>Ask Agent</span>
          </button>
          <button type="button" aria-label="Open on the right side" title="Open on the right side"
            onClick={() => void open()}><PanelRight /></button>
        </div>, sidebar)}
      {shell && !host && createPortal(
        <QuickAsk siteId={siteId} expanded={mode === "quick"} draft={draft} setDraft={setDraft}
          toggle={(show) => setMode(show ? "quick" : "closed")} open={open} />, shell)}
      {host && (
        <div ref={panel} className="agent-studio agent-dock dash-panel" data-wide={mode === "wide"} data-closing={closing} inert={closing} data-agent-ignore
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === "Escape" && !e.defaultPrevented) exit()
          }}>
          <DashboardPilot compact={compact} chats={chats} setChats={setChats} navigate={navigate} run={activeRun} closing={closing} page={page} exit={exit} draft={draft} submit={submit}
            name={agentName} wide={mode === "wide"} resize={resize} />
        </div>)}
    </AgentContext.Provider>
  )
}

const DashboardPilot = memo(function DashboardPilot({ compact, chats, setChats, run, navigate, closing, page, exit, draft, submit, name, wide, resize }: {
  chats: Conversation[]
  setChats: React.Dispatch<React.SetStateAction<Conversation[]>>
  run: RefObject<AbortController | null>
  navigate: (url: string) => Promise<void>
  page: RefObject<Mount | null>
  exit: () => void
  closing: boolean
  draft: string
  submit: boolean
  name?: string
  compact: boolean
  wide: boolean
  resize: () => void
}) {
  const ai = useAgentConnection()
  const { connection, config, configure } = ai
  const [input, type] = useState(draft)
  const pending = useRef(submit)
  useEffect(() => {
    if (!pending.current || (ai.loading && !dashboardCommand(page.current?.siteId, draft))) return
    pending.current = false
    void send()
  }, [ai.loading])
  const reply = useChatReply(type)
  const [entries, log] = useState<Entry[]>([])
  const [chatId, changeChat] = useState(() => crypto.randomUUID())
  const [search, filter] = useState("")
  const [drawer, showDrawer] = useState(false)
  const dirty = useRef(false)
  useEffect(() => {
    if (!dirty.current) return
    dirty.current = false
    setChats(previous => saveChat(previous, chatId, entries))
  }, [entries, chatId, setChats])
  useEffect(() => { if (!wide) showDrawer(false) }, [wide])
  const [status, progress] = useState("")
  const [approval, ask] = useState<Approval>()
  const tail = useRef<HTMLDivElement>(null)
  const busy = !!status
  function add(kind: Entry["kind"], text: string) {
    const siteId = page.current?.siteId
    dirty.current = true
    log((prev) => [...prev, { kind, text, siteId }])
  }
  useEffect(() => {
    tail.current?.scrollIntoView({ block: "nearest" })
  }, [entries, status, approval])
  useEffect(
    () => () => {
      run.current?.abort()
    },
    [],
  )
  useEffect(() => { if (closing) run.current?.abort() }, [closing])
  function stop() {
    run.current?.abort()
  }
  function approve(message: string, manual: boolean, signal: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
      signal.throwIfAborted()
      const cancel = () => reject(signal.reason)
      signal.addEventListener("abort", cancel, { once: true })
      progress(manual ? "Waiting for your input" : "Waiting for approval")
      ask({
        message,
        manual,
        accept: () => {
          signal.removeEventListener("abort", cancel)
          ask(undefined)
          resolve()
        },
      })
    })
  }
  async function waitForScreen(signal: AbortSignal) {
    for (let i = 0; i < 100; i++) {
      await pause(150)
      signal.throwIfAborted()
      const doc = document
      if (
        doc.readyState !== "loading" &&
        doc.querySelector("main, .ms, .ws, form, [role=main]") &&
        !doc.querySelector('.ws[data-loading="true"]')
      ) {
        await pause(350)
        signal.throwIfAborted()
        return
      }
    }
    throw Error("Dashboard did not finish loading. Check the dashboard and try again.")
  }
  const budget = useAgentBudget(reply.format(input), busy)
  function switchChat(chat?: Conversation) {
    if (busy) return
    dirty.current = false
    budget.reset()
    changeChat(chat?.id ?? crypto.randomUUID())
    log(chat?.entries ?? [])
    type("")
    reply.clear()
    filter("")
    showDrawer(false)
    configure(false)
    requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>(".dash-panel textarea")?.focus())
  }
  async function send() {
    const task = reply.format(input)
    if (!task || run.current || config) return
    if (!page.current) return
    const { siteId } = page.current
    const command = dashboardCommand(siteId, task)
    if (command) {
      add("user", task)
      type("")
      reply.clear()
      if (command.url) {
        add("step", "Open " + command.label)
        await navigate(command.url)
      } else add("assistant", "Select a website first to open " + command.label + ".")
      return
    }
    if (ai.loading) return
    if (!ai.ready) {
      configure(true)
      return
    }
    const controller = new AbortController()
    run.current = controller
    const signal = controller.signal
    const steps: string[] = []
    const history = entries
      .filter((e) => e.siteId === siteId && (e.kind === "user" || e.kind === "assistant"))
      .slice(-6)
      .map((e) => ({
        role: e.kind === "user" ? ("user" as const) : ("assistant" as const),
        text: e.text,
      }))
    const record = (text: string) => {
      steps.push(text)
      add("step", text)
    }
    const conversation = recent(history, { role: "user", text: task }, budget.limit)
    const space = allowance(budget.limit, conversation, true)
    let offset = 0
    let previous = ""
    add("user", task)
    type("")
    reply.clear()
    try {
      if (space < 550) throw Error("Increase the context window or shorten the message.")
      progress("Reading dashboard…")
      await waitForScreen(signal)
      for (let i = 1; i <= 20; i++) {
        signal.throwIfAborted()
        const snapshot = inspectDashboard(document, offset)
        const map = snapshot.site ? snapshot.routeMap : routes(siteId)
        const ui = {
          ...snapshot.ui,
          headings: snapshot.ui.headings.slice(0, 10),
          routes: Object.keys(map),
          progress: steps.slice(-6),
        }
        while (estimate(JSON.stringify(ui)) > space) {
          if (ui.controls.length > 1) {
            ui.controls = ui.controls.slice(0, Math.floor(ui.controls.length * 0.75))
            ui.more = true
          } else if (ui.headings.length > 1) ui.headings.pop()
          else if (ui.progress.length > 1) ui.progress.shift()
          else throw Error("Dashboard control too large for this window. Choose a larger context.")
        }
        progress("Step " + i + " · Checking " + ui.controls.length + " controls")
        const result = await fetch("/api/dashboard/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            ...connection,
            conversation,
            window: budget.limit,
            context: JSON.stringify(ui),
          }),
        })
        budget.record(result)
        const data = await result.json()
        if (!result.ok) throw Error(data.error || "Agent request failed.")
        const parsed = nextStep.safeParse(data)
        if (!parsed.success) throw Error("Invalid dashboard action. No action was taken.")
        const step = parsed.data
        signal.throwIfAborted()
        if (snapshot.doc !== document || snapshot.url !== snapshot.doc.URL)
          throw Error("The dashboard changed while planning. Please retry.")
        if (step.op === "more") {
          if (!ui.more) throw Error("No more controls on this screen.")
          offset += ui.controls.length
          record("Checked " + offset + " controls")
          continue
        }
        offset = 0
        if (step.op === "done") {
          add("assistant", step.message)
          return
        }
        if (step.op === "manual") {
          await approve(step.message, true, signal)
          record("Manual step returned to agent")
          await waitForScreen(signal)
          continue
        }
        if (step.op === "wait") {
          if (steps.at(-1) === "Waited for update")
            throw Error("Dashboard is still loading. Retry when ready.")
          progress("Waiting for the dashboard…")
          await pause(1200)
          record("Waited for update")
          continue
        }
        const fingerprint = JSON.stringify([
          snapshot.url,
          step,
          "id" in step ? snapshot.ui.controls[step.id] : null,
        ])
        if (fingerprint === previous)
          throw Error("Stopped before repeating the same action. Check the result in the dashboard.")
        previous = fingerprint
        if (step.op === "navigate") {
          const target = map[step.section]
          if (!Object.hasOwn(map, step.section) || !localPath(target, location.origin))
            throw Error("Unavailable dashboard destination.")
          progress("Opening " + step.section)
          return navigate(target)
        }
        if (step.id >= ui.controls.length) throw Error("Control outside the current context.")
        const action = prepare(snapshot, step, navigate)
        action.el.scrollIntoView({ block: "center", inline: "nearest" })
        const old = action.el.style.outline
        action.el.style.outline = "3px solid #ff8738"
        try {
          const label = step.op === "click" ? "Click" : step.op === "fill" ? "Enter" : "Select"
          if (!action.navigation) {
            await approve(label + " · " + action.action, false, signal)
            signal.throwIfAborted()
          }
          progress(label + " · " + action.action.slice(0, 80))
          await pause(300)
          signal.throwIfAborted()
          action.execute()
          if (action.navigation) return
          record(
            (step.op === "click" ? "Clicked " : step.op === "fill" ? "Filled " : "Selected ") +
              action.action.split(" → ")[0],
          )
        } finally {
          action.el.style.outline = old
        }
        progress("Checking the result…")
        await pause(500)
        await waitForScreen(signal)
      }
      add("manual", "Paused after 20 steps. Review the dashboard before continuing.")
    } catch (e) {
      add(
        signal.aborted ? "manual" : "failed",
        signal.aborted ? "Stopped. Completed steps remain in effect." : (e as Error).message,
      )
    } finally {
      run.current = null
      progress("")
      ask(undefined)
    }
  }
  return (
    <div className="agent-layout">
      {(wide || compact) && (
        <nav className="dash-chats" aria-label="Chat history" data-open={drawer}>
          <button className="dash-new" disabled={busy} onClick={() => switchChat()}>
            <Plus /> New chat
          </button>
          <div className="dash-chats-heading">
            <strong>Chats</strong>
            <button title="Close history" onClick={() => showDrawer(false)}><X /></button>
          </div>
          <label>
            <Search />
            <input type="search" aria-label="Search chats" placeholder="Search chats"
              value={search} onChange={e => filter(e.target.value)} />
          </label>
          <div className="dash-chat-list">
            {chats.filter(chat => chat.title.toLowerCase().includes(search.trim().toLowerCase())).map(chat => (
              <div key={chat.id} data-selected={chat.id === chatId}>
                <button disabled={busy} title={chat.title} aria-current={chat.id === chatId ? "true" : undefined}
                  onClick={() => switchChat(chat)}>{chat.title}</button>
                <button title="Delete chat" disabled={busy} onClick={() => {
                  if (!window.confirm("Delete this chat from this browser?")) return
                  if (chat.id === chatId) switchChat()
                  setChats(list => list.filter(c => c.id !== chat.id))
                }}><Trash2 /></button>
              </div>
            ))}
            {!chats.length && <p>Your chats will appear here.</p>}
            {!!chats.length && !chats.some(chat => chat.title.toLowerCase().includes(search.trim().toLowerCase())) && <p>No matching chats</p>}
          </div>
        </nav>
      )}
      <aside className="agent-side" aria-label="Dashboard agent">
        <header>
          <button
            title="Close dashboard agent"
            onClick={() => {
              stop()
              exit()
            }}
          >
            <X />
          </button>

          {entries.length > 0 && (
            <AgentMascot busy={busy} review={!!approval} done={entries.at(-1)?.kind === "assistant"} />
          )}
          {compact ? <button title="Chat history" aria-expanded={drawer} onClick={() => showDrawer(!drawer)}><History /></button> : <button title={wide ? "Restore panel" : "Expand panel"} onClick={resize}>
            {wide ? <Minimize2 /> : <Maximize2 />}
          </button>}
          {budget.button}
          {wide && !compact ? (
            <button className="dash-show-history" title="Chat history" aria-expanded={drawer}
              onClick={() => showDrawer(!drawer)}><History /></button>
          ) : (
            <button title="New chat" disabled={busy} onClick={() => switchChat()}><SquarePen /></button>
          )}
        </header>
        {budget.panel}
        {ai.form}
        <AgentThread onReply={reply.reply}>
          {!entries.length && !config && <ChatWelcome dashboard type={type} greeting={name && !name.includes("@") ? "Hi " + name.trim().split(/\s+/)[0] : undefined} />}
          {entries.map((e, i) =>
            e.kind === "step" ? (
              <div className="agent-step" key={i}>
                <Check />
                {e.text}
              </div>
            ) : (
              <div
                key={i}
                className={"agent-msg " + e.kind}
                role={e.kind === "failed" ? "alert" : undefined}
              >
                {e.kind === "assistant" ? (
                  <AgentReply text={e.text} />
                ) : e.kind === "user" ? (
                  <UserMessage text={e.text} />
                ) : (
                  e.text
                )}
              </div>
            ),
          )}
          {busy && <AgentProgress status={status} waiting={!!approval} />}
          {approval && (
            <div className="agent-review">
              <strong>{approval.manual ? "Your turn" : "Review action"}</strong>
              <p>{approval.message}</p>
              <button className="agent-primary" onClick={approval.accept}>
                {approval.manual ? "Continue" : "Approve"}
              </button>
              <button onClick={stop}>Cancel</button>
            </div>
          )}
          <div ref={tail} />
        </AgentThread>
        <div className="agent-compose" onKeyDownCapture={reply.keys}>
          {reply.bar}
          <textarea autoFocus
            rows={2}
            maxLength={8000}
            aria-label="Message dashboard agent"
            placeholder="Ask about your site…"
            value={input}
            disabled={busy}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                void send()
              }
            }}
          />
          <div>
            {ai.button(!!busy)}
            {busy ? (
              <button title="Stop" onClick={stop}>
                <Square />
              </button>
            ) : (
              <button
                className="agent-primary"
                title="Send"
                disabled={!input.trim() || config}
                onClick={() => void send()}
              >
                <ArrowUp />
              </button>
            )}
          </div>
        </div>
        <small className="dash-notice">AI can make mistakes. Double-check replies.</small>
      </aside>
    </div>
  )
})

type Recognition = {
  start(): void
  abort(): void
  lang: string
  onresult: (event: { results: { transcript: string }[][] }) => void
  onend: () => void
  onerror: () => void
}

function Dictate({ append }: { append: (value: string) => void }) {
  const api = window as Window & {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
  }
  const Speech = api.SpeechRecognition || api.webkitSpeechRecognition
  const recognition = useRef<Recognition | null>(null)
  const [active, setActive] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => () => recognition.current?.abort(), [])
  if (!Speech) return null
  return (
    <button type="button" aria-pressed={active} title={failed ? "Dictation unavailable. Check microphone access." : "Dictate"}
      onClick={() => {
        if (active) return recognition.current?.abort()
        const voice = new Speech()
        recognition.current = voice
        voice.lang = document.querySelector<HTMLElement>(".ws")?.lang || navigator.language
        voice.onresult = (event) => append(event.results[0][0].transcript)
        voice.onend = () => setActive(false)
        voice.onerror = () => setFailed(true)
        setFailed(false)
        try {
          voice.start()
          setActive(true)
        } catch { setFailed(true) }
      }}>
      <Mic />
    </button>
  )
}

function QuickAsk({ siteId, expanded, draft, setDraft, toggle, open }: {
  siteId?: string
  expanded: boolean
  draft: string
  setDraft: (value: string) => void
  toggle: (show: boolean) => void
  open: (submit?: boolean) => Promise<void>
}) {
  const field = useRef<HTMLInputElement>(null)
  const [focused, focus] = useState(false)
  const [selected, select] = useState(-1)
  useEffect(() => {
    if (expanded) field.current?.focus()
    else focus(false)
  }, [expanded])
  const suggestions = dashboardSuggestions(siteId, draft)
  const showing = expanded && focused && suggestions.length > 0
  function choose(label: string) {
    setDraft(label)
    field.current?.focus()
    focus(false)
    select(-1)
  }
  return (
    <form className="dash-ask" data-agent-ignore data-open={expanded}
      onClick={(e) => e.stopPropagation()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === "Escape") {
          toggle(false)
          e.currentTarget.querySelector("button")?.focus()
        }
      }}
      onSubmit={(e) => {
        e.preventDefault()
        if (draft.trim()) void open(true)
      }}>
      <button type="button" title={expanded ? "Collapse" : "Ask the agent"} aria-expanded={expanded}
        onClick={() => toggle(!expanded)}><span className="dash-face" /></button>
      <div className="dash-entry" inert={!expanded}>
        <input ref={field} autoComplete="off" aria-label="Quick message"
          role="combobox" aria-autocomplete="list" aria-expanded={showing} aria-controls="dash-options"
          aria-activedescendant={showing && selected >= 0 ? "dash-option-" + selected : undefined}
          placeholder="Ask or search anything" maxLength={8000} value={draft}
          onFocus={() => { focus(true); select(-1) }} onClick={() => focus(true)}
          onBlur={() => focus(false)}
          onChange={(e) => { setDraft(e.target.value); select(-1); focus(true) }}
          onKeyDown={(e) => {
            if (!showing || e.nativeEvent.isComposing) return
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault()
              const n = suggestions.length
              select(e.key === "ArrowDown" ? (selected + 1) % n : (selected <= 0 ? n : selected) - 1)
            } else if (e.key === "Enter" && suggestions[selected]) {
              e.preventDefault()
              choose(suggestions[selected])
            }
          }} />
        {expanded && <Dictate append={(text) => setDraft((draft + " " + text).trim().slice(0, 8000))} />}
        <button type="submit" title="Send message" disabled={!draft.trim()}><ArrowUp /></button>
      </div>
      <div className="dash-options" role="listbox" id="dash-options" aria-label="Suggested actions" data-visible={showing}>
          {suggestions.map((label, index) => (
            <div key={label} id={"dash-option-" + index} role="option" aria-selected={selected === index}
              onMouseDown={(e) => e.preventDefault()} onClick={() => choose(label)}>
              <ArrowRight />{label}
            </div>
          ))}
      </div>
      <i />
      <button type="button" title="Open agent panel" onClick={() => void open()}><PanelRight /></button>
    </form>
  )
}
