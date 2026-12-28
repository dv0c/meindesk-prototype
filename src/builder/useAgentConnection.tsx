import { useState, useEffect } from "react"
import { agentModels } from "../lib/agent-models"
import { ModelButton } from "./ModelButton"

type Connection = { provider: keyof typeof agentModels; model: string }
const initial: Connection = { provider: "openai", model: agentModels.openai }
const endpoint = "/api/agent/connection"
export function useAgentConnection(active = true) {
  const [saved, setSaved] = useState<Connection>()
  const [draft, setDraft] = useState<Connection>()
  const [key, setKey] = useState("")
  const [error, warn] = useState("")
  const [loading, load] = useState(true)
  const [saving, save] = useState(false)
  useEffect(() => {
    setDraft(undefined)
    setKey("")
    warn("")
    setSaved(undefined)
    load(true)
    if (!active) return
    const c = new AbortController()
    fetch(endpoint, { cache: "no-store", signal: c.signal })
      .then((r) => r.json())
      .then((data) => {
        if (!c.signal.aborted && data?.model && Object.hasOwn(agentModels, data.provider))
          setSaved({ model: data.model, provider: data.provider })
      })
      .catch(() => {})
      .finally(() => {
        if (!c.signal.aborted) load(false)
      })
    return () => c.abort()
  }, [active])
  function configure(open: boolean) {
    if (saving) return
    setKey("")
    warn("")
    setDraft(open ? saved || initial : undefined)
  }
  async function persist(value: Connection | undefined, secret = "") {
    save(true)
    warn("")
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Agent-Connection": "1" },
        body: JSON.stringify(value ? { ...value, key: secret.trim() } : { clear: true }),
      })
      const data = await r.json()
      if (!r.ok || (value && data.model !== value.model))
        throw Error(data.error || "Unable to save connection.")
      setSaved(value)
      setKey("")
      setDraft(undefined)
    } catch (e) {
      warn((e as Error).message)
      setDraft(value || saved)
    } finally {
      save(false)
    }
  }
  const connection = saved || initial
  const same = !!saved && saved.provider === draft?.provider
  return {
    connection,
    config: !!draft,
    configure,
    ready: !!saved && !loading && !saving,
    loading: loading || saving,
    button: (busy: boolean) => (
      <ModelButton
        {...connection}
        connected={!!saved}
        busy={busy || loading || saving}
        settings={() => configure(true)}
        select={(provider, model) => {
          if (saved?.provider === provider) void persist({ provider, model })
          else {
            setKey("")
            setDraft({ provider, model })
          }
        }}
      />
    ),
    form: draft && (
      <form
        className="agent-config"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            e.stopPropagation()
            configure(false)
          }
        }}
        onSubmit={(e) => {
          e.preventDefault()
          if (!saving) void persist(draft, key)
        }}
      >
        <div className="agent-config-title">
          <strong>AI connection</strong>
          <button disabled={saving} type="button" onClick={() => configure(false)}>
            Close
          </button>
        </div>
        <div className="agent-model-field">
          Model
          <ModelButton
            {...draft}
            busy={saving}
            select={(provider, model) => {
              if (provider !== draft.provider) setKey("")
              setDraft({ provider, model })
            }}
          />
        </div>
        <label>
          API key
          <input
            autoFocus
            disabled={saving}
            type="password"
            autoComplete="off"
            placeholder={same ? "Saved · enter a new key to replace" : "Paste your API key"}
            required={!same}
            minLength={8}
            maxLength={512}
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
        </label>
        <small>
          Saved encrypted for this account in this browser for 90 days. Connecting another provider
          replaces the saved key. Chat and relevant site content go through Meindesk to your provider.
          Each step may incur charges.
        </small>
        {error && <span role="alert">{error}</span>}
        <div>
          <button disabled={saving} className="agent-primary">
            {saving ? "Saving…" : same ? "Save" : "Connect"}
          </button>
          {saved && (
            <button type="button" disabled={saving} onClick={() => void persist(undefined)}>
              Disconnect {saved.provider === "openai" ? "OpenAI" : "Gemini"}
            </button>
          )}
        </div>
      </form>
    ),
  }
}
