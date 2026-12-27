"use client"
import { useState, useRef, useEffect } from "react"
import { createPortal } from "react-dom"
import { Crop } from "lucide-react"
import "./photo-host.css"

type Props = {
  replace?: (file: File, version: string) => Promise<void>
  src: string
  save?: (file: File) => Promise<void>
  disabled?: boolean
}
export function ImageStudioButton({ src, save, disabled, replace }: Props) {
  const [open, show] = useState(false)
  const [failed, fail] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!open) return
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [open])
  return (
    <>
      <button
        className="photo-launch"
        type="button"
        disabled={disabled}
        onClick={() => {
          fail(false)
          show(true)
        }}
      >
        <Crop size={16} />
        Image Studio
      </button>
      {open &&
        createPortal(
          <dialog
            className="photo-host"
            aria-label="Image Studio"
            ref={dialog}
            onCancel={(e) => e.preventDefault()}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            {failed ? (
              <button type="button" onClick={() => show(false)}>
                Image Studio could not load. Close
              </button>
            ) : (
              <iframe
                title="Image Studio"
                srcDoc={
                  '<!doctype html><html><head><link rel="stylesheet" href="/article-editor/photo.css"></head><body style="font:13px system-ui;margin:0"><div id="app"></div><script type="module" src="/article-editor/photo.js"></script></body></html>'
                }
                onLoad={(e) => {
                  const win = e.currentTarget.contentWindow as
                    (Window & { openStudio?: (props: object) => void }) | null
                  if (!win?.openStudio) return fail(true)
                  win.focus()
                  win.openStudio({ url: src, close: () => show(false), apply: save, replace })
                }}
              />
            )}
          </dialog>,
          document.body,
        )}
    </>
  )
}
