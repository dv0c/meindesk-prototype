import { uid, type Device } from "./model"
import { createPortal } from "react-dom"
import { OnlineAvatars, peerColor, type Identity } from "./OnlineAvatars"
import { useLayoutEffect, useEffect, useRef, useState, type RefObject } from "react"
import { MessageCircle, MousePointer2, Send, X, MessagesSquare, Plus } from "lucide-react"
import "./live-canvas.css"
type Point = { x: number; y: number }
type Drag = { id: string; left: number; top: number; width: number; height: number }
type Camera = {
  x: number
  y: number
  width: number
  zoom: number
  solo: boolean
  selection?: string[]
  pointer: boolean
  followingId?: string
  following: boolean
}
type Peer = Point &
  Identity & {
    view?: Camera
    peer: string
    page: string
    device: Device
    name: string
    drag: Drag | null
    seen: number
  }
type Note = {
  id: string
  page: string
  device: string
  name: string
  body: string
  thread: string | null
  x: number | null
  y: number | null
  createdAt: string
}
type Props = {
  tab: string
  avatars: RefObject<HTMLDivElement | null>
  follow: (id: string) => void
  following: string
  mirror: (peer: Peer) => void
  selection: string[]
  stopMotion: () => void
  pan: Point
  solo: boolean
  viewWidth: number
  url: string
  local: boolean
  paper: RefObject<HTMLDivElement | null>
  page: string
  device: string
  factor: number
  sync: (generation: number) => void
}
const demoKey = "prototype:try:notes"
export function LiveCanvas(props: Props) {
  const { url, local, paper, page, device, factor } = props
  const latest = useRef(props)
  latest.current = props
  const { tab, following, follow } = props
  const [self, setSelf] = useState(local ? tab : "")
  const [me, identify] = useState<Identity>({ name: local ? "Demo " + tab.slice(0, 3) : "You" })
  const [people, setPeople] = useState<Record<string, Peer>>({})
  const [notes, setNotes] = useState<Note[]>([])
  const [panel, show] = useState("")
  const [pin, place] = useState<Point>()
  const [draft, write] = useState("")
  const [ready, connect] = useState(false)
  const [sending, send] = useState(false)
  const [error, warn] = useState("")
  const channel = useRef<BroadcastChannel | null>(null)
  const log = useRef<HTMLDivElement>(null)
  const endpoint = url + "/live"
  function add(note: Note) {
    setNotes((old) => (old.some((n) => n.id === note.id) ? old : [...old, note]))
  }
  useEffect(() => {
    const sheet = paper.current,
      canvas = sheet?.closest<HTMLElement>(".ms-canvas")
    if (!sheet || !canvas) return
    const client = tab
    let last = "",
      lastSent = 0,
      hasPointer = false
    let key = "",
      seq = 0,
      dirty = true,
      posting = false
    let point = { x: 0, y: 0 }
    function receive(data: any) {
      if (data.type === "join") dirty = true
      if (data.type === "ready") {
        setSelf(data.peer)
        identify({ name: data.name, image: data.image })
        dirty = true
        key = data.key
        connect(true)
        setNotes(data.notes)
      }
      if (Number.isInteger(data.generation)) latest.current.sync(data.generation)
      if (data.type === "note") add(data.note)
      if (data.type === "cursor")
        setPeople((prev) => ({ ...prev, [data.peer]: { ...data, seen: Date.now() } }))
      if (data.type === "leave")
        setPeople((prev) => {
          const next = { ...prev }
          delete next[data.peer]
          return next
        })
    }
    const stream = local ? null : new EventSource(endpoint + "?tab=" + encodeURIComponent(tab))
    if (stream) {
      stream.onmessage = (e) => receive(JSON.parse(e.data))
      stream.onerror = () => {
        connect(false)
        key = ""
        setPeople({})
      }
    } else {
      const ch = (channel.current = new BroadcastChannel("prototype-demo-canvas"))
      ch.onmessage = (e) => receive(e.data)
      ch.postMessage({ type: "join" })
      setNotes(JSON.parse(localStorage.getItem(demoKey) || "[]"))
      connect(true)
    }
    function storage(e: StorageEvent) {
      if (e.key === "prototype:try:1" && e.newValue)
        latest.current.sync(JSON.parse(e.newValue).generation)
    }
    if (local) window.addEventListener("storage", storage)
    function pointer(e: PointerEvent) {
      if (!paper.current) return
      hasPointer = true
      const r = paper.current.getBoundingClientRect()
      point = {
        x: (e.clientX - r.left) / latest.current.factor,
        y: (e.clientY - r.top) / latest.current.factor,
      }
      dirty = true
    }
    function finish() {
      dirty = true
    }
    function outside(e: PointerEvent) {
      if (!canvas!.contains(e.target as Node) && paper.current?.querySelector("[data-live-drag]"))
        pointer(e)
    }
    function flush() {
      if (posting || (!local && !key) || !paper.current) return
      const { pan, viewWidth, solo, following } = latest.current
      const zoom = latest.current.factor
      const view = {
        x: pan.x / zoom,
        y: (pan.y - canvas!.clientHeight / 2) / zoom,
        width: viewWidth,
        zoom,
        solo,
        selection: latest.current.selection,
        pointer: hasPointer,
        following: !!following,
        followingId: following,
      }
      const fingerprint = JSON.stringify([latest.current.device, view])
      if (!dirty && last === fingerprint && Date.now() - lastSent < 2400) return
      last = fingerprint
      lastSent = Date.now()
      dirty = false
      const { page, device, factor } = latest.current
      const el = paper.current.querySelector<HTMLElement>("[data-live-drag]")
      const r = el?.getBoundingClientRect(),
        base = paper.current.getBoundingClientRect()
      const drag =
        el && r
          ? {
              id: el.dataset.layer,
              left: (r.left - base.left) / factor,
              top: (r.top - base.top) / factor,
              width: r.width / factor,
              height: r.height / factor,
            }
          : null
      const coords = { ...point, page, device, drag, view }
      if (local) {
        channel.current?.postMessage({
          ...coords,
          type: "cursor",
          peer: client,
          name: "Demo " + tab.slice(0, 3),
        })
        return
      }
      posting = true
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...coords, key, sequence: ++seq }),
      })
        .then((r) => connect(r.ok))
        .catch(() => connect(false))
        .finally(() => {
          posting = false
        })
    }
    const timer = setInterval(flush, 65)
    const prune = setInterval(
      () =>
        setPeople((old) =>
          Object.values(old).some((p) => Date.now() - p.seen > 8000)
            ? Object.fromEntries(Object.entries(old).filter(([, p]) => Date.now() - p.seen <= 8000))
            : old,
        ),
      1500,
    )
    canvas.addEventListener("pointermove", pointer, true)
    window.addEventListener("pointermove", outside)
    window.addEventListener("pointerup", finish)
    window.addEventListener("pointercancel", finish)
    window.addEventListener("blur", finish)
    return () => {
      stream?.close()
      channel.current?.postMessage({ type: "leave", peer: client })
      channel.current?.close()
      channel.current = null
      window.removeEventListener("storage", storage)
      canvas.removeEventListener("pointermove", pointer, true)
      window.removeEventListener("pointermove", outside)
      window.removeEventListener("pointerup", finish)
      window.removeEventListener("pointercancel", finish)
      window.removeEventListener("blur", finish)
      clearInterval(timer)
      clearInterval(prune)
    }
  }, [endpoint, local, paper, tab])
  const leader = people[following]
  useEffect(() => {
    if (!following) return
    if (!leader) {
      const timeout = setTimeout(() => follow(""), 5500)
      return () => clearTimeout(timeout)
    }
    if (leader.view?.following) {
      follow("")
      return
    }
    latest.current.mirror(leader)
  }, [leader, following, follow])
  useEffect(() => {
    if (!following) return
    function stop(e: Event) {
      if (e instanceof KeyboardEvent) {
        if (
          ![
            "Escape",
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "Space",
            "KeyH",
            "KeyV",
            "KeyF",
          ].includes(e.code)
        )
          return
        if (e.key === "Escape") {
          e.preventDefault()
          e.stopPropagation()
        }
      } else if (!(e.target as Element).closest(".ms-work,.ms-tools")) return
      latest.current.stopMotion()
      follow("")
    }
    window.addEventListener("keydown", stop, true)
    window.addEventListener("pointerdown", stop, true)
    window.addEventListener("wheel", stop, true)
    return () => {
      window.removeEventListener("keydown", stop, true)
      window.removeEventListener("pointerdown", stop, true)
      window.removeEventListener("wheel", stop, true)
    }
  }, [following, follow])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [notes, panel])
  const sheet = paper.current
  const pins = notes.filter((n) => n.page === page && n.device === device && n.x !== null)
  const needsPosition = panel === "place" || !!pin || pins.length > 0 ||
    Object.values(people).some(p => p.page === page && p.device === device && p.view?.pointer !== false)
  const [offset, setOffset] = useState({ left: 0, top: 0, width: 0, height: 0 })
  useLayoutEffect(() => {
    if (!needsPosition) return
    const r = paper.current?.getBoundingClientRect(),
      frame = paper.current?.closest(".ms-canvas")?.getBoundingClientRect()
    if (!r || !frame) return
    const left = r.left - frame.left,
      top = r.top - frame.top
    if (
      left !== offset.left ||
      top !== offset.top ||
      r.width !== offset.width ||
      r.height !== offset.height
    )
      setOffset({ left, top, width: r.width, height: r.height })
  })
  const { left, top } = offset
  const r = panel === "place" ? sheet?.getBoundingClientRect() : undefined
  const thread = notes.find((n) => n.id === panel)
  const visible =
    panel === "chat"
      ? notes.filter((n) => n.x === null && !n.thread)
      : thread
        ? notes.filter((n) => n.id === panel || n.thread === panel)
        : []
  function open(next: string) {
    show(next)
    place(undefined)
    write("")
    warn("")
  }
  async function submit() {
    if (!draft.trim() || sending) return
    const payload = { body: draft.trim(), page, device, thread: thread?.id, pin }
    send(true)
    warn("")
    try {
      let note: Note
      if (local) {
        note = {
          ...payload,
          id: uid(),
          name: "Demo",
          createdAt: new Date().toISOString(),
          thread: thread?.id || null,
          x: pin?.x ?? null,
          y: pin?.y ?? null,
        }
        localStorage.setItem(
          demoKey,
          JSON.stringify([...JSON.parse(localStorage.getItem(demoKey) || "[]"), note].slice(-300)),
        )
        channel.current?.postMessage({ type: "note", note })
      } else {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!response.ok) throw Error()
        note = await response.json()
      }
      add(note)
      write("")
      if (pin) open(note.id)
    } catch {
      warn("Could not send. Try again.")
    } finally {
      send(false)
    }
  }
  return (
    <div
      className="live-ui"
      data-following={!!following}
      onContextMenu={(e) => e.stopPropagation()}
    >
      {following && (
        <div className="follow-frame" style={{ borderColor: peerColor(following) }}>
          <button
            className="peer-stop"
            style={{ backgroundColor: peerColor(following) }}
            title="Stop following (Esc)"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => follow("")}
          >
            <span>Following {leader?.name || "…"}</span>
            <X size={14} />
          </button>
        </div>
      )}
      {props.avatars.current &&
        createPortal(
          <OnlineAvatars
            followers={Object.values(people).filter((p) => self && p.view?.followingId === self)}
            {...{ me, follow, following }}
            users={Object.values(people)}
          />,
          props.avatars.current,
        )}
      <div className="live-bar">
        <span title={local ? "Demo · same browser tabs" : "Team connection"} data-online={ready}>
          {local ? "Local" : ready ? "Live" : "Connecting"}
        </span>
        <button
          aria-label="Pin a comment"
          title="Pin a comment"
          aria-pressed={panel === "place"}
          onClick={() => open(panel === "place" ? "" : "place")}
        >
          <MessageCircle />
        </button>
        <button
          aria-label="Team messages"
          title="Team messages"
          onClick={() => open(panel === "chat" ? "" : "chat")}
        >
          <MessagesSquare />
        </button>
      </div>
      {Object.values(people)
        .filter((p) => p.page === page && p.device === device)
        .map((p) => (
          <PeerSelection key={p.peer} {...{ p, paper, factor }} />
        ))}
      {Object.values(people)
        .filter((p) => p.page === page && p.device === device && p.view?.pointer !== false)
        .map((p) => (
          <LivePointer key={p.peer} {...{ p, left, top, sheet, factor }} />
        ))}
      {pins.map((n, i) => (
        <button
          key={n.id}
          className="live-pin"
          style={{ left: left + n.x! * factor, top: top + n.y! * factor }}
          title={n.name + " · " + n.body}
          onClick={() => open(n.id)}
        >
          {i + 1}
        </button>
      ))}
      {panel === "place" && r && (
        <div
          className="live-place"
          style={{ left, top, width: r.width, height: r.height }}
          onClick={(e) => {
            place({ x: (e.clientX - r.left) / factor, y: (e.clientY - r.top) / factor })
            show("new")
          }}
        >
          <span>Click to pin a comment</span>
        </div>
      )}
      {pin && (
        <div
          className="live-pin"
          style={{ left: left + pin.x * factor, top: top + pin.y * factor }}
        >
          <Plus />
        </div>
      )}
      {panel && panel !== "place" && (
        <section className="live-chat">
          <header>
            {panel === "chat" ? "Team messages" : thread ? "Comment thread" : "New comment"}
            <button aria-label="Close conversation" onClick={() => open("")}>
              <X />
            </button>
          </header>
          <div ref={log} aria-live="polite">
            {!visible.length && !pin && <p>Start a conversation about this website.</p>}
            {visible.map((n) => (
              <article key={n.id}>
                <strong>{n.name}</strong> <small>{new Date(n.createdAt).toLocaleString()}</small>
                <p>{n.body}</p>
              </article>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
          >
            <textarea
              autoFocus
              maxLength={2000}
              aria-label="Message"
              value={draft}
              placeholder={pin ? "Add a comment…" : thread ? "Reply…" : "Message the team…"}
              onChange={(e) => write(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === "Escape") open("")
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  void submit()
                }
              }}
            />
            <button disabled={sending || !draft.trim()} aria-label="Send">
              <Send />
            </button>
          </form>
        </section>
      )}
    </div>
  )
}
function LivePointer({
  p,
  left,
  top,
  sheet,
  factor,
}: {
  p: Peer
  left: number
  top: number
  sheet: HTMLElement | null
  factor: number
}) {
  const drag = p.drag
  useEffect(() => {
    if (!drag || !sheet) return
    const el = sheet.querySelector<HTMLElement>('[data-layer="' + CSS.escape(drag.id) + '"]')
    if (!el || el.hasAttribute("data-live-drag")) return
    const r = el.getBoundingClientRect(),
      base = sheet.getBoundingClientRect()
    if (!r.width || !r.height) return
    const style = {
      translate:
        base.left +
        drag.left * factor -
        r.left +
        "px " +
        (base.top + drag.top * factor - r.top) +
        "px",
      scale: (drag.width * factor) / r.width + " " + (drag.height * factor) / r.height,
      transformOrigin: "0 0",
    }
    const anim = el.animate([style, style], { duration: 1500, fill: "both" })
    return () => anim.cancel()
  }, [drag, sheet, factor])
  const color = peerColor(p.peer)
  return (
    <div
      className="live-cursor"
      style={{ left: left + p.x * factor, top: top + p.y * factor, color }}
    >
      <MousePointer2 fill={color} />
      <span style={{ background: color }}>{p.name}</span>
    </div>
  )
}

