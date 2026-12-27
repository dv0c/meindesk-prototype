"use client"
import {Ui} from "@/builder/Preferences"


import { toast } from "sonner"
import { useEffect, useState } from "react"
type WebhookData = {
  revalidateUrl: string
  revalidateSecret: string
  hasSecret: boolean
  configured: boolean
}

type TestResult = {
  success: boolean
  status?: number
  error?: string
  body?: unknown
}

export function WebhookSettings({ siteId }: { siteId: string }) {
  const [saved, remember] = useState("")
  const [removing, confirmRemoval] = useState(false)
  const [url, setUrl] = useState("")
  const [secret, setSecret] = useState("")
  const [configured, setConfigured] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [testResult, setTestResult] = useState<TestResult | null>(null)

  useEffect(() => {
    fetch(`/api/team/${siteId}/webhooks`)
      .then((res) => {
        if (!res.ok) throw Error()
        return res.json()
      })
      .then((data: WebhookData) => {
        setUrl(data.revalidateUrl || "")
        remember(data.revalidateUrl || "")
        setConfigured(data.configured)
      })
      .catch(() => setMessage({ type: "error", text: "Failed to load webhook settings" }))
      .finally(() => setLoading(false))
  }, [siteId])

  async function handleSave() {
    setSaving(true)
    setMessage(null)
    setTestResult(null)

    try {
      const body: Record<string, string> = {}
      if (url.trim()) body.revalidateUrl = url.trim()
      if (secret.trim()) body.revalidateSecret = secret.trim()

      if (!body.revalidateUrl && !body.revalidateSecret) {
        setMessage({ type: "error", text: "Provide at least a URL or secret." })
        return
      }

      const res = await fetch(`/api/team/${siteId}/webhooks`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Failed to save" })
        return
      }

      setConfigured(data.configured)
      remember(data.revalidateUrl)
      setUrl(data.revalidateUrl)
      setSecret("")
      toast.success("Webhook settings saved")
    } catch {
      setMessage({ type: "error", text: "Network error" })
    } finally {
      setSaving(false)
    }
  }

  async function handleTest() {
    setTesting(true)
    setTestResult(null)
    setMessage(null)

    try {
      const res = await fetch(`/api/team/${siteId}/webhooks/test`, {
        method: "POST",
      })

      const data: TestResult = await res.json()
      setTestResult(data)
    } catch {
      setTestResult({ success: false, error: "Network error" })
    } finally {
      setTesting(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    setMessage(null)
    setTestResult(null)

    try {
      const res = await fetch(`/api/team/${siteId}/webhooks`, {
        method: "DELETE",
      })

      if (res.ok) {
        remember("")
        confirmRemoval(false)
        setUrl("")
        setSecret("")
        setConfigured(false)
        toast.success("Webhook settings removed")
      } else {
        const data = await res.json()
        setMessage({ type: "error", text: data.error || "Failed to remove" })
      }
    } catch {
      setMessage({ type: "error", text: "Network error" })
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <p role="status"><Ui text="Loading webhook settings…" /></p>
  const busy = saving || testing || deleting
  const changed = url.trim() !== saved || !!secret.trim()
  const needsSecret = !configured || url.trim() !== saved

  return (
    <form
      className="ws-settings-card"
      onSubmit={(e) => {
        e.preventDefault()
        if (!busy && changed && !removing) void handleSave()
      }}
    >
      <h3>{configured ? "Connected endpoint" : "Connect an endpoint"}</h3>
      <label>
        <Ui text="Revalidation URL" />
        <input
          type="url"
          required
          disabled={busy || removing}
          placeholder="https://example.com/api/revalidate"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </label>
      <label>
        {needsSecret ? "Secret" : "Replace secret"}
        <input
          type="password"
          autoComplete="new-password"
          disabled={busy || removing}
          required={needsSecret}
          placeholder={
            needsSecret
              ? "Enter the token used by your endpoint"
              : "Leave blank to keep your current secret"
          }
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
        />
      </label>
      <p>
        <Ui text="Prototype sends a GET request with a" /> <code><Ui text="secret" /></code> <Ui text="query parameter. Verify it before refreshing cached pages. Changing the URL requires entering the secret again." />
      </p>
      {message && <p role={message.type === "error" ? "alert" : "status"}>{message.text}</p>}
      {testResult && (
        <p role={testResult.success ? "status" : "alert"}>
          {testResult.success ? "Endpoint responded" : String(testResult.error || "Test failed")}{" "}
          {testResult.status && " · HTTP " + testResult.status}
        </p>
      )}
      {removing && (
        <p role="alert">
          <Ui text="Remove the saved URL and secret? This stops project webhook notifications." />
        </p>
      )}
      <footer>
        {removing ? (
          <>
            <button type="button" disabled={busy} onClick={() => confirmRemoval(false)}>
              <Ui text="Cancel" />
            </button>
            <button type="button" className="text-red-700" disabled={busy} onClick={handleDelete}>
              {deleting ? "Removing…" : "Confirm removal"}
            </button>
          </>
        ) : (
          <>
            {(configured || saved) && (
              <button
                className="text-red-700 mr-auto"
                type="button"
                disabled={busy}
                onClick={() => confirmRemoval(true)}
              >
                <Ui text="Remove" />
              </button>
            )}
            {configured && (
              <button type="button" disabled={busy || changed} onClick={handleTest}>
                {testing ? "Testing…" : "Send test"}
              </button>
            )}
            <button
              className="ws-save"
              disabled={busy || !changed || !url.trim() || (needsSecret && !secret.trim())}
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        )}
      </footer>
    </form>
  )
}
