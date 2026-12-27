import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, useTransition } from "react"
import { routeLink } from "./WorkspaceFrame"
import { studios, type StudioName } from "./studios"

// Within a project the workspace stays mounted, including its draft and queued writes.
// The URL is the source of truth for both native history and deep links.
export function useStudioNavigation(site: string, beforeLeave: () => Promise<boolean>) {
  const router = useRouter()
  const path = usePathname()
  const query = useSearchParams()
  const prefix = "/prototype/" + site + "/"
  const [name, id] = path.slice(prefix.length).split("/")
  const studio = Object.hasOwn(studios, name) ? (name as StudioName) : "builder"
  const hub = !id && studio !== "builder" && site !== "try"
  const [pending, start] = useTransition()
  const [origin, remember] = useState("")
  const latest = useRef(0)
  useEffect(() => {
    const from = window.history.state?.workspaceFrom
    remember(typeof from === "string" && from.startsWith(prefix) ? from : "")
    function cancel() {
      latest.current++
    }
    window.addEventListener("popstate", cancel)
    return () => window.removeEventListener("popstate", cancel)
  }, [path, prefix])
  function visit(to: string) {
    const from = location.pathname + location.search
    if (from === to) return
    const request = ++latest.current
    if (to.startsWith(prefix)) {
      if (!hub && to === origin && window.history.state?.directFrom === origin) {
        window.history.back()
        return
      }
      const workspaceFrom = hub ? from : origin
      window.history.pushState({ workspaceFrom, directFrom: from }, "", to)
    } else {
      start(async () => {
        if ((await beforeLeave()) && request === latest.current) router.push(to)
      })
    }
  }
  function followLink(e: React.MouseEvent<HTMLElement>) {
    const href = routeLink(e)
    if (href) visit(href)
  }
  const returnTo = origin || (site === "try" ? "/prototype" : "/dashboard/" + site)
  const source = origin.slice(prefix.length).split("?")[0] as StudioName
  const returnLabel =
    source === "cms"
      ? new URL(origin, "http://localhost").searchParams.get("panel") === "Pages"
        ? "Pages"
        : "CMS Studio"
      : studios[source] || (site === "try" ? "Prototype" : "Overview")
  return { visit, followLink, path, studio, id, hub, pending, returnTo, returnLabel, query }
}

export function changeView(next: Record<string, string>, replace = false) {
  const url = new URL(location.href)
  for (const [key, value] of Object.entries(next)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  if (url.href !== location.href)
    window.history[replace ? "replaceState" : "pushState"](null, "", url)
}
