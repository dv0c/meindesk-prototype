import { mergeCanvas } from "./canvasMerge"
import { useEffect, useRef, useState } from "react"
import { type Library, type Workspace } from "./model"
export async function request(url: string, payload?: unknown) {
  const res = await fetch(
    url,
    payload
      ? {
          method: "POST",
          ...(payload instanceof FormData
            ? { body: payload }
            : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
        }
      : { cache: "no-store" },
  )
  const value = await res.json().catch(() => ({ error: "Request failed" }))
  if (!res.ok || value?.error) throw Error(value?.error || "Unable to connect")
  return value
}
export function useWorkspace(siteId: string, initial: Workspace | null, revision?: number) {
  const template = siteId.startsWith("market-")
  const url = template ? "/api/studio/market-templates/" + siteId : "/api/team/" + siteId + "/studio"
  const [w, set] = useState(initial)
  const [docs, render] = useState<Library>(initial?.docs || {})
  const [status, notify] = useState("")
  const [saveError, setSaveError] = useState("")
  const [issue, warn] = useState("")
  const [undo, setUndo] = useState<Library[]>([]),
    [redo, setRedo] = useState<Library[]>([])
  const current = useRef(docs),
    base = useRef(initial),
    pending = useRef(Promise.resolve())
  function replace(next: Library) {
    current.current = next
    render(next)
  }
  // A continuous control can publish every frame while keeping one undo checkpoint.
  const previousGesture = useRef<symbol | undefined>(undefined)
  function change(fn: (next: Library) => void, target?: string, gesture?: symbol) {
    const old = current.current,
      next = target ? { ...old, [target]: structuredClone(old[target]) } : structuredClone(old)
    fn(next)
    if (JSON.stringify(target ? next[target] : next) === JSON.stringify(target ? old[target] : old))
      return
    if (!gesture || gesture !== previousGesture.current) setUndo((q) => [...q.slice(-49), old])
    previousGesture.current = gesture
    setRedo([])
    replace(next)
  }
  function travel(back: boolean) {
    previousGesture.current = undefined
    const list = back ? undo : redo,
      target = list.at(-1)
    if (!target) return
    const prev = current.current
    ;(back ? setUndo : setRedo)(list.slice(0, -1))
    ;(back ? setRedo : setUndo)((q) => [...q, prev])
    replace(target)
  }
  // Every mutation must see the generation returned by the previous one.
  function enqueue(run: () => Promise<void>) {
    const task = pending.current.then(run)
    pending.current = task.catch((e) => {
      warn(e.message)
      notify(base.current?.docs === current.current ? "Saved" : "Unsaved")
    })
    return task
  }
  function integrate(next: Workspace) {
    const prior = base.current
    if (!prior || next.generation <= prior.generation) return
    const merged = mergeCanvas(prior.docs, current.current, next.docs)
    const clean = JSON.stringify(merged) === JSON.stringify(next.docs)
    base.current = next
    set(next)
    replace(clean ? next.docs : merged)
    // An old snapshot must never undo a teammate's work.
    setUndo([])
    setRedo([])
    previousGesture.current = undefined
    setSaveError("")
    warn("")
    notify(clean ? "Synced" : "Saving…")
  }
  function sync(generation: number) {
    if (!base.current || generation <= base.current.generation) return
    void enqueue(async () => {
      if (!base.current || generation <= base.current.generation) return
      const next =
        siteId === "try"
          ? JSON.parse(localStorage.getItem("prototype:try:1") || "null")
          : await request(url)
      if (next) integrate(next)
    })
  }
  async function flush(label?: string) {
    try {
      try {
        await persist(label)
      } catch (e) {
        if (
          siteId === "try" ||
          !(e instanceof Error) ||
          !e.message.startsWith("Another editor saved")
        )
          throw e
        integrate(await request(url))
        await persist(label)
      }
      setSaveError("")
    } catch (error) {
      setSaveError((error as Error).message)
      throw error
    }
  }
  async function persist(label?: string) {
    if (siteId !== "try") return writeDraft(label)
    const commit = () => {
      const latest = JSON.parse(localStorage.getItem("prototype:try:1") || "null")
      if (latest) integrate(latest)
      return writeDraft(label)
    }
    return navigator.locks ? navigator.locks.request("prototype:try:1", commit) : commit()
  }
  async function writeDraft(label?: string) {
    const old = base.current,
      now = current.current
    if (!old || (old.docs === now && !label)) return
    const changes = Object.values(now).filter(
      (d) => d !== old.docs[d.id] && JSON.stringify(d) !== JSON.stringify(old.docs[d.id]),
    )
    const deleted = Object.keys(old.docs).filter((k) => !now[k])
    notify("Saving…")
    if (siteId === "try") {
      const draft = { ...old.draft }
      deleted.forEach((id) => delete draft[id])
      changes.forEach((d) => (draft[d.id] = String(old.generation + 2)))
      const next = { ...old, generation: old.generation + 1, docs: now, draft }
      localStorage.setItem("prototype:try:1", JSON.stringify(next))
      base.current = next
      set(next)
      notify("Saved")
      warn("")
      return
    }
    const metadata = await request(url, template ? {op:"save",revision,generation:old.generation,docs:now} : {
      op: "save",
      changes,
      deleted,
      generation: old.generation,
      label,
    })
    base.current = { ...metadata, docs: now }
    set(base.current)
    notify("Saved")
    warn("")
  }
  function save(label?: string) {
    return enqueue(() => flush(label))
  }
  async function beforeLeave() {
    try {
      await save()
      return !base.current || current.current === base.current.docs
    } catch {
      return false
    }
  }
  useEffect(() => {
    // Browser Back can leave the project before the autosave delay expires.
    return () => {
      if (base.current && current.current !== base.current.docs) void save().catch(() => {})
    }
  }, [siteId])
  useEffect(() => {
    if (!w || w.docs === docs) return
    const id = setTimeout(() => {
      void save().catch(() => {})
    }, 850)
    const stop = (e: BeforeUnloadEvent) => {
      if (current.current !== base.current?.docs) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    const retry = () => {
      void save().catch(() => {})
    }
    window.addEventListener("online", retry)
    window.addEventListener("beforeunload", stop)
    return () => {
      clearTimeout(id)
      window.removeEventListener("beforeunload", stop)
      window.removeEventListener("online", retry)
    }
  }, [docs, w])
  async function apply(input: Record<string, unknown>) {
    try {
      await enqueue(async () => {
        await flush()
        const result = await request(url, { ...input, generation: base.current?.generation })
        if (["restore", "start", "rollback", "import"].includes(String(input.op))) {
          window.location.reload()
          return
        }
        base.current = { ...result, docs: base.current!.docs }
        set(base.current)
        warn("")
        notify(input.op === "unpublishArticle" ? "Unpublished" : "Published")
      })
      return true
    } catch (e) {
      warn((e as Error).message)
      return false
    }
  }
  return {
    url,
    snapshot: () => base.current,
    w,
    docs,
    beforeLeave,
    sync,
    status: docs !== w?.docs ? (saveError ? "Unsaved" : "Saving") : status,
    failedSave: !!saveError && issue === saveError && docs !== w?.docs,
    issue,
    warn,
    travel,
    undo,
    redo,
    change,
    save,
    apply,
  }
}
