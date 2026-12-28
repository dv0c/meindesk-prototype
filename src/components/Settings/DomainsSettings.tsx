"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Check, Copy, Globe, LoaderCircle, LockKeyhole } from "lucide-react"
import { Button } from "@/components/ui/button"

type Status = {
  active: boolean
  target: string
  domain: null | {
    host: string
    token: string
    txt: boolean
    address: boolean
    conflict: boolean
    ssl: boolean
    checked: number
  }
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
  const [remove, confirm] = useState(false)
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
          warn("")
          if (method !== "GET") {
            confirm(false)
            type("")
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
  const d = status?.domain
  useEffect(() => {
    if (!owner || !configured || busy) return
    void load()
    const timer = setInterval(
      () => {
        if (!document.hidden) void load()
      },
      d?.ssl ? 60000 : 10000,
    )
    return () => {
      clearInterval(timer)
      sequence.current++
    }
  }, [load, owner, configured, busy, d?.ssl])
  const fallback = site.subdomain + ".meindesk.gr"
  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center gap-3 rounded-2xl border bg-white p-5">
        <Globe size={19} />
        <a
          className="break-all font-medium hover:underline"
          href={"https://" + fallback}
          target="_blank"
          rel="noreferrer"
        >
          {fallback} ↗
        </a>
        <span className="ml-auto text-xs text-zinc-500">Default</span>
      </div>
      <section className="space-y-5 rounded-2xl border bg-white p-5 sm:p-6">
        <h4 className="flex items-center gap-2 font-semibold">
          <LockKeyhole size={17} /> Custom domain
        </h4>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        {!owner ? (
          <p>Only the website owner can manage domains.</p>
        ) : !configured ? (
          <p>Domain routing is unavailable in this environment.</p>
        ) : !status ? (
          <p>Checking domain settings…</p>
        ) : (
          <>
            {!status.active && <p>Activate your website to enable custom routing.</p>}
            {!d ? (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  void load("POST", { domain: input })
                }}
              >
                <p className="text-zinc-600">
                  Connect one domain or subdomain. Your default address stays available.
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    required
                    aria-label="Domain name"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="example.com"
                    className="min-w-0 flex-1 rounded-lg border px-3 py-2"
                    value={input}
                    onChange={(e) => type(e.target.value)}
                  />
                  <Button disabled={busy || !status.active || !input.trim()}>Add domain</Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="break-all text-lg">{d.host}</strong>
                  {d.ssl ? (
                    <a
                      className="text-emerald-700"
                      href={"https://" + d.host}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Visit site ↗
                    </a>
                  ) : (
                    <span role="status">
                      {d.conflict
                        ? "Already connected elsewhere"
                        : !status.active
                          ? "Paused"
                          : d.address && d.txt
                            ? "Issuing SSL certificate"
                            : "Awaiting DNS"}
                    </span>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {["Ownership", "DNS routing", "SSL certificate"].map((label, i) => {
                    const done = [d.txt, d.address, d.ssl][i]
                    return (
                      <div
                        key={label}
                        className={
                          "flex items-center gap-2 rounded-xl p-3 text-xs " +
                          (done ? "bg-emerald-50 text-emerald-800" : "bg-zinc-100")
                        }
                      >
                        {done ? <Check size={15} /> : <LoaderCircle size={15} />}
                        {label} · {done ? "Ready" : "Pending"}
                      </div>
                    )
                  })}
                </div>
                <p>
                  Add both records at your DNS provider and keep them in place. Use DNS only. Remove
                  conflicting A, AAAA or CNAME records for this hostname.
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
                  If your provider appends the zone, enter only the relative name. For the root domain
                  use @ and _meindesk. Verification runs automatically, even after you leave this page.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                  <span className="text-xs text-zinc-500">
                    {d.checked
                      ? "Last check " + new Date(d.checked).toLocaleString()
                      : "Waiting for first check"}
                  </span>
                  {remove ? (
                    <>
                      <Button variant="outline" onClick={() => confirm(false)}>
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
                    <Button disabled={busy} variant="outline" onClick={() => confirm(true)}>
                      Disconnect
                    </Button>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  )
}
