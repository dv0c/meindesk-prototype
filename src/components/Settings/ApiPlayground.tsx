"use client"

import { WorkspaceSelect } from "@/builder/WorkspaceSelect"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { BookOpen, Braces, Copy, Loader2, Play, Terminal } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { v2Endpoints } from "@/builder/contentV2"
import { endpoints as legacy, hints } from "./contentApi"

export function ApiPlayground({
  siteId,
  className,
  hideHeader = false,
  preferV2 = false,
}: {
  siteId: string
  className?: string
  hideHeader?: boolean
  preferV2?: boolean
}) {
  const [v2, version] = useState(preferV2)
  const endpoints = v2 ? v2Endpoints : legacy
  const [origin, setOrigin] = useState("")
  useEffect(() => setOrigin(window.location.origin), [])
  const [index, select] = useState("0")
  const [path, , description, query] = endpoints[Number(index)]
  const [values, set] = useState<Record<string, string>>({})
  const [loading, busy] = useState(false)
  const [tab, view] = useState("Response")
  const [result, show] = useState<{
    body: string
    status: number
    time: number
    headers: string
  } | null>(null)
  const params = path
    .split("/")
    .filter((x) => x.startsWith(":"))
    .map((x) => x.slice(1))
  const fields = query.split(" ").filter(Boolean)
  const search = new URLSearchParams()
  for (const key of fields) if (values[key]?.trim()) search.set(key, values[key].trim())
  const url =
    origin +
    (v2 ? "/api/v2/" : "/api/v1/") +
    siteId +
    "/" +
    path.replace(/:(\w+)/g, (match, key) => encodeURIComponent(values[key]?.trim() || "") || match) +
    (search.size ? "?" + search : "")
  const invalid =
    (v2 && path === "search" && !values.q?.trim()) ||
    params.some((k) => !values[k]?.trim() || /^\.{1,2}$/.test(values[k].trim())) ||
    fields.some((k) => k.startsWith("rel") && !values[k]?.trim())
  const code =
    tab === "cURL"
      ? "curl -H 'Accept: application/json' '" + url.replaceAll("'", "%27") + "'"
      : tab === "JavaScript"
        ? "const response = await fetch(" +
          JSON.stringify(url) +
          ")\nif (!response.ok) throw Error(String(response.status))\nconst data = await response.json()"
        : tab === "Headers"
          ? result?.headers
          : result?.body

  async function send() {
    if (loading || invalid) return
    busy(true)
    show(null)
    view("Response")
    const start = performance.now()
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(30000),
      })
      const raw = await res.text()
      let body = raw || "Empty response"
      try {
        body = JSON.stringify(JSON.parse(raw), null, 2)
      } catch {
        /* Display plain text errors verbatim. */
      }
      show({
        body,
        status: res.status,
        time: Math.round(performance.now() - start),
        headers: Array.from(res.headers, ([k, v]) => k + ": " + v).join("\n"),
      })
    } catch {
      show({
        status: 0,
        time: Math.round(performance.now() - start),
        body: "Request failed or timed out. Check your connection and try again.",
        headers: "No headers received.",
      })
    } finally {
      busy(false)
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast.success("Copied")
    } catch {
      toast.error("Clipboard unavailable. Select the text to copy it.")
    }
  }
  return (
    <section
      data-slot="card"
      className={cn("min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground", className)}
    >
      <header className="flex items-center justify-between gap-2 border-b px-5 py-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Terminal size={17} />
          {hideHeader ? "Request" : "API Console"}
        </h3>
        <a
          className="flex items-center gap-2 text-xs font-medium hover:underline"
          href={v2 ? "https://meindesk.gr/prototype/docs" : "/prototype/docs?site=" + siteId}
        >
          <BookOpen size={15} />
          API docs
        </a>
      </header>
      <form
        className="grid gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <WorkspaceSelect
            label="API version"
            value={v2 ? "v2" : "v1"}
            options={{ v1: "v1", v2: "v2" }}
            disabled={loading}
            change={(v) => {
              version(v === "v2")
              select("0")
              set({})
              show(null)
            }}
          />
          <WorkspaceSelect
            label="Endpoint"
            value={index}
            change={(v) => {
              select(v)
              set({})
              show(null)
            }}
            options={Object.fromEntries(endpoints.map((e, i) => [i, e[1]]))}
            disabled={loading}
          />
          <Button type="submit" className="ml-auto" disabled={loading || invalid}>
            {loading ? <Loader2 className="animate-spin" /> : <Play />}
            {loading ? "Sending…" : "Send request"}
          </Button>
        </div>
        <div className="flex min-w-0 items-center gap-3 rounded-lg border bg-muted/40 px-3 py-2">
          <strong className="font-mono text-xs text-emerald-700 dark:text-emerald-400">GET</strong>
          <code className="min-w-0 flex-1 select-all break-all text-xs leading-5">{url}</code>
          <button type="button" aria-label="Copy URL" onClick={() => copy(url)}>
            <Copy size={15} />
          </button>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">{description}</p>
        {params.length + fields.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-3">
            {[...params, ...fields].map((k) => (
              <label key={k} className="grid gap-1 text-xs">
                {k}
                {params.includes(k) || k.startsWith("rel") || (v2 && path === "search" && k === "q")
                  ? " *"
                  : ""}
                <Input
                  disabled={loading}
                  placeholder={hints[k] || "ID or slug"}
                  type={["limit", "page"].includes(k) ? "number" : "text"}
                  min={1}
                  max={k === "limit" ? (v2 ? 100 : 500) : undefined}
                  value={values[k] || ""}
                  onChange={(e) => {
                    set({ ...values, [k]: e.target.value })
                    show(null)
                  }}
                />
              </label>
            ))}
          </div>
        )}
      </form>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y bg-muted/30 px-5 py-2 text-xs">
        {["Response", "Headers", "cURL", "JavaScript"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className="py-2 text-muted-foreground aria-pressed:font-semibold aria-pressed:text-foreground"
            onClick={() => view(t)}
          >
            {t}
          </button>
        ))}
        <span className="ml-auto font-mono" role="status">
          {result && (
            <>
              <b
                className={
                  result.status >= 200 && result.status < 300 ? "text-emerald-600" : "text-red-600"
                }
              >
                {result.status || "Network error"}
              </b>{" "}
              · {result.time} ms
            </>
          )}
        </span>
        <button
          disabled={!code}
          className="disabled:opacity-40"
          aria-label={"Copy " + tab}
          onClick={() => code && copy(code)}
        >
          <Copy size={15} />
        </button>
      </div>
      {code ? (
        <pre className="max-h-[55vh] min-h-56 overflow-auto bg-[#191a1e] p-5 font-mono text-xs leading-6 text-zinc-100">
          {code}
        </pre>
      ) : (
        <div className="flex min-h-56 flex-col items-center justify-center gap-2 p-5 text-center text-sm">
          <Braces className="mb-1 text-muted-foreground" />
          <strong>{loading ? "Waiting for response…" : "Ready to send"}</strong>
          <p className="text-xs text-muted-foreground">
            {invalid
              ? "Fill in the required fields above."
              : "Send a request to inspect the response body and headers."}
          </p>
        </div>
      )}
    </section>
  )
}
