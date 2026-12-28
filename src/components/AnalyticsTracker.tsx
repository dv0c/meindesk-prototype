"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

interface AnalyticsTrackerProps {
    siteId: string
    dedupeKey?: string | null
    pagePath?: string
    exposure?: {testId:string,variant:string,seed?:string,experiments?:Record<string,string>}
    ingestToken?: string | null
}

const VISITOR_COOKIE = "_md_vid"
const SESSION_KEY = "_md_sid"

function getCookie(name: string): string | null {
    if (typeof document === "undefined") return null
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
}

function setCookie(name: string, value: string, days: number) {
    const d = new Date()
    d.setTime(d.getTime() + days * 86400000)
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${d.toUTCString()}; path=/; SameSite=Lax`
}

function getVisitorId(seed?:string): string {
    const existing = getCookie(VISITOR_COOKIE)
    if (existing) return existing
    const id = seed || `v_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    setCookie(VISITOR_COOKIE, id, 365)
    return id
}

function getSessionId(): string | null {
    try {
        const existing = sessionStorage.getItem(SESSION_KEY)
        if (existing) return existing
        const id = `s_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
        sessionStorage.setItem(SESSION_KEY, id)
        return id
    } catch {
        return null
    }
}

function campaignTags() {
    const params = new URLSearchParams(window.location.search)
    return Object.fromEntries(["utm_campaign","utm_source","utm_content","utm_term","utm_medium"].flatMap(key => {
        const value = params.get(key)?.trim().slice(0,200)
        return value ? [[key, value]] : []
    }))
}

function detectArticleSlug(pathname: string): string | null {
    const patterns = [
        /^\/article\/([^/]+)\/?$/,
        /^\/articles\/([^/]+)\/?$/,
        /^\/blog\/([^/]+)\/?$/,
        /^\/news\/([^/]+)\/?$/,
        /^\/post\/([^/]+)\/?$/,
        /^\/p\/([^/]+)\/?$/,
        /\/projects\/website\/articles\/[^/]+\/editor$/,
    ]
    for (const pattern of patterns) {
        const match = pathname.match(pattern)
        if (match?.[1]) return match[1]
    }
    // Dashboard article editor: extract from path segment
    const editorMatch = pathname.match(/\/articles\/([a-f0-9]{24})\/editor/)
    if (editorMatch) return editorMatch[1]
    return null
}

function detectContentType(pathname: string): { contentType?: string; contentId?: string } {
    if (detectArticleSlug(pathname)) {
        const slug = detectArticleSlug(pathname)
        return { contentType: "article", contentId: slug ?? undefined }
    }
    if (/^\/pages?\//.test(pathname)) {
        return { contentType: "page", contentId: pathname.split("/").filter(Boolean).pop() }
    }
    if (/categor/.test(pathname)) {
        return { contentType: "category", contentId: pathname }
    }
    return {}
}

export function AnalyticsTracker({ siteId, dedupeKey, ingestToken, pagePath, exposure }: AnalyticsTrackerProps) {
    const currentPath = usePathname()
    const pathname = pagePath || currentPath
    const tracked = useRef("")
    useEffect(() => {
        function record(eventType: string, trackingId?:string) {
            void fetch("/api/analytics", {
                method: "POST", keepalive: true,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({siteId, path: pathname, eventType, ingestToken,
                    visitorId: getVisitorId(), sessionId: getSessionId(), userAgent: navigator.userAgent,
                    metadata: {...campaignTags(),trackingId}})
            }).catch(() => {})
        }
        const form = (e:Event) => {
            if(e.target instanceof HTMLFormElement)record("form_submit",e.target.dataset.trackingId)
        }
        const click = (e:MouseEvent) => {
            if (!(e.target instanceof Element)) return
            const button=e.target.closest<HTMLElement>(".md-site .md-Button[data-tracking-id]")
            const node=e.target.closest(".md-site a, .md-site button") || button
            if (!node) return
            const href=node.getAttribute("href")||""
            record(href.startsWith("tel:")?"phone_click":href.startsWith("mailto:")?"contact_click":"click",button?.dataset.trackingId)
        }
        document.addEventListener("prototype:form-success", form)
        document.addEventListener("click", click, true)
        return () => {
            document.removeEventListener("prototype:form-success", form)
            document.removeEventListener("click", click, true)
        }
    },[siteId,pathname,ingestToken])

    useEffect(() => {
        const key = `${siteId}:${dedupeKey ?? ""}:${pathname}`
        if (tracked.current===key) return
        tracked.current=key


        const articleSlug = detectArticleSlug(pathname)
        const content = detectContentType(pathname)

        const trackPageView = async () => {
            try {
                await fetch("/api/analytics", {
                    method: "POST",
                    keepalive: true,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        siteId,
                        path: pathname,
                        referrer: typeof document !== "undefined" ? document.referrer : null,
                        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : null,
                        eventType: "page_view",
                        metadata: {...campaignTags(), testId:exposure?.testId, variant:exposure?.variant, experiments:exposure?.experiments},
                        visitorId: getVisitorId(exposure?.seed),
                        sessionId: getSessionId(),
                        articleSlug,
                        contentType: content.contentType,
                        contentId: content.contentId,
                        ...(ingestToken ? { ingestToken } : {}),
                    }),
                })
            } catch (error) {
                console.error("Analytics tracking failed:", error)
            }
        }

        trackPageView()
    }, [siteId, dedupeKey, pathname, ingestToken, exposure])

    return null
}

/** Track custom events from React components */
export async function trackAnalyticsEvent(
    siteId: string,
    eventType: string,
    metadata?: Record<string, unknown>,
    path?: string
) {
    try {
        await fetch("/api/analytics", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                siteId,
                path: path ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
                referrer: typeof document !== "undefined" ? document.referrer : null,
                userAgent: typeof navigator !== "undefined" ? navigator.userAgent : null,
                eventType,
                visitorId: getVisitorId(),
                sessionId: getSessionId(),
                metadata: { ...campaignTags(), ...metadata },
            }),
        })
    } catch {
        // silent
    }
}
