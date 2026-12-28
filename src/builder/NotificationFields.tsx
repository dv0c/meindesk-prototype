import { Bell, Play, X } from "lucide-react"
import { BuilderSelect } from "./BuilderSelect"
import { notify, positions, readNotice, tones, type Notice } from "./notifications"
import "./shadcn-inspector.css"

export function NotificationFields({
  notice,
  change,
}: {
  notice: Notice
  change: (next: Notice) => void
}) {
  const set = (patch: Partial<Notice>) => change({ ...notice, ...patch })
  return (
    <>
      <input
        aria-label="Notification message"
        value={notice.target}
        placeholder="Message"
        onChange={(e) => set({ target: e.target.value })}
      />
      <input
        aria-label="Notification description"
        value={notice.description || ""}
        placeholder="Description (optional)"
        onChange={(e) => set({ description: e.target.value })}
      />
      <BuilderSelect
        aria-label="Notification type"
        value={notice.tone || "normal"}
        onChange={(e) => set({ tone: e.target.value as Notice["tone"] })}
      >
        {Object.entries(tones).map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </BuilderSelect>
      <BuilderSelect
        aria-label="Notification position"
        value={notice.position || "bottom-center"}
        onChange={(e) => set({ position: e.target.value as Notice["position"] })}
      >
        {Object.entries(positions).map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </BuilderSelect>
      <label>
        Seconds
        <input
          aria-label="Notification seconds"
          type="number"
          min={1}
          max={60}
          value={notice.duration ?? "4"}
          onChange={(e) => set({ duration: e.target.value })}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={notice.closeButton !== false}
          onChange={(e) => set({ closeButton: e.target.checked })}
        />
        Show close button
      </label>
      <button
        className="sc-add-option"
        type="button"
        disabled={!notice.target.trim()}
        onClick={() =>
          notify(notice, (s) => s.replaceAll("{value}", "Example").replaceAll("{index}", "0"))
        }
      >
        <Play />
        Test notification
      </button>
    </>
  )
}

export function NotificationAction({
  label,
  raw,
  message,
  tone,
  save,
}: {
  label: string
  raw?: string
  message: string
  tone: Notice["tone"]
  save: (s: string) => void
}) {
  const current = readNotice(raw)
  return (
    <div className="sc-options">
      <div className="sc-config">
        {current ? (
          <div className="sc-setting">
            <div>
              <Bell />
              <code>{label}</code>
              <button
                type="button"
                aria-label={"Remove notification " + label}
                onClick={() => save("")}
              >
                <X />
              </button>
            </div>
            <NotificationFields notice={current} change={(n) => save(JSON.stringify(n))} />
          </div>
        ) : (
          <button
            className="sc-add-option"
            type="button"
            onClick={() =>
              save(
                JSON.stringify({ target: message, tone, position: "bottom-center", duration: "4" }),
              )
            }
          >
            <Bell />
            Notify {label}
          </button>
        )}
      </div>
    </div>
  )
}
