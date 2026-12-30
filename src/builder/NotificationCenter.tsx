"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Bell, Check, CheckCheck, Inbox, RotateCw, X } from "lucide-react"
import { dashboardNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notification-actions"
import { receivedInvitations } from "@/lib/actions/team-actions"
import { InvitationInbox, type Invitations } from "./TeamAccess"
import { useText } from "./Preferences"
import "./notification-center.css"

type Feed = Awaited<ReturnType<typeof dashboardNotifications>>
const tabs = ["All", "Unread", "Invitations"] as const

export function NotificationCenter({ dark }: { dark: boolean }) {
  const t = useText()
  const initialOpen = useRef(false)
  const modal = useRef<HTMLDialogElement>(null)
  const generation = useRef(0)
  const [mounted, mount] = useState(false)
  const [tab, select] = useState<typeof tabs[number]>("All")
  const [limit, setLimit] = useState(20)
  const [feed, setFeed] = useState<Feed>()
  const [invites, setInvites] = useState<Invitations>([])
  const [error, warn] = useState("")
  const [busy, setBusy] = useState(false)
  const count = (feed?.count ?? 0) + invites.length
  const refresh = useCallback(async () => {
    const current = ++generation.current
    try {
      const [data, pending] = await Promise.all([dashboardNotifications(tab === "Unread", limit), receivedInvitations()])
      if (current !== generation.current) return
      setFeed(data)
      setInvites(pending)
      warn("")
    } catch {
      if (current === generation.current) warn("Notifications unavailable. Try again.")
    }
  }, [tab, limit])
  useEffect(() => {
    mount(true)
    void refresh()
    const reload = () => { if (!document.hidden) void refresh() }
    const timer = setInterval(reload, 60000)
    window.addEventListener("focus", reload)
    return () => {
      generation.current++
      clearInterval(timer)
      window.removeEventListener("focus", reload)
    }
  }, [refresh])
  useEffect(() => {
    if (!mounted) return
    const open = () => {
      select("Invitations")
      modal.current?.showModal()
      void refresh()
    }
    window.addEventListener("open-notifications", open)
    if (!initialOpen.current && new URLSearchParams(location.search).has("notifications")) {
      initialOpen.current = true
      modal.current?.showModal()
    }
    return () => window.removeEventListener("open-notifications", open)
  }, [mounted, refresh])

  async function mark(id?: string) {
    setBusy(true)
    try {
      const result = await (id ? markNotificationRead(id) : markAllNotificationsRead())
      if (result.error) throw Error()
      await refresh()
    } catch {
      warn("Could not update notifications.")
    } finally {
      setBusy(false)
    }
  }
  return <>
    <button className="nc-bell" title={t("Notifications")} aria-label={t("Notifications")} aria-haspopup="dialog"
      onClick={() => { select("All"); modal.current?.showModal(); void refresh() }}>
      <Bell/>{count > 0 && <span>{count > 99 ? "99+" : count}</span>}
    </button>
    {mounted && createPortal(
      <dialog ref={modal} className="nc-panel" data-mode={dark ? "dark" : "light"} aria-labelledby="nc-name"
        onClick={e => { if (e.target === e.currentTarget) modal.current?.close() }}>
        <div className="nc-content">
          <header>
            <h2 id="nc-name">{t("Notifications")}</h2>
            <button aria-label="Refresh notifications" onClick={() => void refresh()}><RotateCw size={16}/></button>
            <button aria-label={t("Close")} onClick={() => modal.current?.close()}><X size={19}/></button>
          </header>
          <nav aria-label="Notification filters">
            {tabs.map(name => <button key={name} aria-pressed={tab === name}
              onClick={() => { select(name); setLimit(20) }}>
              {t(name)}{name === "Invitations" && !!invites.length && " · " + invites.length}
            </button>)}
          </nav>
          <div className="nc-list">
            {error && <p role="alert">{error}</p>}
            {!feed && !error && <p role="status">{t("Loading…")}</p>}
            {tab !== "Unread" && !!invites.length && <InvitationInbox items={invites} onRespond={id => {
              generation.current++
              setInvites(items => items.filter(i => i.id !== id))
              modal.current?.close()
            }}/>}
            {tab !== "Invitations" && feed?.items.map(item => {
              const safe = item.link && /^\/dashboard(?:[/?#]|$)/.test(item.link) && !item.link.includes("\\")
              return <article className="nc-item" key={item.id} data-unread={!item.read}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.message}</p>
                  <small>{new Date(item.createdAt).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})}</small>
                  {safe && <a href={item.link!}>{t("Open")} ↗</a>}
                </div>
                {!item.read && <button title={t("Mark as read")} aria-label={t("Mark as read")} disabled={busy} onClick={() => void mark(item.id)}><Check size={16}/></button>}
              </article>
            })}
            {feed && !error && (tab === "Invitations" || !feed.items.length) && (tab === "Unread" || !invites.length) &&
              <div className="nc-empty"><Inbox size={29}/>{t(tab === "Invitations" ? "No pending invitations" : "You're all caught up")}</div>}
            {feed?.more && tab !== "Invitations" && <button onClick={() => setLimit(n => n + 20)}>{t("Load more")}</button>}
          </div>
          {tab !== "Invitations" && !!feed?.count &&
            <footer><button disabled={busy} onClick={() => void mark()}><CheckCheck size={16}/>{t("Mark all as read")}</button></footer>}
        </div>
      </dialog>,document.body)}
  </>
}
