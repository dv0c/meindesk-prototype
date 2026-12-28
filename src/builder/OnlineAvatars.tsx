import { useState } from "react"
import { Eye } from "lucide-react"
import "./online-avatars.css"
export type Identity = { name: string; image?: string | null }
export function peerColor(id: string) {
  return ["#7659e9", "#d74486", "#008667", "#c55216", "#2577da", "#ad42bf"][id.charCodeAt(0) % 6]
}
function Face({ user }: { user: Identity }) {
  const [failed, fail] = useState(false)
  return user.image && !failed ? (
    <img src={user.image} alt="" referrerPolicy="no-referrer" onError={() => fail(true)} />
  ) : (
    <span>
      {user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join("")
        .toUpperCase() || "?"}
    </span>
  )
}
export function OnlineAvatars({
  followers,
  me,
  users,
  following,
  follow,
}: {
  followers: (Identity & { peer: string })[]
  me: Identity
  users: (Identity & { peer: string })[]
  following: string
  follow: (id: string) => void
}) {
  const [expanded, expand] = useState(false)
  const current = users.find((p) => p.peer === following)
  const ordered = current ? [current, ...users.filter((p) => p !== current)] : users
  function button(p: (typeof users)[number], full = false) {
    const active = p.peer === following
    const label = (active ? "Stop following " : "Follow ") + p.name
    return (
      <button
        key={p.peer}
        type="button"
        className="peer-btn"
        aria-pressed={active}
        aria-label={label}
        title={label}
        onClick={() => {
          follow(active ? "" : p.peer)
          expand(false)
        }}
      >
        <span className="peer-face" style={{ background: peerColor(p.peer) }}>
          <Face user={p} />
        </span>
        {full && <span>{p.name}</span>}
      </button>
    )
  }
  return (
    <>
      {!!followers.length && (
        <details
          className="peer-watch"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") e.currentTarget.open = false
          }}
        >
          <summary
            title={"Following you · " + followers.map((p) => p.name).join(", ")}
            aria-label={followers.length + " following you"}
          >
            <Eye size={14} />
            {followers.length}
          </summary>
          <div className="peer-list">
            <strong>Following you</strong>
            {followers.map((p) => (
              <div key={p.peer}>
                <span className="peer-face" style={{ background: peerColor(p.peer) }}>
                  <Face user={p} />
                </span>
                {p.name}
              </div>
            ))}
          </div>
        </details>
      )}
      <span className="peer-face peer-me" title={me.name + " (you)"}>
        <Face user={me} />
      </span>
      {ordered.slice(0, 3).map((p) => button(p))}
      {users.length > 3 && (
        <button
          className="peer-more"
          aria-label="All online editors"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          +{users.length - 3}
        </button>
      )}
      {expanded && users.length > 3 && (
        <div className="peer-list">{users.map((p) => button(p, true))}</div>
      )}
    </>
  )
}
