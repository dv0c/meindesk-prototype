"use client"
import { teamRoles, type TeamRole, roleSummary, invitationRole } from "./teamRoles"
import {Ui} from "@/builder/Preferences"


import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { UserPlus, RotateCw, Mail, ShieldCheck, Clock, Users, Check, X, Trash2 } from "lucide-react"
import {
  setMemberRole,
  getTeamMembers,
  inviteMember,
  removeMember,
  revokeInvitation,
  acceptInvitation,
  declineInvitation,
  type receivedInvitations,
} from "@/lib/actions/team-actions"
import "./team-access.css"

type Result = Awaited<ReturnType<typeof getTeamMembers>>
type Roster = Extract<Result, { members: unknown }>
export type Invitations = Awaited<ReturnType<typeof receivedInvitations>>

export function TeamAccess({
  siteId,
  initial,
  onChange,
}: {
  siteId: string
  initial?: Roster
  onChange?: (members: Roster["members"]) => void
}) {
  const [team, setTeam] = useState(initial)
  const [role, chooseRole] = useState<TeamRole>("Editor")
  const [address, setAddress] = useState("")
  const [busy, wait] = useState(!initial)
  const [error, warn] = useState("")
  const [notice, announce] = useState("")
  const [confirm, ask] = useState("")
  const [tab, view] = useState("Members")
  const owner = !!team?.owner && team.viewer === team.owner.id
  async function sync(action?: () => Promise<{ error?: string; success?: boolean }>, message = "") {
    wait(true)
    warn("")
    announce("")
    try {
      if (action) {
        const result = await action()
        if (!result.success) throw Error(result.error || "Change failed.")
        ask("")
        announce(message)
      }
      const result = await getTeamMembers(siteId)
      if (!result.members) throw Error(result.error)
      setTeam(result)
      onChange?.(result.owner ? [result.owner, ...result.members] : result.members)
    } catch (e) {
      warn((e as Error).message || "Unable to load the team.")
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    if (!initial) void sync()
  }, [siteId])
  const members = team?.owner ? [team.owner, ...team.members] : team?.members || []
  function destructive(
    id: string,
    label: string,
    action: () => Promise<{ success?: boolean; error?: string }>,
    message: string,
  ) {
    return confirm === id ? (
      <div className="team-check">
        <button disabled={busy} onClick={() => ask("")}>
          <Ui text="Cancel" />
        </button>
        <button disabled={busy} className="team-remove" onClick={() => void sync(action, message)}>
          <Ui text="Confirm" /> {label.toLowerCase()}
        </button>
      </div>
    ) : (
      <button
        aria-label={label}
        title={label}
        className="team-remove"
        disabled={busy}
        onClick={() => ask(id)}
      >
        <Trash2 />
        {label}
      </button>
    )
  }
  return (
    <div className="team-access" aria-busy={busy}>
      {owner && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!address.trim() || busy) return
            void sync(async () => {
              const r = await inviteMember(siteId, address, role)
              if (r.success) {
                setAddress("")
                view("Invitations")
              }
              return r
            }, "Invitation ready in their Prototype dashboard.")
          }}
        >
          <label htmlFor="team-invite"><Ui text="Invite a teammate" /></label>
          <div>
            <label>
              <Mail />
              <input
                id="team-invite"
                autoComplete="email"
                placeholder="name@example.com"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                type="email"
                required
                maxLength={254}
              />
            </label>
            <button className="team-primary" disabled={busy || !address.trim()}>
              <UserPlus />
              <Ui text="Invite" />
            </button>
          </div>
          <label className="team-permission">
            <select aria-label="Invitation role" disabled={busy} value={role} onChange={e => chooseRole(e.target.value as TeamRole)}>
              {teamRoles.map(value => <option key={value}>{value}</option>)}
            </select>
            <span>{roleSummary[role]}</span>
          </label>
          <p><Ui text="Invitations appear in the recipient’s dashboard for seven days. No email is sent." /></p>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {notice && (
        <p role="status">
          <Check />
          {notice}
        </p>
      )}
      <nav>
        {(owner ? ["Members", "Invitations"] : ["Members"]).map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              view(t)
              ask("")
              warn("")
              announce("")
            }}
          >
            {t === "Members" ? <Users /> : <Clock />}
            {t}
            <small>{t === "Members" ? members.length : team?.invitations.length}</small>
          </button>
        ))}
        <button
          title="Refresh team"
          aria-label="Refresh team"
          disabled={busy}
          onClick={() => void sync()}
        >
          <RotateCw />
        </button>
      </nav>
      {!team && busy && <p role="status"><Ui text="Loading team…" /></p>}
      {tab === "Members" ? (
        members.map((person) => (
          <div className="team-person" key={person.id}>
            {person.image ? (
              <img alt="" src={person.image} />
            ) : (
              <b>{(person.name || person.email || "?")[0].toUpperCase()}</b>
            )}
            <div>
              <strong>
                {person.name || person.email}
                {person.id === team?.viewer ? " (you)" : ""}
              </strong>
              {person.name && <p>{person.email}</p>}
            </div>
            {person.id === team?.owner?.id ? (
              <span>
                <ShieldCheck />
                <Ui text="Owner" />
              </span>
            ) : (
              <>
                {owner ? (
                  <select
                    disabled={busy}
                    aria-label={"Role for " + (person.name || person.email)}
                    value={team?.roles[person.id] ?? "Editor"}
                    onChange={e => {
                      const next = e.target.value as TeamRole
                      void sync(() => setMemberRole(siteId, person.id, next), "Permissions updated.")
                    }}
                  >
                    {teamRoles.map(value => <option key={value}>{value}</option>)}
                  </select>
                ) : <span>{team?.roles[person.id] ?? "Editor"}</span>}
                {owner &&
                  destructive(
                    person.id,
                    "Remove",
                    () => removeMember(siteId, person.id),
                    "Member removed.",
                  )}
              </>
            )}
          </div>
        ))
      ) : team?.invitations.length ? (
        team.invitations.map((inv) => (
          <div className="team-person" key={inv.id}>
            <b>
              <Mail />
            </b>
            <div>
              <strong>{inv.email} · {invitationRole(inv.role)}</strong>
              <p>
                {new Date(inv.expires).getTime() <= Date.now()
                  ? "Expired"
                  : "Expires " + new Date(inv.expires).toLocaleDateString()}
              </p>
            </div>
            {destructive(inv.id, "Revoke", () => revokeInvitation(inv.id), "Invitation revoked.")}
          </div>
        ))
      ) : (
        <p className="team-empty"><Ui text="No pending invitations" /></p>
      )}
      <footer>
        <ShieldCheck /> <Ui text="Editors can update drafts. Only the owner can publish, manage the team and operate the store." />
      </footer>
    </div>
  )
}

