"use client"
import { useEffect, useState } from "react"
import { KeyRound, Plus, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { resources, operations } from "@/builder/contentV2"
type Key = { handle: string; name: string; scopes: string[]; expiresAt: string; lastUsedAt: string | null }
export function WriteKeys({ siteId }: { siteId: string }) {
  const url = "/api/team/" + siteId + "/write-keys"
  const [keys, list] = useState<Key[]>([]),
    [creating, edit] = useState(false),
    [token, reveal] = useState(""),
    [busy, setBusy] = useState(false),
    [message, notify] = useState("")
  async function refresh() {
    const res = await fetch(url, { cache: "no-store" })
    if (!res.ok) throw Error()
    list(await res.json())
  }
  useEffect(() => {
    void refresh().catch(() => notify("Unable to load keys."))
  }, [url])
  async function send(data: unknown, remove = false) {
    if (busy) return
    setBusy(true)
    notify("")
    try {
      const res = await fetch(url, {
        method: remove ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json", "X-Meindesk-Keys": "manage" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        notify(
          res.status === 400
            ? "Check the name and select at least one permission."
            : "Could not update keys. Refresh to check the latest state.",
        )
        return
      }
      if (!remove) {
        reveal((await res.json()).token)
        edit(false)
      }
      await refresh()
    } catch {
      notify("Refresh to check the latest key status.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section
      data-agent-ignore
      className="space-y-4 rounded-2xl border bg-card p-5 text-sm text-card-foreground"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold">
          <KeyRound size={17} /> Write API keys
        </h3>
        {!creating && !token && (
          <Button disabled={busy} onClick={() => edit(true)}>
            <Plus />
            New key
          </Button>
        )}
      </div>
      <p className="text-muted-foreground">
        Server integrations can change drafts only. Review changes in Publish before they go live.
      </p>
      {creating && (
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            void send({ name: f.get("name"), days: Number(f.get("days")), scopes: f.getAll("scopes") })
          }}
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-1">
              Integration name
              <Input name="name" required maxLength={50} placeholder="Editorial sync" />
            </label>
            <label className="grid gap-1">
              Expires in
              <select name="days" className="h-9 rounded-lg border bg-background px-3">
                {[7, 30, 90, 365].map((n) => (
                  <option key={n} value={n}>
                    {n} days
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="overflow-auto rounded-xl border">
            <table className="w-full text-center text-xs capitalize">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left">Resource</th>
                  {operations.map((op) => (
                    <th key={op} className="p-2">
                      {op}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <tr key={r} className="border-t">
                    <th className="p-3 text-left font-medium">{r}</th>
                    {operations.map((op) => (
                      <td key={op}>
                        <input
                          type="checkbox"
                          className="size-4 accent-violet-600"
                          aria-label={op + " " + r}
                          value={r + ":" + op}
                          name="scopes"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" disabled={busy} onClick={() => edit(false)}>
              Cancel
            </Button>
            <Button disabled={busy}>Create key</Button>
          </div>
        </form>
      )}
      {token && (
        <div className="grid gap-3 rounded-xl border p-4">
          <strong>Copy this key now. It will only be shown once.</strong>
          <p>Keep it in a server secret store. Never include it in browser code or a URL.</p>
          <Input
            aria-label="New API key"
            readOnly
            autoComplete="off"
            className="font-mono"
            value={token}
            onFocus={(e) => e.target.select()}
          />
          <div className="flex gap-2">
            <Button
              onClick={() =>
                navigator.clipboard
                  .writeText(token)
                  .then(() => notify("Copied"))
                  .catch(() => notify("Select and copy the key manually."))
              }
            >
              <Copy />
              Copy
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                reveal("")
                notify("")
              }}
            >
              Done
            </Button>
          </div>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      {keys.map((k) => (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4" key={k.handle}>
          <div className="grid min-w-0 gap-1">
            <strong>
              {k.name} · {k.handle.slice(-6)}
            </strong>
            <small>
              {Date.parse(k.expiresAt) < Date.now() ? "Expired" : "Expires"}{" "}
              {new Date(k.expiresAt).toLocaleDateString()} ·{" "}
              {k.lastUsedAt ? "Last write " + new Date(k.lastUsedAt).toLocaleString() : "No writes yet"}
            </small>
            <div className="flex flex-wrap gap-1">
              {k.scopes.map((s) => (
                <code className="rounded-md bg-muted px-2 py-1 text-xs" key={s}>
                  {s}
                </code>
              ))}
            </div>
          </div>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              if (confirm("Revoke " + k.name + " immediately? Integrations using it will stop working.")) {
                reveal("")
                void send({ handle: k.handle }, true)
              }
            }}
          >
            Revoke
          </Button>
        </div>
      ))}
    </section>
  )
}
