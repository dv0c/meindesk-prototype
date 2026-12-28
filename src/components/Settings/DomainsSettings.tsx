"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Check, Copy, Globe, LoaderCircle, LockKeyhole } from "lucide-react"
import { Button } from "@/components/ui/button"

type Status = {
  active: boolean
  target: string
  primary?: string
  events: { id: string; host: string; message: string; at: string }[]
  domains: {
    host: string
    token: string
    ssl: boolean
    txt: boolean
    address: boolean
    cloudflare: boolean
    detail: string
    checked: string | null
    lastSuccess: string | null
    certificateEnd: string | null
    queued: boolean
  }[]
}

function RecordValue({ value }: { value: string }) {
  const [copied, set] = useState(false)
  return (
    <button
      type="button"
      className="flex items-center gap-2 text-left font-mono text-xs break-all hover:text-orange-600"
      title="Copy value"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          set(true)
          setTimeout(() => set(false), 1600)
        } catch {
          window.prompt("Copy this DNS value", value)
        }
      }}
    >
      {value}
      {copied ? (
        <Check size={14} className="shrink-0 text-emerald-600" />
      ) : (
        <Copy size={14} className="shrink-0" />
      )}
    </button>
  )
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
  const endpoint = "/api/site/" + site.id + "/domains"
  const [status, set] = useState<Status>()
  const [input, type] = useState("")
  const [busy, wait] = useState(false)
  const [remove, confirm] = useState("")
  const [pair, setPair] = useState(true)
  const [error, warn] = useState("")
  const sequence = useRef(0)
  const load = useCallback(
    async (method = "GET", body?: object) => {
      const id = ++sequence.current
      if (method !== "GET") wait(true)
      try {
        const response = await fetch(endpoint, {
          method,
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!response.ok)
          throw Error(
            response.status >= 500 ? "Domain service unavailable. Please retry." : await response.text(),
          )
        const next: Status = await response.json()
        if (id === sequence.current) {
          set(next)
          if (method !== "GET") warn("")
          if (method !== "GET") {
            confirm("")
            if (method === "POST") type("")
          }
        }
      } catch (e) {
        if (id === sequence.current) warn((e as Error).message)
      } finally {
        if (method !== "GET") wait(false)
      }
    },
    [endpoint],
  )
  useEffect(() => {
    if (!owner || !configured || busy) return
    void load()
    const timer = setInterval(() => {
      if (!document.hidden) void load()
    }, 15000)
    return () => {
      clearInterval(timer)
      sequence.current++
    }
  }, [load, owner, configured, busy])
  const fallback = site.subdomain + ".meindesk.gr"
  return (
    <div className="space-y-4 text-sm">
      <section className="space-y-4 rounded-2xl border bg-white p-5">
        <div className="flex items-center gap-2">
          <Globe size={18} />
          <a
            href={"https://" + fallback}
            target="_blank"
            rel="noreferrer"
            className="break-all font-medium"
          >
            {fallback} ↗
          </a>
          <span className="ml-auto text-xs text-zinc-500">Default</span>
        </div>
        {error && (
          <p role="alert" className="text-red-700">
            {error}{" "}
            <button
              className="underline"
              onClick={() => {
                warn("")
                void load()
              }}
            >
              Dismiss
            </button>
          </p>
        )}
        {!owner ? (
          <p>Only the website owner can manage domains.</p>
        ) : !configured ? (
          <p>Domain routing is unavailable.</p>
        ) : !status ? (
          <p>Loading…</p>
        ) : !status.active ? (
          <p>Activate this website to enable routing.</p>
        ) : (
          <form
            className="space-y-3 border-t pt-4"
            onSubmit={(e) => {
              e.preventDefault()
              void load("POST", { domain: input, pair })
            }}
          >
            <div className="flex flex-wrap gap-2">
              <input
                className="min-w-0 flex-1 rounded-lg border px-3 py-2"
                required
                aria-label="Domain name"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="example.com"
                value={input}
                onChange={(e) => type(e.target.value)}
              />
              <Button disabled={busy || !input.trim()}>Add domain</Button>
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={pair} onChange={(e) => setPair(e.target.checked)} />
              Connect both the root domain and www when applicable
            </label>
            <p className="text-xs text-zinc-600">
              Verified aliases redirect to the primary domain with a permanent 301. Your default address
              stays available.
            </p>
          </form>
        )}
      </section>
      {owner &&
        status?.domains.map((d) => {
          const primary = status.primary === d.host
          const expiring = d.certificateEnd && Date.parse(d.certificateEnd) < Date.now() + 14 * 86400000
          return (
            <section key={d.token} className="space-y-4 rounded-2xl border bg-white p-5">
              <div className="flex flex-wrap items-center gap-2">
                <LockKeyhole size={17} />
                <strong className="break-all text-base">{d.host}</strong>
                {d.ssl && (
                  <a
                    className="ml-auto text-emerald-700"
                    href={"https://" + d.host}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {primary ? "Primary" : "Alias"} ↗
                  </a>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {["Ownership", d.cloudflare ? "Cloudflare" : "DNS routing", "SSL & website"].map(
                  (label, i) => {
                    const done = [d.txt, d.address, d.ssl][i]
                    return (
                      <div
                        key={label}
                        className={
                          "flex items-center gap-2 rounded-xl p-3 text-xs " +
                          (done ? "bg-emerald-50 text-emerald-800" : "bg-zinc-100")
                        }
                      >
                        {done ? <Check size={14} /> : <LoaderCircle size={14} />}
                        {label} · {done ? "Ready" : "Pending"}
                      </div>
                    )
                  },
                )}
              </div>
              <p role="status" className={d.ssl && !expiring ? "text-emerald-800" : "text-amber-800"}>
                {!status.active ? "Paused" : d.queued ? "Check queued · " + d.detail : d.detail}
              </p>
              <div className="space-y-1 text-xs text-zinc-600">
                {d.checked && <p>Last attempt · {new Date(d.checked).toLocaleString()}</p>}
                {d.lastSuccess && <p>Last verified · {new Date(d.lastSuccess).toLocaleString()}</p>}
                {d.certificateEnd && (
                  <p className={expiring ? "font-semibold text-red-700" : ""}>
                    Certificate expires · {new Date(d.certificateEnd).toLocaleString()}
                  </p>
                )}
              </div>
              <details open={!d.ssl} className="space-y-3">
                <summary className="cursor-pointer font-medium">DNS records</summary>
                <p>
                  Keep both records. For providers that append the zone, use @ and _meindesk at the root,
                  or www and _meindesk.www for www.
                </p>
                <div className="divide-y rounded-xl border">
                  {[
                    ["TXT", "_meindesk." + d.host, d.token],
                    ["A", d.host, status.target],
                  ].map(([kind, name, value]) => (
                    <div key={kind} className="grid items-start gap-3 p-4 sm:grid-cols-[40px_1fr_1.5fr]">
                      <strong>{kind}</strong>
                      <div>
                        Name
                        <RecordValue value={name} />
                      </div>
                      <div>
                        Value
                        <RecordValue value={value} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-zinc-600">
                  Cloudflare · Start with DNS only. After HTTPS is verified, use Full (strict) and enable
                  proxying. Allow /.well-known/ paths through without redirects, challenges or caching.
                </p>
              </details>
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <Button
                  variant="outline"
                  disabled={busy || !status.active || d.queued}
                  onClick={() => load("PATCH", { token: d.token, action: "retry" })}
                >
                  Retry verification
                </Button>
                {!primary && d.ssl && (
                  <Button
                    disabled={busy}
                    onClick={() => load("PATCH", { token: d.token, action: "primary" })}
                  >
                    Make primary
                  </Button>
                )}
                {remove === d.token ? (
                  <>
                    <Button variant="outline" onClick={() => confirm("")}>
                      Cancel
                    </Button>
                    <Button
                      disabled={busy}
                      variant="destructive"
                      onClick={() => load("DELETE", { token: d.token })}
                    >
                      Confirm disconnect
                    </Button>
                  </>
                ) : (
                  <Button disabled={busy} variant="outline" onClick={() => confirm(d.token)}>
                    Disconnect
                  </Button>
                )}
              </div>
            </section>
          )
        })}
      {!!status?.events.length && (
        <details className="rounded-2xl border bg-white p-5">
          <summary className="cursor-pointer font-semibold">Domain activity</summary>
          <ol className="mt-4 divide-y">
            {status.events.map((e) => (
              <li key={e.id} className="break-words py-3">
                <div className="text-xs text-zinc-500">
                  {new Date(e.at).toLocaleString()} · {e.host}
                </div>
                {e.message}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  )
}