export function InvitationInbox({ items, onRespond }: { items: Invitations; onRespond: (id: string) => void }) {
  const [active, set] = useState("")
  const [error, warn] = useState("")
  const router = useRouter()
  async function respond(id: string, accept: boolean) {
    if (active) return
    set(id)
    warn("")
    try {
      const r = await (accept ? acceptInvitation(id) : declineInvitation(id))
      if (!r.success) throw Error(r.error)
      onRespond(id)
      if ("siteId" in r) router.push("/dashboard/" + r.siteId)
      router.refresh()
    } catch (e) {
      warn((e as Error).message)
    } finally {
      set("")
    }
  }
  return (
    <section className="nc-invites" aria-label="Website invitations">
      {items.map(i => (
        <article key={i.id}>
          <div className="nc-title"><Mail size={17}/><h3>{i.site.title}</h3><span>{invitationRole(i.role)}</span></div>
          <p>{i.inviter?.name || "The owner"} invited you · Expires {new Date(i.expires).toLocaleDateString(undefined, {day:"numeric",month:"short",year:"numeric"})}</p>
          <p>{roleSummary[invitationRole(i.role)]}</p>
          <div className="nc-actions">
            <button disabled={!!active} onClick={() => void respond(i.id, false)}><Ui text="Decline" /></button>
            <button disabled={!!active} onClick={() => void respond(i.id, true)}><Check size={15}/><Ui text="Accept" /></button>
          </div>
        </article>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
