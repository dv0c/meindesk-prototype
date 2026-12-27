"use client"
import {Ui} from "@/builder/Preferences"


import { useState } from "react"
import { useRouter } from "next/navigation"
import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"

type RecordInfo = { type: string; domain: string; value: string }
type DomainStatus = {
  status: string
  domainJson?: { verification?: RecordInfo[] }
  configJson?: { misconfigured?: boolean }
}
export function DomainsSettings({
  site,
  configured,
  owner,
}: {
  site: { id: string; subdomain: string | null; url: string }
  configured: boolean
  owner: boolean
}) {
  const router = useRouter()
  const host = site.url.replace(/^https?:\/\//i, "").split("/")[0]
  const fallback = site.subdomain + ".meindesk.gr"
  const local = host.split(":")[0].endsWith(".localhost")
  const [custom, connect] = useState(local || host === fallback ? "" : host)
  const [domain, type] = useState("")
  const [status, set] = useState<DomainStatus>()
  const [busy, wait] = useState(false)
  const [remove, confirm] = useState(false)
  const [error, warn] = useState("")
  const endpoint = "/api/site/" + site.id + "/domains"

  async function submit(method: "POST" | "DELETE" | "GET") {
    wait(true)
    warn("")
    const value = domain.trim().toLowerCase()
    try {
      const response = await fetch(
        endpoint + (method === "POST" ? "" : "?domain=" + encodeURIComponent(custom)),
        {
          method,
          headers: { "Content-Type": "application/json" },
          body: method === "POST" ? JSON.stringify({ domain: value }) : undefined,
        },
      )
      if (!response.ok) throw Error((await response.text()).slice(0, 200))
      if (method === "GET") set(await response.json())
      else {
        set(undefined)
        connect(method === "POST" ? value : "")
        type("")
        confirm(false)
        router.refresh()
      }
    } catch (e) {
      warn((e as Error).message || "Unable to update this domain.")
    } finally {
      wait(false)
    }
  }
  return (
    <div className="ws-settings-card">
      <div className="ws-id">
        <Globe size={18} />
        {local ? host : fallback}
        <span><Ui text="Default" /></span>
      </div>
      {custom && (
        <>
          <div className="ws-id">
            <Globe size={18} />
            {custom}
            {status && (
              <span>
                {status.status === "Valid" && !status.configJson?.misconfigured
                  ? "Verified"
                  : "DNS setup required"}
              </span>
            )}
          </div>
          {status?.domainJson?.verification?.map((r) => (
            <p key={r.domain + r.value}>
              {r.type} · {r.domain} · <code>{r.value}</code>
            </p>
          ))}
        </>
      )}
      {!owner ? (
        <p><Ui text="The project owner manages domains." /></p>
      ) : !configured ? (
        <p><Ui text="Custom domains require a configured hosting provider." /></p>
      ) : custom ? (
        <div className="ws-id">
          {remove ? (
            <>
              <p><Ui text="Disconnect" /> {custom}?</p>
              <Button disabled={busy} variant="destructive" onClick={() => submit("DELETE")}>
                <Ui text="Disconnect" />
              </Button>
              <Button variant="outline" onClick={() => confirm(false)}>
                <Ui text="Cancel" />
              </Button>
            </>
          ) : (
            <>
              <Button disabled={busy} onClick={() => submit("GET")}>
                <Ui text="Check DNS" />
              </Button>
              <Button variant="outline" onClick={() => confirm(true)}>
                <Ui text="Remove" />
              </Button>
            </>
          )}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void submit("POST")
          }}
        >
          <label>
            <Ui text="Custom domain" />
            <input
              required
              value={domain}
              onChange={(e) => type(e.target.value)}
              placeholder="www.example.com"
            />
          </label>
          <Button disabled={busy || !domain.trim()}><Ui text="Connect domain" /></Button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