function PeerSelection({ p, paper, factor }: { p: Peer; paper: Props["paper"]; factor: number }) {
  const group = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = group.current,
      sheet = paper.current
    if (!root || !sheet || !root.childElementCount) return
    const base = sheet.getBoundingClientRect()
    const origin = root.getBoundingClientRect()
    for (const node of Array.from(root.children) as HTMLElement[]) {
      const id = node.dataset.remoteLayer!
      const el = sheet.querySelector<HTMLElement>('[data-layer="' + CSS.escape(id) + '"]')
      const r = el?.getBoundingClientRect()
      node.hidden = !r || !r.width || !r.height
      if (node.hidden || !r) continue
      const drag = p.drag?.id === id ? p.drag : null
      Object.assign(node.style, {
        left: (drag ? base.left + drag.left * factor : r.left) - origin.left + "px",
        top: (drag ? base.top + drag.top * factor : r.top) - origin.top + "px",
        width: (drag ? drag.width * factor : r.width) + "px",
        height: (drag ? drag.height * factor : r.height) + "px",
      })
    }
  })
  const color = peerColor(p.peer)
  return (
    <div ref={group} className="peer-outlines" style={{ color }}>
      {p.view?.selection?.map((id, index) => (
        <div key={id} className="peer-selection" data-remote-layer={id}>
          {!index && <span style={{ backgroundColor: color }}>{p.name}</span>}
        </div>
      ))}
    </div>
  )
}
