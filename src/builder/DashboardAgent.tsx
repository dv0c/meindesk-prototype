"use client"
import { useAgentBudget } from "./useAgentBudget"
import { recent, allowance, estimate } from "../lib/agent-budget"
import { AgentAddress } from "./AgentAddress"
import { useAgentConnection } from "./useAgentConnection"
import { AgentMascot, AgentProgress } from "./AgentMascot"
import { SquarePen } from "lucide-react"
import { ChatWelcome, UserMessage, AgentReply, AgentThread, ChatSize, useChatReply } from "./AgentChat"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowUp, Check, Square } from "lucide-react"
import { inspectDashboard, localPath, nextStep, prepare, routes } from "./dashboardActions"
import "./agent-studio.css"
import "./dashboard-agent.css"

type Entry = { kind: "user" | "assistant" | "step" | "failed" | "manual"; text: string }
type Approval = { message: string; manual: boolean; accept: () => void }
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function DashboardAgent({
  beforeLeave,
  siteId,
}: {
  beforeLeave?: () => Promise<boolean>
  siteId?: string
}) {
  const [embedded, embed] = useState(true)
  const [start, open] = useState("")
  const modal = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const dirty = useRef(false)
  useEffect(() => embed(window !== window.top), [])
  useEffect(() => {
    if (!start) return
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [start])
  function exit() {
    open("")
    if (dirty.current) {
      router.refresh()
      dirty.current = false
    }
  }
  if (embedded) return null
  return (
    <>
      <button
        className="agent-launch"
        aria-label="Dashboard agent"
        title="Dashboard agent"
        data-agent-ignore
        type="button"
        onClick={async () => {
          if (beforeLeave && !(await beforeLeave())) return
          open(location.pathname + location.search)
        }}
      >
        <AgentMascot />
      </button>
      {start &&
        createPortal(
          <dialog
            className="agent-studio"
            ref={modal}
            aria-label="Dashboard agent"
            onClick={(e) => e.stopPropagation()}
            onCancel={(e) => {
              e.preventDefault()
              exit()
            }}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <DashboardPilot
              initial={start}
              siteId={siteId}
              exit={exit}
              modified={() => {
                dirty.current = true
              }}
            />
          </dialog>,
          document.body,
        )}
    </>
  )
}

export function DashboardPilot({
  initial,
  siteId,
  prompt = "",
  exit,
  modified,
}: {
  initial: string
  siteId?: string
  prompt?: string
  exit: () => void
  modified?: () => void
}) {
  const ai = useAgentConnection()
  const { connection, config, configure } = ai
  const [input, type] = useState(prompt)
  const reply = useChatReply(type)
  const [entries, log] = useState<Entry[]>([])
  const [status, progress] = useState("")
  const [approval, ask] = useState<Approval>()
  const [loaded, ready] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  const tail = useRef<HTMLDivElement>(null)
  const run = useRef<AbortController | null>(null)
  const automatic = useRef(false)
  const busy = !!status
  function add(kind: Entry["kind"], text: string) {
    log((prev) => [...prev, { kind, text }])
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
  async function waitForScreen(signal: AbortSignal, old?: Document) {
    for (let i = 0; i < 100; i++) {
      await pause(150)
      signal.throwIfAborted()
      const doc = frame.current?.contentDocument
      if (
        doc &&
        doc !== old &&
        doc.readyState !== "loading" &&
        doc.URL !== "about:blank" &&
        doc.querySelector("main, .ms, .ws, form, [role=main]") &&
        !doc.querySelector('.ws[data-loading="true"]')
      ) {
        await pause(350)
        signal.throwIfAborted()
        return
      }
    }
    throw Error("Dashboard did not finish loading. Check the preview and try again.")
  }
  const budget = useAgentBudget(reply.format(input), busy)
  async function send() {
    const task = reply.format(input)
    if (!task || run.current || !frame.current || config) return
    if (!ai.ready) {
      configure(true)
      return
    }
    const controller = new AbortController()
    run.current = controller
    const signal = controller.signal
    const iframe = frame.current
    const steps: string[] = []
    const history = entries
      .filter((e) => e.kind === "user" || e.kind === "assistant")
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
        const snapshot = inspectDashboard(iframe, offset)
        const map = snapshot.site ? snapshot.routeMap : routes(siteId)
        if (i === 1) {
          const command = task
            .trim()
            .toLowerCase()
            .replace(
              /^(open|go to|show|άνοιξε|ανοιξε|anoikse|anoixe|πήγαινε|pigene)\s+(?:(?:the|to|sto|το|στο|τη|στη)\s+)?/u,
              "",
            )
            .replace(/[.!]$/, "")
          const destination = Object.keys(map).find((name) => name.toLowerCase() === command)
          if (destination && localPath(map[destination], location.origin)) {
            const href = new URL(map[destination], location.origin).href
            if (href !== snapshot.url) {
              progress("Opening " + destination)
              iframe.src = href
              await waitForScreen(signal, snapshot.doc)
            }
            if (iframe.contentDocument?.URL !== href)
              throw Error("Dashboard redirected. Check the preview.")
            record("Opened " + destination + " · 0 tokens")
            return
          }
        }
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
        if (snapshot.doc !== iframe.contentDocument || snapshot.url !== snapshot.doc.URL)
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
          modified?.()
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
          throw Error("Stopped before repeating the same action. Check the result in the preview.")
        previous = fingerprint
        if (step.op === "navigate") {
          const target = map[step.section]
          if (!Object.hasOwn(map, step.section) || !localPath(target, location.origin))
            throw Error("Unavailable dashboard destination.")
          progress("Opening " + step.section)
          iframe.src = target
          await waitForScreen(signal, snapshot.doc)
          record("Opened " + step.section)
          continue
        }
        if (step.id >= ui.controls.length) throw Error("Control outside the current context.")
        const action = prepare(iframe, snapshot, step)
        action.el.scrollIntoView({ block: "center", inline: "nearest" })
        const old = action.el.style.outline
        action.el.style.outline = "3px solid #ff8738"
        try {
          const label = step.op === "click" ? "Click" : step.op === "fill" ? "Enter" : "Select"
          if (!action.navigation) {
            await approve(label + " · " + action.action, false, signal)
            signal.throwIfAborted()
            modified?.()
          }
          progress(label + " · " + action.action.slice(0, 80))
          await pause(300)
          signal.throwIfAborted()
          action.execute()
          record(
            (step.op === "click" ? "Clicked " : step.op === "fill" ? "Filled " : "Selected ") +
              action.action.split(" → ")[0],
          )
        } finally {
          action.el.style.outline = old
        }
        progress("Checking the result…")
        await pause(500)
        await waitForScreen(signal, action.navigation ? snapshot.doc : undefined)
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
  useEffect(() => {
    if (loaded && !ai.loading && prompt && !automatic.current && !config) {
      automatic.current = true
      void send()
    }
  }, [loaded, ai.loading])
  return (
    <div className="agent-layout">
      <aside className="agent-side">
        <header>
          <button
            title="Back"
            onClick={() => {
              stop()
              exit()
            }}
          >
            <ArrowLeft />
          </button>

          {entries.length > 0 && (
            <AgentMascot busy={busy} review={!!approval} done={entries.at(-1)?.kind === "assistant"} />
          )}
          <strong>Dashboard agent</strong>
          {budget.button}
          <ChatSize />
          <button
            title="New chat"
            disabled={busy}
            onClick={() => {
              budget.reset()
              log([])
              type("")
              reply.clear()
            }}
          >
            <SquarePen />
          </button>
        </header>
        {budget.panel}
        {ai.form}
        <AgentThread onReply={reply.reply}>
          {!entries.length && !config && <ChatWelcome dashboard type={type} />}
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
          <textarea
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
                disabled={ai.loading || !input.trim() || config || !loaded}
                onClick={() => void send()}
              >
                <ArrowUp />
              </button>
            )}
          </div>
        </div>
      </aside>
      <section className="agent-stage">
        <AgentAddress frame={frame} busy={busy} />
        <iframe
          ref={frame}
          name="meindesk-agent-preview"
          className="agent-dashboard-frame"
          title="Live dashboard"
          src={initial}
          onLoad={() => {
            ready(true)
          }}
        />
      </section>
    </div>
  )
}
