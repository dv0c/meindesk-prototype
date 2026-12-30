"use client"

import { WorkspaceSelect } from "@/builder/WorkspaceSelect"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { BookOpen, Braces, Copy, Loader2, Play, Terminal } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  validProject,
  methods,
  scopeFor,
  sampleBody,
  checkBody,
  snippets,
  type Method,
  type Resource,
} from "./playgroundRequest"
import { resources, v2Endpoints } from "@/builder/contentV2"
import { endpoints as legacy, hints } from "./contentApi"

export function ApiPlayground({
  siteId,
  className,
  title,
  hideHeader = false,
  preferV2 = false,
  allowWrites = false,
  publicDocs = false,
}: {
  siteId: string
  className?: string
  title?: string
  hideHeader?: boolean
  preferV2?: boolean
  allowWrites?: boolean
  publicDocs?: boolean
}) {
  const [v2, version] = useState(preferV2)
  const [method, chooseMethod] = useState<Method>("GET")
  const [secret, authorize] = useState("")
  const [revision, match] = useState("")
  const [bodies, edit] = useState<Record<string, string>>({})
  const writing = allowWrites && v2 && method !== "GET"
  const [project, setProject] = useState("")
  const personal = publicDocs && v2
  const target = personal ? project.trim() || (writing ? "" : siteId) : siteId
  const invalidProject = personal && !validProject(target)
  const hasBody = writing && method !== "DELETE"
  const token = secret.trim().replace(/^Bearer\s+/i, "")
  const endpoints = writing
    ? resources.map((r) => [
        r + (method === "POST" ? "" : "/:id"),
        r[0].toUpperCase() + r.slice(1),
        r + ":" + scopeFor[method],
        "",
      ])
    : v2
      ? v2Endpoints
      : legacy
  const [origin, setOrigin] = useState("")
  useEffect(() => setOrigin(window.location.origin), [])
  const [index, select] = useState("0")
  const [path, , description, query] = endpoints[Number(index)]
  const resource = path.split("/")[0] as Resource
  const bodyKey = method + "/" + resource
  const raw = hasBody ? (bodies[bodyKey] ?? sampleBody(resource, method === "PATCH")) : ""
  const bodyError = hasBody ? checkBody(raw) : ""
  function updateBody(text: string) {
    edit((prev) => ({ ...prev, [bodyKey]: text }))
    show(null)
  }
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
    (invalidProject ? "YOUR_PROJECT_ID" : target) +
    "/" +
    path.replace(/:(\w+)/g, (match, key) => encodeURIComponent(values[key]?.trim() || "") || match) +
    (search.size ? "?" + search : "")
  const invalid =
    (v2 && path === "search" && !values.q?.trim()) ||
    params.some((k) => !values[k]?.trim() || /^\.{1,2}$/.test(values[k].trim())) ||
    fields.some((k) => k.startsWith("rel") && !values[k]?.trim())
  const rev = revision.trim().replace(/^"([^"]+)"$/, "$1")
  const badKey = writing && !/^mdw_[\w-]{43}$/.test(token)
  const badId =
    /mdw_[\w-]{43}/.test(url) ||
    (writing && method !== "POST" && !/^[a-zA-Z0-9_-]{1,80}$/.test(values.id?.trim() || ""))
  const badRevision = rev && !/^[a-f0-9]{24}$/i.test(rev)
  const disabled = invalidProject || loading || invalid || !!bodyError || badKey || badId || !!badRevision
  const samples =
    invalidProject || bodyError || badId || badRevision
      ? null
      : snippets(method, url, hasBody ? raw : undefined, rev)
  const code =
    tab === "cURL"
      ? samples?.curl
      : tab === "JavaScript"
        ? samples?.js
        : tab === "Headers"
          ? result?.headers
          : result?.body
  function switchMethod(next: Method) {
    if (next === method) return
    const name = path.split("/")[0]
    const i =
      next === "GET" ? v2Endpoints.findIndex((e) => e[0] === name) : resources.indexOf(name as Resource)
    select(String(Math.max(i, 0)))
    chooseMethod(next)
    if (next === "GET") authorize("")
    set(next === "PATCH" || next === "DELETE" ? { id: values.id || "" } : {})
    match("")
    show(null)
    view("Response")
  }
  async function send() {
    if (disabled) return
    if (
      method === "DELETE" &&
      !window.confirm(
        "Remove " +
          resource +
          "/" +
          values.id.trim() +
          " from project " +
          target +
          " in the draft? The live site stays unchanged until you publish.",
      )
    )
      return
    busy(true)
    show(null)
    view("Response")
    const start = performance.now()
    try {
      const res = await fetch(url, {
        method,
        mode: "same-origin",
        redirect: "error",
        credentials: writing ? "omit" : "same-origin",
        headers: {
          Accept: "application/json",
          ...(writing ? { Authorization: "Bearer " + token } : {}),
          ...(hasBody ? { "Content-Type": "application/json" } : {}),
          ...(writing && rev ? { "If-Match": JSON.stringify(rev) } : {}),
        },
        body: hasBody ? raw : undefined,
        signal: AbortSignal.timeout(30000),
      })
      const responseText = await res.text()
      let body = responseText || "Empty response"
      try {
        body = JSON.stringify(JSON.parse(responseText), null, 2)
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
        body: writing
          ? "Request interrupted. Check the draft before retrying."
          : "Request failed or timed out. Check your connection and try again.",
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
      data-agent-ignore={writing ? true : undefined}
      data-slot="card"
      className={cn("min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground", className)}
    >
      <header className="flex items-center justify-between gap-2 border-b px-5 py-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Terminal size={17} />
          {title || (hideHeader ? "Request" : "API Console")}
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
        className="grid min-w-0 grid-cols-1 gap-4 p-5"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        {v2 && allowWrites && (
          <div data-agent-ignore className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="HTTP method"
              className="inline-flex max-w-full flex-wrap rounded-xl bg-muted p-1"
            >
              {methods.map((m) => (
                <button
                  type="button"
                  disabled={loading}
                  key={m}
                  aria-pressed={m === method}
                  onClick={() => switchMethod(m)}
                  className={cn(
                    "rounded-lg px-2 py-2 font-mono text-xs font-semibold sm:px-3",
                    m === method ? "bg-background shadow-sm" : "text-muted-foreground",
                    m === method &&
                      {
                        GET: "text-emerald-600",
                        POST: "text-blue-600",
                        PATCH: "text-amber-600",
                        DELETE: "text-red-600",
                      }[m],
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {writing ? "Draft only" : "Published content"}
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <WorkspaceSelect
            label="API version"
            value={v2 ? "v2" : "v1"}
            options={{ v1: "v1", v2: "v2" }}
            disabled={loading}
            change={(v) => {
              chooseMethod("GET")
              authorize("")
              match("")
              view("Response")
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
              match("")
              select(v)
              set({})
              show(null)
            }}
            options={Object.fromEntries(endpoints.map((e, i) => [i, e[1]]))}
            disabled={loading}
          />
          {!writing && (
            <Button
              type="submit"
              className="ml-auto"
              disabled={disabled}
              variant={method === "DELETE" ? "destructive" : "default"}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Play />}
              {loading ? "Sending…" : method === "DELETE" ? "Delete draft record" : "Send request"}
            </Button>
          )}
        </div>
        {personal && (
          <label className="grid min-w-0 gap-2 text-xs font-medium">
            Project ID {writing ? "· required" : "· optional"}
            <Input
              aria-label="Project ID"
              autoComplete="off"
              spellCheck={false}
              placeholder={writing ? "Your 24-character project ID" : siteId}
              disabled={loading}
              value={project}
              aria-invalid={invalidProject && !!project}
              onChange={(e) => {
                setProject(e.target.value.trim())
                authorize("")
                match("")
                set({})
                edit({})
                show(null)
              }}
            />
            <span className="font-normal text-muted-foreground">
              {invalidProject && project
                ? "Enter a 24-character hexadecimal ID."
                : writing
                  ? "Use the project ID from Developer Hub and a key for that project."
                  : "Leave blank to try the published docs site."}
            </span>
          </label>
        )}
        <div className="flex min-w-0 items-center gap-3 rounded-lg border bg-muted/40 px-3 py-2">
          <strong className="font-mono text-xs">{method}</strong>
          <code className="min-w-0 flex-1 select-all break-all text-xs leading-5">{url}</code>
          <button type="button" aria-label="Copy URL" onClick={() => copy(url)}>
            <Copy size={15} />
          </button>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {writing ? (
            <>
              Required permission <code>{description}</code> · Changes stay private until published.
            </>
          ) : (
            description
          )}
        </p>
        {params.length + fields.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-3">
            {[...params, ...fields].map((k) => (
              <label key={k} className="grid gap-1 text-xs">
                {writing ? "Document ID" : k}
                {params.includes(k) || k.startsWith("rel") || (v2 && path === "search" && k === "q")
                  ? " *"
                  : ""}
                <Input
                  disabled={loading}
                  placeholder={writing ? "Document ID from data.id" : hints[k] || "ID or slug"}
                  type={["limit", "page"].includes(k) ? "number" : "text"}
                  min={1}
                  max={k === "limit" ? (v2 ? 100 : 500) : undefined}
                  value={values[k] || ""}
                  onChange={(e) => {
                    if (writing) match("")
                    set({ ...values, [k]: e.target.value })
                    show(null)
                  }}
                />
              </label>
            ))}
          </div>
        )}
        {writing && (
          <>
            <div className="grid gap-3 rounded-xl border p-4">
              <label className="grid gap-2 text-xs font-medium">
                API key
                <Input
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="API key"
                  placeholder="mdw_…"
                  disabled={loading || invalidProject}
                  value={secret}
                  onChange={(e) => {
                    authorize(e.target.value)
                    show(null)
                  }}
                />
              </label>
              <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <span>
                  {badKey && secret
                    ? "Check the key format."
                    : "Kept in memory for this site. Cleared when you switch to GET or leave."}
                </span>
                <button
                  type="button"
                  disabled={loading || !secret}
                  onClick={() => authorize("")}
                  className="underline"
                >
                  Clear
                </button>
              </div>
              {method !== "POST" && (
                <label className="grid gap-1 text-xs">
                  If-Match · optional draft revision
                  <Input
                    aria-label="If-Match"
                    placeholder="data.revision"
                    value={revision}
                    disabled={loading}
                    onChange={(e) => {
                      match(e.target.value)
                      show(null)
                    }}
                  />
                  {badRevision && <span className="text-red-600">Enter a 24-character revision ID.</span>}
                </label>
              )}
            </div>
            {hasBody && (
              <div className="min-w-0 overflow-hidden rounded-xl border bg-[#191a1e] text-zinc-100">
                <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-xs">
                  <strong>Body</strong>
                  <span className="font-mono text-amber-300">JSON</span>
                  <button
                    type="button"
                    className="ml-auto disabled:opacity-40"
                    disabled={loading || !!bodyError}
                    onClick={() => updateBody(JSON.stringify(JSON.parse(raw), null, 2))}
                  >
                    Format
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => updateBody(sampleBody(resource, method === "PATCH"))}
                  >
                    Reset example
                  </button>
                </div>
                <textarea
                  aria-label="JSON body"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={loading}
                  className="block min-h-48 w-full resize-y bg-transparent p-4 font-mono text-sm leading-6 text-zinc-100 outline-offset-[-2px]"
                  rows={9}
                  value={raw}
                  onChange={(e) => updateBody(e.target.value)}
                />
                <div
                  className={cn(
                    "border-t border-white/10 px-4 py-2 text-xs",
                    bodyError ? "text-red-300" : "text-emerald-300",
                  )}
                  role="status"
                >
                  {bodyError || "Valid JSON"} · {new TextEncoder().encode(raw).length} B
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-3">
              {!invalidProject && (
                <a className="mr-auto text-xs underline" href={"/dashboard/" + target + "?panel=publish"}>
                  Review drafts
                </a>
              )}
              <Button
                type="submit"
                disabled={disabled}
                variant={method === "DELETE" ? "destructive" : "default"}
              >
                {loading ? "Sending…" : method === "DELETE" ? "Delete draft record" : "Send request"}
              </Button>
            </div>
          </>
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
                className={result.status >= 200 && result.status < 300 ? "text-emerald-600" : "text-red-600"}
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
