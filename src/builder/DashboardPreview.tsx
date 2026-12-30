"use client"

import { useEffect, useRef, useState } from "react"
import * as Menu from "@radix-ui/react-dropdown-menu"
import { trackPreviewOpen } from "./previewActions"
import "./preview-ui.css"
import { PrototypeLogo } from "./PrototypeLogo"
import { ArrowLeft, ChevronDown, Globe, Link2 } from "lucide-react"
import { pathOf, type Library } from "./model"
import Reader from "@/app/prototype/docs/Reader"
import { Sheet } from "./view"
import { SharePreview, type ShareScope } from "./SharePreview"
import { PreviewCart } from "./Shop"
import { usePreferences } from "./Preferences"

export default function DashboardPreview({
  siteId,
  docs,
  start = "home",
  close,
  canPublish,
  guestToken,
  share,
}: {
  siteId: string
  docs: Library
  start?: string
  close?: () => void
  canPublish?: boolean
  guestToken?: string
  share?: ShareScope
}) {
  const guest = !!guestToken
  const recorded = useRef<string>("")
  useEffect(() => {
    if (!guestToken) return
    function visible() {
      if (!guestToken || document.visibilityState !== "visible" || recorded.current === guestToken)
        return
      recorded.current = guestToken
      void trackPreviewOpen(guestToken).catch(() => {})
    }
    visible()
    document.addEventListener("visibilitychange", visible)
    return () => document.removeEventListener("visibilitychange", visible)
  }, [guestToken])
  const el = usePreferences().lang === "el"
  const [id, open] = useState(start)
  const dialog = useRef<HTMLDialogElement>(null)
  const back = "/dashboard/" + siteId
  const pages = Object.values(docs).filter((d) => pathOf(d, docs))
  const page = docs[id] || docs.home
  useEffect(() => {
    const modal = dialog.current
    modal?.showModal()
    return () => modal?.close()
  }, [])
  const backLabel = close ? (el ? "Πίσω" : "Back") : "Dashboard"
  const context = guest
    ? "Preview"
    : close
      ? el
        ? "Επιλογή"
        : "Selection preview"
      : el
        ? "Προσχέδιο"
        : "Draft preview"
  const body = (
    <div className="flex h-dvh flex-col bg-[#111]">
      <header className="pr-bar">
        <div className="pr-left">
          <PrototypeLogo compact />
          {!guest &&
            (close ? (
              <button aria-label={backLabel} onClick={close}>
                <ArrowLeft />
                <span>{backLabel}</span>
              </button>
            ) : (
              <a href={back} aria-label={backLabel}>
                <ArrowLeft />
                <span>{backLabel}</span>
              </a>
            ))}
        </div>
        <div className="pr-center">
          <span>{context}</span>
          <Menu.Root>
            <Menu.Trigger className="pr-select" aria-label={(el ? "Σελίδα προεπισκόπησης" : "Preview page") + " · " + page.title}>
              <Globe />
              <strong>{page.title}</strong>
              <ChevronDown />
            </Menu.Trigger>
            <Menu.Content className="pr-pages" sideOffset={6} collisionPadding={10}>
              <Menu.RadioGroup value={page.id} onValueChange={open}>
                {pages.map((d) => (
                  <Menu.RadioItem key={d.id} value={d.id} textValue={d.title}
                    className="pr-page-option" ref={(node) => {
                      if (node && d.id === page.id) requestAnimationFrame(() => {
                        if (node.isConnected) node.parentElement?.parentElement?.scrollTo(0, node.offsetTop)
                      })
                    }}>
                    <div>{d.title}</div>
                    <small>{pathOf(d, docs)}</small>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Content>
          </Menu.Root>
        </div>
        <div className="pr-right">
          {!guest && share && (
            <>
              <a
                className="pr-links"
                href={back + "?panel=links"}
                title={el ? "Σύνδεσμοι προεπισκόπησης" : "Preview links"}
              >
                <Link2 />
              </a>
              <SharePreview scope={share} page={page.id} siteId={siteId} el={el} />
            </>
          )}
          {!guest && canPublish && (
            <a className="pr-primary" href={back + "?panel=publish"}>
              {el ? "Δημοσίευση" : "Publish"}
            </a>
          )}
        </div>
      </header>
      <PreviewCart>
        <div
          className="pv-frame min-h-0 flex-1"
          style={{ width: "100%", margin: 0, borderRadius: 0, background: "white" }}
          key={page.id}
        >
          <div className="pv-scroll">
            {page.data.apiDocs==="yes"?<Reader docs={docs} pageId={page.id} id={siteId}/>:<Sheet preview siteId={siteId} docs={docs} page={page} open={open} />}
          </div>
        </div>
      </PreviewCart>
    </div>
  )
  return close ? (
    <dialog
      ref={dialog}
      aria-label="Selection preview"
      onCancel={close}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 p-0"
    >
      {body}
    </dialog>
  ) : (
    body
  )
}
